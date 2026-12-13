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
    type       text not null default 'texte' check (type in ('texte', 'geste', 'plat', 'toc', 'reaction', 'sticker')),
    texte      text check (char_length(texte) <= 500),
    cible      bigint references public.messages on delete cascade,   -- message visé (réaction, réponse)
    ephemere   boolean not null default false,                         -- s'efface après lecture
    created_at timestamptz not null default now()
);
create index if not exists messages_conv on public.messages (least(de, a), greatest(de, a), created_at desc);
alter table public.messages enable row level security;
-- Base déjà créée avec une ancienne version : on ajoute le type « sticker »
alter table public.messages drop constraint if exists messages_type_check;
alter table public.messages add constraint messages_type_check
    check (type in ('texte', 'geste', 'plat', 'toc', 'reaction', 'sticker'));

-- ---------- 2 bis. Stickers personnalisés ----------
-- L'image est petite (240 × 240 px, compressée) et stockée en texte « data:image/… ».
-- Un message de type « sticker » contient l'id du sticker dans « texte ».
create table if not exists public.stickers (
    id           bigint generated always as identity primary key,
    proprietaire uuid not null default auth.uid() references public.profiles on delete cascade,
    image        text not null check (image like 'data:image/%' and char_length(image) <= 150000),
    nom          text check (char_length(nom) <= 40),
    created_at   timestamptz not null default now()
);
create index if not exists stickers_proprietaire on public.stickers (proprietaire, created_at desc);
alter table public.stickers enable row level security;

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

-- Stickers : je vois les miens et ceux de mes amis ; je n'ajoute et ne supprime que les miens
grant select, insert, delete on public.stickers to authenticated;
drop policy if exists stickers_lire on public.stickers;
create policy stickers_lire on public.stickers for select to authenticated
    using (proprietaire = auth.uid() or public.sont_amis(auth.uid(), proprietaire));
drop policy if exists stickers_ajouter on public.stickers;
create policy stickers_ajouter on public.stickers for insert to authenticated
    with check (proprietaire = auth.uid());
drop policy if exists stickers_supprimer on public.stickers;
create policy stickers_supprimer on public.stickers for delete to authenticated
    using (proprietaire = auth.uid());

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
