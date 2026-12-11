-- ══════════════════════════════════════════════════════════════
-- GRAMO : « Le Maquis », le chat entre amis
-- À coller UNE fois dans Supabase > SQL Editor > New query > Run
-- (après schema.sql).
--
-- Sécurité :
--   • on ne voit des autres joueurs QUE leur pseudo et leur avatar (jamais email, téléphone, adresse) ;
--   • on ne peut écrire qu'à un AMI (demande acceptée) ;
--   • on ne lit que les messages où l'on est l'expéditeur ou le destinataire.
-- ══════════════════════════════════════════════════════════════

-- ---------- 1. Amitiés ----------
create table if not exists public.amis (
    demandeur  uuid not null references public.profiles on delete cascade,
    cible      uuid not null references public.profiles on delete cascade,
    statut     text not null default 'attente' check (statut in ('attente', 'ok')),
    created_at timestamptz not null default now(),
    primary key (demandeur, cible),
    check (demandeur <> cible)
);
alter table public.amis enable row level security;

-- ---------- 2. Messages ----------
create table if not exists public.messages (
    id         bigint generated always as identity primary key,
    de         uuid not null references public.profiles on delete cascade,
    a          uuid not null references public.profiles on delete cascade,
    type       text not null default 'texte' check (type in ('texte', 'geste', 'plat', 'toc', 'reaction')),
    texte      text check (char_length(texte) <= 500),
    cible      bigint references public.messages on delete cascade,   -- message visé (réaction, réponse)
    ephemere   boolean not null default false,                         -- s'efface après lecture
    created_at timestamptz not null default now()
);
create index if not exists messages_conv on public.messages (least(de, a), greatest(de, a), created_at desc);
alter table public.messages enable row level security;

-- Sont-ils amis (demande acceptée, dans un sens ou dans l'autre) ?
create or replace function public.sont_amis(x uuid, y uuid)
returns boolean language sql stable security definer set search_path = '' as $$
    select exists (select 1 from public.amis
                   where statut = 'ok' and ((demandeur = x and cible = y) or (demandeur = y and cible = x)))
$$;

-- ---------- 3. Règles (RLS) ----------
grant select, insert, delete on public.amis to authenticated;
grant update (statut) on public.amis to authenticated;
grant select, insert on public.messages to authenticated;

drop policy if exists amis_lire on public.amis;
create policy amis_lire on public.amis for select to authenticated
    using (auth.uid() in (demandeur, cible));
drop policy if exists amis_demander on public.amis;
create policy amis_demander on public.amis for insert to authenticated
    with check (demandeur = auth.uid() and statut = 'attente');
drop policy if exists amis_accepter on public.amis;
create policy amis_accepter on public.amis for update to authenticated
    using (cible = auth.uid()) with check (cible = auth.uid());
drop policy if exists amis_retirer on public.amis;
create policy amis_retirer on public.amis for delete to authenticated
    using (auth.uid() in (demandeur, cible));

drop policy if exists messages_lire on public.messages;
create policy messages_lire on public.messages for select to authenticated
    using (auth.uid() in (de, a));
drop policy if exists messages_ecrire on public.messages;
create policy messages_ecrire on public.messages for insert to authenticated
    with check (de = auth.uid() and public.sont_amis(de, a));

-- ---------- 4. Annuaire minimal (pseudo + avatar seulement) ----------
create or replace function public.chercher_joueurs(q text)
returns table (id uuid, pseudo text, avatar jsonb)
language sql stable security definer set search_path = '' as $$
    select p.id, p.pseudo, p.avatar from public.profiles p
    where auth.uid() is not null and p.id <> auth.uid()
      and char_length(trim(q)) >= 2 and p.pseudo ilike '%' || trim(q) || '%'
    order by p.pseudo limit 12
$$;

-- Mes amis et mes demandes, avec leur pseudo et leur avatar
create or replace function public.mes_amis()
returns table (id uuid, pseudo text, avatar jsonb, statut text, envoyee boolean)
language sql stable security definer set search_path = '' as $$
    select p.id, p.pseudo, p.avatar, a.statut, (a.demandeur = auth.uid())
    from public.amis a
    join public.profiles p on p.id = case when a.demandeur = auth.uid() then a.cible else a.demandeur end
    where auth.uid() in (a.demandeur, a.cible)
$$;

revoke all on function public.chercher_joueurs, public.mes_amis, public.sont_amis from public, anon;
grant execute on function public.chercher_joueurs, public.mes_amis, public.sont_amis to authenticated;

-- ---------- 5. Temps réel : les messages arrivent à la seconde ----------
do $$ begin
    alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null;
end $$;
do $$ begin
    alter publication supabase_realtime add table public.amis;
exception when duplicate_object then null;
end $$;
