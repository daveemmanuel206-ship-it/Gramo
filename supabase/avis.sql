-- ══════════════════════════════════════════════════════════════
-- GRAMO : favoris et « J'aime » sur les plats
-- À coller UNE fois dans Supabase > SQL Editor > New query > Run
-- (après schema.sql).
--
--   • favoris : chaque client garde sa liste de plats préférés (lui seul la voit) ;
--   • aime    : un « J'aime » par client et par plat ;
--     tout le monde voit le TOTAL de J'aime d'un plat, mais pas qui a aimé.
-- ══════════════════════════════════════════════════════════════

create table if not exists public.favoris (
    user_id    uuid not null default auth.uid() references public.profiles on delete cascade,
    plat_id    text not null check (char_length(plat_id) between 1 and 60),
    created_at timestamptz not null default now(),
    primary key (user_id, plat_id)
);
alter table public.favoris enable row level security;

create table if not exists public.aime (
    user_id    uuid not null default auth.uid() references public.profiles on delete cascade,
    plat_id    text not null check (char_length(plat_id) between 1 and 60),
    created_at timestamptz not null default now(),
    primary key (user_id, plat_id)
);
create index if not exists aime_plat on public.aime (plat_id);
alter table public.aime enable row level security;

-- Chacun ne lit, n'ajoute et ne retire que ses propres lignes
grant select, insert, delete on public.favoris, public.aime to authenticated;

drop policy if exists favoris_moi on public.favoris;
create policy favoris_moi on public.favoris for all to authenticated
    using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists aime_moi on public.aime;
create policy aime_moi on public.aime for all to authenticated
    using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Total de J'aime par plat : lisible par tous (même sans compte), sans dire qui a aimé
create or replace function public.compteurs_aime()
returns table (plat_id text, total bigint)
language sql stable security definer set search_path = '' as $$
    select a.plat_id, count(*) from public.aime a group by a.plat_id
$$;
revoke all on function public.compteurs_aime from public;
grant execute on function public.compteurs_aime to anon, authenticated;
