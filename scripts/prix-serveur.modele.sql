-- ══════════════════════════════════════════════════════════════
-- GRAMO : la base calcule elle-même le prix et les Kermones
-- FICHIER GÉNÉRÉ par « node scripts/prix-sql.js » : ne pas modifier à la main.
-- À coller dans Supabase > SQL Editor > New query > Run
-- (après schema.sql). On peut le relancer sans risque.
--
-- Avant : l'appli envoyait le total et les Kermones, et la base les croyait.
-- Maintenant : l'appli envoie seulement QUELS plats et COMBIEN ; la base
-- retrouve les prix, ajoute la livraison, applique le code promo et les
-- récompenses (plafonnées), puis calcule les Kermones.
-- ══════════════════════════════════════════════════════════════

-- 1. La carte des prix (copie de js/menu-data.js, promos déjà appliquées)
create table if not exists public.plats (
    id        text primary key,
    nom       text not null,
    categorie text not null,
    prix      integer not null check (prix >= 0),
    kermones  integer not null default 0 check (kermones >= 0)
);
alter table public.plats enable row level security;
-- Personne ne lit ni ne modifie cette table depuis l'appli : seule la fonction ci-dessous s'en sert.
revoke all on public.plats from anon, authenticated;

insert into public.plats (id, nom, categorie, prix, kermones) values
-- {{PLATS}}
on conflict (id) do update
    set nom = excluded.nom, categorie = excluded.categorie,
        prix = excluded.prix, kermones = excluded.kermones;

-- 2. Toutes les anciennes versions de la fonction disparaissent (quelle que soit leur liste d'arguments),
--    pour qu'il n'en reste qu'une : sinon Postgres répond « function name is not unique ».
do $$
declare f regprocedure;
begin
    for f in select oid::regprocedure from pg_proc
             where proname = 'passer_commande' and pronamespace = 'public'::regnamespace
    loop
        execute 'drop function ' || f;
    end loop;
end $$;

-- 3. La nouvelle : p_articles = [{ "id": "alloco", "quantite": 2 }, ...]
create or replace function public.passer_commande(
    p_articles     jsonb,
    p_mode         text,
    p_code         text    default null,   -- code promo tapé (revérifié ici)
    p_recompenses  integer default 0,      -- coupon de la roue + repas offert (plafonnés ici)
    p_camion       text    default null,
    p_moyen        text    default null,
    p_reference    text    default null,
    p_note         text    default null,
    p_adresse      text    default null,
    p_telephone    text    default null
) returns table (numero bigint, total integer, kermones integer)
language plpgsql security definer set search_path = '' as $$
declare
    moi          uuid := auth.uid();
    a            jsonb;
    p            public.plats;
    q            integer;
    detail       jsonb := '[]'::jsonb;
    sous_total   integer := 0;
    gain         integer := 0;
    max_coupon   integer := 0;   -- la boisson ou le dessert le plus cher du panier
    max_repas    integer := 0;   -- le plat ou combo le plus cher du panier
    remise_code  integer := 0;
    recompenses  integer;
    frais        integer := 0;
    a_paye       integer;
    premiere     boolean;
    code         text := upper(trim(coalesce(p_code, '')));
    num          bigint;
begin
    if moi is null then raise exception 'Connecte-toi pour commander'; end if;
    if p_mode not in ('livraison', 'emporter', 'surplace') then raise exception 'Mode de commande inconnu'; end if;
    if jsonb_typeof(p_articles) <> 'array' or jsonb_array_length(p_articles) = 0 then
        raise exception 'Panier vide';
    end if;
    if jsonb_array_length(p_articles) > 40 then raise exception 'Panier trop grand'; end if;
    if p_mode = 'livraison' and char_length(coalesce(trim(p_adresse), '')) < 5 then
        raise exception 'Adresse de livraison manquante';
    end if;

    -- Chaque article : le prix vient de la table, jamais de l'appli
    for a in select * from jsonb_array_elements(p_articles) loop
        select * into p from public.plats where id = a ->> 'id';
        if not found then raise exception 'Plat inconnu : %', coalesce(a ->> 'id', '?'); end if;
        q := coalesce((a ->> 'quantite')::integer, 0);
        if q < 1 or q > 20 then raise exception 'Quantité invalide pour %', p.nom; end if;

        sous_total := sous_total + p.prix * q;
        gain := gain + p.kermones * q;
        if p.categorie in ('boissons', 'desserts') then max_coupon := greatest(max_coupon, p.prix); end if;
        if p.categorie in ('plats', 'combos') then max_repas := greatest(max_repas, least(3500, p.prix)); end if;
        detail := detail || jsonb_build_object('id', p.id, 'nom', p.nom, 'quantite', q, 'prix', p.prix * q);
    end loop;

    -- Code promo : mêmes règles que js/panier.js, « 1re commande » vérifiée ici
    select not exists (select 1 from public.commandes c where c.client_id = moi) into premiere;
    remise_code := case
        when code = 'GRAMO10'                  then least(2000, round(sous_total * 0.1 / 50) * 50)
        when code = 'BIENVENUE' and premiere   then 500
        when code = 'GRAMO20'   and premiere   then round(sous_total * 0.2 / 50) * 50
        else 0 end;

    -- Récompenses (coupon de la roue, repas offert) : au plus 1 boisson/dessert + 1 repas
    recompenses := least(greatest(coalesce(p_recompenses, 0), 0), max_coupon + max_repas);

    if p_mode = 'livraison' and sous_total < 10000 then frais := 500; end if;
    a_paye := greatest(0, sous_total - remise_code - recompenses + frais);

    insert into public.commandes (client_id, client_pseudo, articles, total, kermones,
                                  mode, camion, moyen, reference, note)
    select moi, pr.pseudo, detail, a_paye, gain,
           p_mode, p_camion, left(p_moyen, 40), left(p_reference, 40), nullif(left(trim(p_note), 200), '')
    from public.profiles pr where pr.id = moi
    returning id into num;

    if p_mode = 'livraison' then
        insert into public.livraisons (commande_id, adresse, telephone)
        values (num, left(trim(p_adresse), 200), nullif(left(trim(p_telephone), 20), ''));
    end if;

    update public.profiles set kermones = public.profiles.kermones + gain where id = moi;
    return query select num, a_paye, gain;
end $$;

revoke all on function public.passer_commande(jsonb, text, text, integer, text, text, text, text, text, text) from public, anon;
grant execute on function public.passer_commande(jsonb, text, text, integer, text, text, text, text, text, text) to authenticated;

-- 4. L'appli voit tout de suite la nouvelle fonction
notify pgrst, 'reload schema';
