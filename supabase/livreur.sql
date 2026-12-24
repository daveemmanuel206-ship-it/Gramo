-- ══════════════════════════════════════════════════════════════
-- GRAMO : écran livreur (livreur.html)
-- À coller dans Supabase > SQL Editor > New query > Run (après schema.sql).
-- On peut le relancer sans risque.
--
-- Un livreur voit les livraisons libres SANS adresse, il en « prend » une,
-- et seulement là il voit l'adresse et le téléphone (règles de schema.sql).
-- Pour donner le rôle :  update public.profiles set role = 'livreur' where pseudo = '...';
-- ══════════════════════════════════════════════════════════════

-- 1. Les livraisons pas encore prises (aucune adresse renvoyée ici)
create or replace function public.livraisons_a_prendre()
returns table (id bigint, client_pseudo text, nb_articles integer, total integer, statut text, created_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
    if public.mon_role() not in ('livreur', 'admin') then raise exception 'Réservé aux livreurs'; end if;
    return query
        select c.id, c.client_pseudo,
               (select coalesce(sum((a ->> 'quantite')::integer), 0)::integer from jsonb_array_elements(c.articles) a),
               c.total, c.statut, c.created_at
        from public.commandes c
        where c.mode = 'livraison' and c.livreur_id is null and c.statut in ('en_cuisine', 'prete')
        order by c.created_at;
end $$;

-- 2. « Je la prends » : premier arrivé, premier servi
create or replace function public.prendre_livraison(p_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
    if public.mon_role() not in ('livreur', 'admin') then raise exception 'Réservé aux livreurs'; end if;
    update public.commandes set livreur_id = auth.uid()
        where id = p_id and mode = 'livraison' and livreur_id is null and statut in ('en_cuisine', 'prete');
    if not found then raise exception 'Trop tard : un autre livreur l’a déjà prise.'; end if;
end $$;

revoke all on function public.livraisons_a_prendre() from public, anon;
revoke all on function public.prendre_livraison(bigint) from public, anon;
grant execute on function public.livraisons_a_prendre() to authenticated;
grant execute on function public.prendre_livraison(bigint) to authenticated;

-- 3. Les étapes autorisées (même règle que schema.sql, plus : le livreur peut se confier
--    une livraison libre, sans toucher au statut)
create or replace function public.verifier_statut()
returns trigger language plpgsql security definer set search_path = '' as $$
declare r text := public.mon_role();
begin
    new.updated_at := now();
    if r = 'admin' then return new; end if;

    if r = 'cuisine' then
        if new.livreur_id is distinct from old.livreur_id then
            raise exception 'La cuisine ne choisit pas le livreur';
        end if;
        if new.statut = old.statut
           or (old.statut = 'recue'      and new.statut in ('en_cuisine', 'annulee'))
           or (old.statut = 'en_cuisine' and new.statut = 'prete')
           or (old.statut = 'prete'      and new.statut = 'livree' and old.mode <> 'livraison') then
            return new;
        end if;
    elsif r = 'livreur' then
        if new.livreur_id is distinct from old.livreur_id then
            if old.livreur_id is null and new.livreur_id = auth.uid()
               and new.statut = old.statut and old.mode = 'livraison' then
                return new;
            end if;
            raise exception 'Un livreur ne peut pas changer l''assignation';
        end if;
        if (old.statut = 'prete'    and new.statut = 'en_route')
           or (old.statut = 'en_route' and new.statut = 'livree') then
            return new;
        end if;
    end if;
    raise exception 'Changement de statut non autorisé : % -> %', old.statut, new.statut;
end $$;

notify pgrst, 'reload schema';
