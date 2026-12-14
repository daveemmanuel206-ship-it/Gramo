-- ══════════════════════════════════════════════════════════════
-- GRAMO : un pseudo = un seul joueur
-- À coller UNE fois dans Supabase > SQL Editor > New query > Run
-- (après schema.sql). On peut le relancer sans risque.
--
-- « Koffi », « koffi » et « KOFFI  » comptent comme le même pseudo.
-- ══════════════════════════════════════════════════════════════

-- 1. Les doublons déjà présents : le plus ancien garde son pseudo,
--    les autres reçoivent un petit suffixe (ex. « Koffi-3fa2 »).
with doublons as (
    select id, pseudo,
           row_number() over (partition by lower(trim(pseudo)) order by created_at, id) as rang
    from public.profiles
)
update public.profiles p
set pseudo = left(trim(d.pseudo), 19) || '-' || left(p.id::text, 4)
from doublons d
where p.id = d.id and d.rang > 1;

-- 2. La règle elle-même : la base refuse deux pseudos identiques
create unique index if not exists profiles_pseudo_unique
    on public.profiles (lower(trim(pseudo)));

-- 3. Inscription : pseudo déjà pris → l'inscription est refusée.
--    Sans pseudo, on en invente un unique (« Gramo-1a2b3c »).
create or replace function public.nouveau_compte()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
    choisi text := nullif(trim(left(new.raw_user_meta_data ->> 'pseudo', 24)), '');
begin
    if choisi is null then
        choisi := 'Gramo-' || left(new.id::text, 6);
    elsif exists (select 1 from public.profiles where lower(trim(pseudo)) = lower(choisi)) then
        raise exception 'pseudo_deja_utilise' using errcode = '23505';
    end if;
    insert into public.profiles (id, pseudo) values (new.id, choisi);
    return new;
end $$;

-- 4. Vérification avant d'envoyer le formulaire (« ce pseudo est-il libre ? »).
--    Répond seulement oui/non : ne dévoile rien d'autre sur les comptes.
create or replace function public.pseudo_disponible(p_pseudo text)
returns boolean language sql stable security definer set search_path = '' as $$
    select not exists (
        select 1 from public.profiles
        where lower(trim(pseudo)) = lower(trim(p_pseudo))
          and id is distinct from auth.uid()      -- son propre pseudo reste « libre » pour soi
    )
$$;
revoke all on function public.pseudo_disponible(text) from public;
grant execute on function public.pseudo_disponible(text) to anon, authenticated;
