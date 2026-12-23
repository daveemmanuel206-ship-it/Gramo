-- ══════════════════════════════════════════════════════════════
-- GRAMO : statistiques pour la page de gestion (admin.html)
-- À coller dans Supabase > SQL Editor > New query > Run (après schema.sql).
-- On peut le relancer sans risque.
--
-- Une seule fonction, réservée au rôle « admin » : elle renvoie des TOTAUX
-- (chiffre d'affaires, plats les plus vendus…) et les dernières commandes.
-- Jamais d'email, de téléphone ni d'adresse de client.
-- ══════════════════════════════════════════════════════════════

create or replace function public.stats_admin(p_jours integer default 30)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
    jours    integer := least(greatest(coalesce(p_jours, 30), 1), 365);
    auj      date := (now() at time zone 'Africa/Abidjan')::date;
    debut    date := auj - (jours - 1);
    resultat jsonb;
begin
    if public.mon_role() is distinct from 'admin' then
        raise exception 'Réservé aux administrateurs' using errcode = '42501';
    end if;

    with c as (   -- les commandes de la période, hors annulées
        select cm.*, (cm.created_at at time zone 'Africa/Abidjan')::date as jour
        from public.commandes cm
        where cm.statut <> 'annulee'
          and (cm.created_at at time zone 'Africa/Abidjan')::date >= debut
    )
    select jsonb_build_object(
        'jours', jours,
        'aujourdhui', (select jsonb_build_object(
                'commandes', count(*), 'ca', coalesce(sum(total), 0),
                'panier_moyen', coalesce(round(avg(total)), 0))
            from c where jour = auj),
        'periode', (select jsonb_build_object(
                'commandes', count(*), 'ca', coalesce(sum(total), 0),
                'panier_moyen', coalesce(round(avg(total)), 0),
                'clients_actifs', count(distinct client_id),
                'kermones', coalesce(sum(kermones), 0))
            from c),
        'par_jour', (select coalesce(jsonb_agg(jsonb_build_object('jour', j.jour::date, 'commandes', coalesce(x.n, 0), 'ca', coalesce(x.ca, 0)) order by j.jour), '[]'::jsonb)
            from generate_series(debut, auj, interval '1 day') as j(jour)
            left join (select jour, count(*) n, sum(total) ca from c group by jour) x on x.jour = j.jour::date),
        'top_plats', (select coalesce(jsonb_agg(t order by t.quantite desc), '[]') from (
                select a ->> 'nom' as nom, sum((a ->> 'quantite')::integer) as quantite, sum(coalesce((a ->> 'prix')::integer, 0)) as ca
                from c, jsonb_array_elements(c.articles) a
                group by a ->> 'nom' order by 2 desc limit 8) t),
        'par_mode', (select coalesce(jsonb_object_agg(mode, n), '{}') from (select mode, count(*) n from c group by mode) m),
        'en_cours', (select coalesce(jsonb_object_agg(statut, n), '{}') from (
                select statut, count(*) n from public.commandes
                where statut in ('recue', 'en_cuisine', 'prete', 'en_route') group by statut) s),
        'clients', (select jsonb_build_object(
                'total', count(*),
                'nouveaux', count(*) filter (where (created_at at time zone 'Africa/Abidjan')::date >= debut))
            from public.profiles where role = 'client'),
        'dernieres', (select coalesce(jsonb_agg(d), '[]') from (
                select id, client_pseudo as pseudo, total, mode, statut, created_at
                from public.commandes order by created_at desc limit 10) d)
    ) into resultat;

    return resultat;
end $$;

revoke all on function public.stats_admin(integer) from public, anon;
grant execute on function public.stats_admin(integer) to authenticated;
notify pgrst, 'reload schema';

-- ──────────────────────────────────────────────────────────────
-- Te donner le rôle admin (à lancer UNE fois, séparément, avec TON email) :
--   update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'TON_EMAIL');
-- ──────────────────────────────────────────────────────────────
