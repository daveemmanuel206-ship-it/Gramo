-- ══════════════════════════════════════════════════════════════
-- GRAMO : base de données Supabase
-- À coller UNE fois dans Supabase > SQL Editor > New query > Run.
--
-- Principe du « moindre privilège » :
--   client  : voit et modifie SON profil, voit SES commandes et SES adresses
--   cuisine : voit toutes les commandes (plats, note, pseudo) mais AUCUNE adresse
--   livreur : voit les commandes qu'on lui a confiées + l'adresse de celles-ci
--   admin   : voit tout
-- ══════════════════════════════════════════════════════════════

-- ---------- 1. Profils (un par compte) ----------
create table if not exists public.profiles (
    id          uuid primary key references auth.users on delete cascade,
    pseudo      text not null default 'Gramo' check (char_length(pseudo) between 2 and 24),
    telephone   text check (char_length(telephone) <= 20),
    quartier    text check (char_length(quartier) <= 60),
    adresse     text check (char_length(adresse) <= 200),
    avatar      jsonb,
    kermones    integer not null default 0,
    role        text not null default 'client'
                check (role in ('client', 'cuisine', 'livreur', 'admin')),
    created_at  timestamptz not null default now()
);

-- Rôle de la personne connectée. « security definer » : lit la table sans
-- repasser par les règles RLS (sinon la règle s'appellerait elle-même).
create or replace function public.mon_role()
returns text language sql stable security definer set search_path = '' as $$
    select role from public.profiles where id = auth.uid()
$$;

-- Crée le profil automatiquement à l'inscription (pseudo envoyé par l'appli)
create or replace function public.nouveau_compte()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
    insert into public.profiles (id, pseudo)
    values (new.id, coalesce(nullif(left(new.raw_user_meta_data ->> 'pseudo', 24), ''), 'Gramo'));
    return new;
end $$;

drop trigger if exists a_l_inscription on auth.users;
create trigger a_l_inscription after insert on auth.users
    for each row execute function public.nouveau_compte();

-- ---------- 2. Commandes (ce que voit la cuisine) ----------
create table if not exists public.commandes (
    id            bigint generated always as identity primary key,
    client_id     uuid not null references public.profiles on delete cascade,
    client_pseudo text not null,
    articles      jsonb not null,            -- [{ nom, quantite, prix }]
    total         integer not null check (total >= 0),
    kermones      integer not null default 0 check (kermones between 0 and 5000),
    mode          text not null check (mode in ('livraison', 'emporter', 'surplace')),
    camion        text,
    moyen         text,
    reference     text,
    note          text check (char_length(note) <= 200),
    statut        text not null default 'recue'
                  check (statut in ('recue', 'en_cuisine', 'prete', 'en_route', 'livree', 'annulee')),
    livreur_id    uuid references public.profiles,
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now()
);
create index if not exists commandes_client on public.commandes (client_id, created_at desc);
create index if not exists commandes_statut on public.commandes (statut, created_at);

-- ---------- 3. Livraisons (adresse : séparée pour que la cuisine ne la voie pas) ----------
create table if not exists public.livraisons (
    commande_id bigint primary key references public.commandes on delete cascade,
    adresse     text not null check (char_length(adresse) <= 200),
    telephone   text check (char_length(telephone) <= 20)
);

-- ══════════════════════════════════════════════════════════════
-- Droits : on ferme tout, puis on ouvre le strict nécessaire
-- ══════════════════════════════════════════════════════════════
alter table public.profiles   enable row level security;
alter table public.commandes  enable row level security;
alter table public.livraisons enable row level security;

revoke all on public.profiles, public.commandes, public.livraisons from anon, authenticated;

-- Le client modifie seulement ces colonnes de son profil (pas role ni kermones)
grant select on public.profiles to authenticated;
grant update (pseudo, telephone, quartier, adresse, avatar) on public.profiles to authenticated;

-- Commandes : lecture ; l'équipe ne peut changer que le statut et le livreur.
-- La création passe par la fonction passer_commande() plus bas.
grant select on public.commandes to authenticated;
grant update (statut, livreur_id) on public.commandes to authenticated;

grant select on public.livraisons to authenticated;

-- Profils : chacun le sien, l'admin tous
drop policy if exists profil_lire on public.profiles;
create policy profil_lire on public.profiles for select to authenticated
    using (id = auth.uid() or public.mon_role() = 'admin');

drop policy if exists profil_modifier on public.profiles;
create policy profil_modifier on public.profiles for update to authenticated
    using (id = auth.uid()) with check (id = auth.uid());

-- Commandes : le client les siennes, la cuisine et l'admin toutes, le livreur les siennes
drop policy if exists commande_lire on public.commandes;
create policy commande_lire on public.commandes for select to authenticated
    using (
        client_id = auth.uid()
        or public.mon_role() in ('cuisine', 'admin')
        or (public.mon_role() = 'livreur' and livreur_id = auth.uid())
    );

drop policy if exists commande_maj on public.commandes;
create policy commande_maj on public.commandes for update to authenticated
    using (
        public.mon_role() in ('cuisine', 'admin')
        or (public.mon_role() = 'livreur' and livreur_id = auth.uid())
    );

-- Adresses : le client (la sienne), le livreur assigné, l'admin. PAS la cuisine.
drop policy if exists livraison_lire on public.livraisons;
create policy livraison_lire on public.livraisons for select to authenticated
    using (
        public.mon_role() = 'admin'
        or exists (
            select 1 from public.commandes c
            where c.id = commande_id
              and (c.client_id = auth.uid()
                   or (public.mon_role() = 'livreur' and c.livreur_id = auth.uid()))
        )
    );

-- Qui peut faire avancer une commande, et dans quel ordre
create or replace function public.verifier_statut()
returns trigger language plpgsql security definer set search_path = '' as $$
declare r text := public.mon_role();
begin
    new.updated_at := now();
    if r = 'admin' then return new; end if;

    if r = 'cuisine' then
        if new.statut = old.statut
           or (old.statut = 'recue'      and new.statut in ('en_cuisine', 'annulee'))
           or (old.statut = 'en_cuisine' and new.statut = 'prete')
           or (old.statut = 'prete'      and new.statut = 'livree' and old.mode <> 'livraison') then
            return new;
        end if;
    elsif r = 'livreur' then
        if new.livreur_id is distinct from old.livreur_id then
            raise exception 'Un livreur ne peut pas changer l''assignation';
        end if;
        if (old.statut = 'prete'    and new.statut = 'en_route')
           or (old.statut = 'en_route' and new.statut = 'livree') then
            return new;
        end if;
    end if;
    raise exception 'Changement de statut non autorisé : % -> %', old.statut, new.statut;
end $$;

drop trigger if exists avant_maj_commande on public.commandes;
create trigger avant_maj_commande before update on public.commandes
    for each row execute function public.verifier_statut();

-- ══════════════════════════════════════════════════════════════
-- Passer une commande (appelée par l'appli après le paiement)
-- Tout se fait d'un bloc : commande + adresse + Kermones.
-- ══════════════════════════════════════════════════════════════
create or replace function public.passer_commande(
    p_articles  jsonb,
    p_total     integer,
    p_kermones  integer,
    p_mode      text,
    p_camion    text default null,
    p_moyen     text default null,
    p_reference text default null,
    p_note      text default null,
    p_adresse   text default null,
    p_telepc'ersns bigint language plpgsql security definer set search_path = '' as $$
declare
    moi uuid := auth.uid();
    num bigint;
begin
    if moi is null then raise exception 'Connecte-toi pour commander'; end if;
    if jsonb_typeof(p_articles) <> 'array' or jsonb_array_length(p_articles) = 0 then
        raise exception 'Panier vide';
    end if;
    if p_mode = 'livraison' and char_length(coalesce(trim(p_adresse), '')) < 5 then
        raise exception 'Adresse de livraison manquante';
    end if;

    insert into public.commandes (client_id, client_pseudo, articles, total, kermones,
                                  mode, camion, moyen, reference, note)
    select moi, p.pseudo, p_articles, p_total, p_kermones,
           p_mode, p_camion, p_moyen, p_reference, nullif(trim(p_note), '')
    from public.profiles p where p.id = moi
    returning id into num;

    if p_mode = 'livraison' then
        insert into public.livraisons (commande_id, adresse, telephone)
        values (num, trim(p_adresse), nullif(trim(p_telephone), ''));
    end if;

    update public.profiles set kermones = kermones + p_kermones where id = moi;
    return num;
end $$;

revoke all on function public.passer_commande(jsonb, integer, integer, text, text, text, text, text, text, text) from public, anon;
grant execute on function public.passer_commande(jsonb, integer, integer, text, text, text, text, text, text, text) to authenticated;
revoke all on function public.mon_role from public, anon;
grant execute on function public.mon_role to authenticated;

-- ---------- Temps réel : l'écran cuisine reçoit les commandes à la seconde ----------
do $$ begin
    alter publication supabase_realtime add table public.commandes;
exception when duplicate_object then null;
end $$;

-- ══════════════════════════════════════════════════════════════
-- Donner un rôle (à faire à la main, ici, par toi seulement) :
--   update public.profiles set role = 'cuisine'
--   where id = (select id from auth.users where email = 'cuisine@exemple.com');
-- ══════════════════════════════════════════════════════════════
