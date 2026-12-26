-- ══════════════════════════════════════════════════════════════
-- GRAMO : la base calcule elle-même le prix et les Kermones
-- FICHIER GÉNÉRÉ par « node scripts/prix-sql.js » : ne pas modifier à la main.
-- À coller dans Supabase > SQL Editor > New query > Run
-- (après schema.sql). On peut le relancer sans risque.
--
-- Avant : l'appli envoyait le total et les Kermones, et la base les croyait.
-- Maintenant : l'appli envoie seulement QUELS plats et COMBIEN ; la base
-- retrouve les prix, ajoute la livraison, applique le code promo et les
-- récompenses que LA BASE a elle-même données (roue, fidélité), puis calcule les Kermones.
-- ══════════════════════════════════════════════════════════════

-- 1. La carte des prix (copie de js/menu-data.js, promos déjà appliquées)
create table if not exists public.plats (
    id        text primary key,
    nom       text not null,
    categorie text not null,
    prix      integer not null check (prix >= 0),
    kermones  integer not null default 0 check (kermones >= 0)
);
alter table public.plats add column if not exists disponible_le date;   -- plat de saison : pas commandable avant ce jour
alter table public.plats enable row level security;
-- Personne ne lit ni ne modifie cette table depuis l'appli : seule la fonction ci-dessous s'en sert.
revoke all on public.plats from anon, authenticated;

insert into public.plats (id, nom, categorie, prix, kermones, disponible_le) values
    ('combo-solo', 'Combo Solo', 'combos', 3000, 30, null),
    ('combo-duo', 'Combo Duo', 'combos', 5850, 60, null),
    ('combo-street', 'Combo Street', 'combos', 4000, 40, null),
    ('combo-famille', 'Combo Famille', 'combos', 14000, 140, null),
    ('mini-burgers', 'Mini Burgers Maxi Cheese', 'combos', 5000, 50, null),
    ('alloco', 'Alloco Signature', 'plats', 1500, 15, null),
    ('alloco-nature', 'Alloco Signature · Nature', 'plats', 1500, 15, null),
    ('alloco-oeuf', 'Alloco Signature · Avec œuf', 'plats', 1800, 16, null),
    ('alloco-poisson', 'Alloco Signature · Avec poisson frit', 'plats', 2500, 20, null),
    ('alloco-poulet', 'Alloco Signature · Avec poulet', 'plats', 3000, 24, null),
    ('brochettes', 'Brochettes Dream Loop', 'plats', 1700, 20, null),
    ('brochettes-boeuf', 'Brochettes Dream Loop · Bœuf', 'plats', 1700, 20, null),
    ('brochettes-poulet', 'Brochettes Dream Loop · Poulet', 'plats', 1700, 20, null),
    ('brochettes-mouton', 'Brochettes Dream Loop · Mouton', 'plats', 2150, 22, null),
    ('brochettes-mixte', 'Brochettes Dream Loop · Mixte', 'plats', 2150, 22, null),
    ('attieke-royal', 'Attiéké Royal', 'plats', 2500, 18, null),
    ('poisson-braise', 'Poisson braisé + riz', 'plats', 3000, 22, null),
    ('garba', 'Garba', 'plats', 1000, 10, null),
    ('garba-classique', 'Garba · Classique', 'plats', 1000, 10, null),
    ('garba-oeuf', 'Garba · Avec œuf', 'plats', 1200, 11, null),
    ('garba-alloco', 'Garba · Avec alloco', 'plats', 1500, 13, null),
    ('garba-double', 'Garba · Double thon', 'plats', 1500, 13, null),
    ('poulet-braise', 'Poulet braisé', 'plats', 3500, 30, null),
    ('poulet-braise-alloco', 'Poulet braisé · Avec alloco', 'plats', 3500, 30, null),
    ('poulet-braise-attieke', 'Poulet braisé · Avec attiéké', 'plats', 3500, 30, null),
    ('poulet-braise-frites', 'Poulet braisé · Avec frites', 'plats', 3500, 30, null),
    ('kedjenou', 'Kédjénou de poulet', 'plats', 3500, 30, null),
    ('foutou-graine', 'Foutou sauce graine', 'plats', 3000, 25, null),
    ('placali', 'Placali sauce kopè', 'plats', 2500, 20, null),
    ('agouti', 'Agouti braisé', 'plats', 5000, 45, null),
    ('soupe-poisson', 'Soupe de poisson', 'plats', 2500, 20, null),
    ('riz-gras', 'Riz gras', 'plats', 2000, 18, null),
    ('thieb', 'Thiéboudienne', 'plats', 3000, 25, null),
    ('tacos', 'Tacos Crevettes Bassam', 'plats', 2800, 25, null),
    ('burger', 'GRAMO Burger', 'plats', 3000, 25, null),
    ('burger-classique', 'GRAMO Burger · Classique', 'plats', 3000, 25, null),
    ('burger-double', 'GRAMO Burger · Double cheese', 'plats', 4000, 32, null),
    ('burger-chicken', 'GRAMO Burger · Chicken', 'plats', 3000, 25, null),
    ('hotdog', 'Hot-dog', 'plats', 1500, 12, null),
    ('pizza', 'Part de pizza', 'plats', 1500, 12, null),
    ('pizza-poivrons', 'Part de pizza · Fromage-poivrons', 'plats', 1500, 12, null),
    ('pizza-pepperoni', 'Part de pizza · Pepperoni', 'plats', 1800, 14, null),
    ('pizza-poulet', 'Part de pizza · Poulet', 'plats', 1800, 14, null),
    ('pizza-thon', 'Part de pizza · Thon', 'plats', 1800, 14, null),
    ('chawarma', 'Chawarma', 'plats', 2000, 18, null),
    ('chawarma-poulet', 'Chawarma · Poulet', 'plats', 2000, 18, null),
    ('chawarma-boeuf', 'Chawarma · Bœuf', 'plats', 2200, 19, null),
    ('chawarma-mixte', 'Chawarma · Mixte', 'plats', 2500, 21, null),
    ('mafe', 'Mafé', 'plats', 3000, 25, null),
    ('choukouya', 'Choukouya', 'plats', 3500, 30, '2027-01-10'::date),
    ('frites', 'Frites signature', 'plats', 1000, 8, '2027-03-01'::date),
    ('frites-classiques', 'Frites signature · Classiques', 'plats', 1000, 8, '2027-03-01'::date),
    ('frites-cheese', 'Frites signature · Cheese', 'plats', 1500, 12, '2027-03-01'::date),
    ('frites-cajun', 'Frites signature · Cajun', 'plats', 1200, 10, '2027-03-01'::date),
    ('frites-patate', 'Frites signature · Patate douce', 'plats', 1500, 12, '2027-03-01'::date),
    ('frites-ail', 'Frites signature · Ail-parmesan', 'plats', 1500, 12, '2027-03-01'::date),
    ('frites-coreennes', 'Frites signature · Coréennes épicées', 'plats', 1500, 12, '2027-03-01'::date),
    ('corn-dog', 'Corn dog', 'plats', 1200, 10, '2027-03-01'::date),
    ('corn-dog-classique', 'Corn dog · Classique', 'plats', 1200, 10, '2027-03-01'::date),
    ('corn-dog-fromage', 'Corn dog · Fromage', 'plats', 1500, 12, '2027-03-01'::date),
    ('corn-dog-patate', 'Corn dog · Pomme de terre', 'plats', 1500, 12, '2027-03-01'::date),
    ('corn-dog-coreen', 'Corn dog · Coréen épicé', 'plats', 1500, 12, '2027-03-01'::date),
    ('corn-dog-miel', 'Corn dog · Miel', 'plats', 1300, 11, '2027-03-01'::date),
    ('claclo', 'Claclo', 'plats', 500, 6, '2027-03-01'::date),
    ('escargots', 'Escargots braisés', 'plats', 3000, 26, '2027-05-01'::date),
    ('djoumgble', 'Sauce djoumgblé', 'plats', 3000, 26, '2027-08-01'::date),
    ('ramen-carrefour', 'Ramen du Carrefour 🍥', 'monde', 4500, 45, null),
    ('pho', 'Pho bœuf', 'monde', 4000, 35, null),
    ('chili', 'Chili con carne', 'monde', 3500, 30, null),
    ('soupe-oignon', 'Soupe à l’oignon', 'monde', 3000, 25, null),
    ('bao', 'Bao porc caramélisé', 'monde', 3000, 25, null),
    ('butter-chicken', 'Butter chicken & naan', 'monde', 4500, 40, null),
    ('lasagnes', 'Lasagnes bolognaise', 'monde', 4000, 35, null),
    ('smash-burger', 'Smash burger', 'monde', 3500, 30, null),
    ('poulet-coreen', 'Poulet frit coréen', 'monde', 4000, 35, null),
    ('poke-bowl', 'Poke bowl saumon', 'monde', 5000, 45, null),
    ('tacos-pastor', 'Tacos al pastor', 'monde', 3500, 30, null),
    ('sushi-box', 'Sushi box', 'monde', 6000, 55, null),
    ('salade-grecque', 'Salade grecque', 'monde', 3000, 25, null),
    ('pizza-margherita', 'Pizza margherita', 'monde', 4500, 40, null),
    ('pad-thai', 'Pad thaï crevettes', 'monde', 4000, 35, null),
    ('fish-chips', 'Fish & chips', 'monde', 4000, 35, null),
    ('falafel', 'Wrap falafel', 'monde', 2500, 20, null),
    ('paella', 'Paella', 'monde', 5500, 50, null),
    ('gyros', 'Gyros', 'monde', 3000, 26, '2027-05-01'::date),
    ('burrito', 'Burrito', 'monde', 3000, 26, '2027-05-01'::date),
    ('burrito-poulet', 'Burrito · Poulet', 'monde', 3000, 26, '2027-05-01'::date),
    ('burrito-boeuf', 'Burrito · Bœuf', 'monde', 3500, 30, '2027-05-01'::date),
    ('burrito-vege', 'Burrito · Végé', 'monde', 3000, 26, '2027-05-01'::date),
    ('nachos', 'Nachos', 'monde', 2500, 20, '2027-05-01'::date),
    ('quesadilla', 'Quesadilla', 'monde', 2500, 20, '2027-05-01'::date),
    ('sub', 'Sub sandwich', 'monde', 2500, 22, '2027-08-01'::date),
    ('sub-teriyaki', 'Sub sandwich · Poulet teriyaki', 'monde', 3000, 26, '2027-08-01'::date),
    ('sub-thon', 'Sub sandwich · Thon', 'monde', 2500, 22, '2027-08-01'::date),
    ('sub-steak', 'Sub sandwich · Steak-fromage', 'monde', 3500, 30, '2027-08-01'::date),
    ('sub-poulet', 'Sub sandwich · Poulet crudités', 'monde', 2500, 22, '2027-08-01'::date),
    ('bissap', 'Bissap', 'boissons', 500, 8, null),
    ('bissap-citron', 'Bissap · Citron vert', 'boissons', 500, 8, null),
    ('bissap-menthe', 'Bissap · Menthe', 'boissons', 500, 8, null),
    ('bissap-gingembre', 'Bissap · Gingembre', 'boissons', 600, 8, null),
    ('bissap-ananas', 'Bissap · Ananas', 'boissons', 700, 9, null),
    ('gnamakoudji', 'Gnamakoudji', 'boissons', 500, 6, null),
    ('jus-baobab', 'Jus de bouye', 'boissons', 700, 7, null),
    ('jus-passion', 'Jus de passion', 'boissons', 550, 7, null),
    ('cola', 'Pepsi', 'boissons', 500, 5, null),
    ('canette', 'Fanta orange', 'boissons', 500, 5, null),
    ('bubble-tea', 'Bubble tea', 'boissons', 2000, 14, null),
    ('bubble-tea-lait', 'Bubble tea · Thé au lait', 'boissons', 2000, 14, null),
    ('bubble-tea-taro', 'Bubble tea · Taro', 'boissons', 2200, 15, null),
    ('bubble-tea-mangue', 'Bubble tea · Mangue', 'boissons', 2200, 15, null),
    ('bubble-tea-fraise', 'Bubble tea · Fraise', 'boissons', 2200, 15, null),
    ('bubble-tea-matcha', 'Bubble tea · Matcha', 'boissons', 2500, 16, null),
    ('cafe-touba', 'Café Touba', 'boissons', 300, 4, null),
    ('eau', 'Eau minérale', 'boissons', 300, 2, null),
    ('chocolat-chaud', 'Chocolat chaud épicé', 'boissons', 1500, 12, null),
    ('smoothie-mangue', 'Smoothie', 'boissons', 1800, 14, null),
    ('smoothie-mangue-mangue', 'Smoothie · Mangue-passion', 'boissons', 1800, 14, null),
    ('smoothie-mangue-fraise', 'Smoothie · Fraise-banane', 'boissons', 1800, 14, null),
    ('smoothie-mangue-ananas', 'Smoothie · Ananas-coco', 'boissons', 1800, 14, null),
    ('mocktails', 'Mocktails', 'boissons', 1500, 12, null),
    ('mocktails-mojito', 'Mocktails · Virgin mojito', 'boissons', 1500, 12, null),
    ('mocktails-bissap', 'Mocktails · Bissap fizz', 'boissons', 1500, 12, null),
    ('mocktails-passion', 'Mocktails · Passion-gingembre', 'boissons', 1500, 12, null),
    ('mocktails-pina', 'Mocktails · Piña colada sans alcool', 'boissons', 1800, 14, null),
    ('frappes', 'Frappés', 'boissons', 2000, 15, '2027-01-10'::date),
    ('frappes-caramel', 'Frappés · Caramel', 'boissons', 2000, 15, '2027-01-10'::date),
    ('frappes-chocolat', 'Frappés · Chocolat', 'boissons', 2000, 15, '2027-01-10'::date),
    ('frappes-fraise', 'Frappés · Fraise', 'boissons', 2000, 15, '2027-01-10'::date),
    ('frappes-cookies', 'Frappés · Cookies', 'boissons', 2200, 16, '2027-01-10'::date),
    ('frappes-noisette', 'Frappés · Noisette', 'boissons', 2200, 16, '2027-01-10'::date),
    ('frappes-cappuccino', 'Frappés · Cappuccino', 'boissons', 2000, 15, '2027-01-10'::date),
    ('frappes-pina', 'Frappés · Piña', 'boissons', 2200, 16, '2027-01-10'::date),
    ('beignets', 'Beignets maison', 'desserts', 500, 10, null),
    ('donut', 'Donut glacé', 'desserts', 800, 8, null),
    ('donut-sucre', 'Donut glacé · Sucre glace', 'desserts', 800, 8, null),
    ('donut-chocolat', 'Donut glacé · Chocolat', 'desserts', 800, 8, null),
    ('donut-fraise', 'Donut glacé · Fraise', 'desserts', 800, 8, null),
    ('donut-caramel', 'Donut glacé · Caramel beurre salé', 'desserts', 900, 9, null),
    ('donut-nutella', 'Donut glacé · Nutella', 'desserts', 1000, 10, null),
    ('donut-cookies', 'Donut glacé · Cookies & cream', 'desserts', 1000, 10, null),
    ('fraisier', 'Fraisier', 'desserts', 1150, 12, null),
    ('degue', 'Dêguê', 'desserts', 700, 7, null),
    ('gateau-coco', 'Gâteau coco', 'desserts', 500, 5, null),
    ('glace-coco', 'Glace artisanale', 'desserts', 1000, 8, null),
    ('glace-coco-coco', 'Glace artisanale · Coco', 'desserts', 1000, 8, null),
    ('glace-coco-vanille', 'Glace artisanale · Vanille', 'desserts', 1000, 8, null),
    ('glace-coco-chocolat', 'Glace artisanale · Chocolat', 'desserts', 1000, 8, null),
    ('glace-coco-mangue', 'Glace artisanale · Mangue', 'desserts', 1000, 8, null),
    ('glace-coco-fraise', 'Glace artisanale · Fraise', 'desserts', 1000, 8, null),
    ('salade-fruits', 'Salade de fruits', 'desserts', 1000, 8, null),
    ('churros', 'Churros', 'desserts', 1500, 12, null),
    ('churros-cannelle', 'Churros · Sucre-cannelle', 'desserts', 1500, 12, null),
    ('churros-chocolat', 'Churros · Sauce chocolat', 'desserts', 2000, 15, null),
    ('churros-caramel', 'Churros · Sauce caramel', 'desserts', 2000, 15, null),
    ('churros-nutella', 'Churros · Nutella', 'desserts', 2500, 18, null),
    ('gaufre', 'Gaufre', 'desserts', 1000, 8, null),
    ('gaufre-sucre', 'Gaufre · Sucre glace', 'desserts', 1000, 8, null),
    ('gaufre-nutella', 'Gaufre · Nutella', 'desserts', 1500, 12, null),
    ('gaufre-banane', 'Gaufre · Banane-chocolat', 'desserts', 1800, 14, null),
    ('gaufre-cookies', 'Gaufre · Cookies & cream', 'desserts', 1800, 14, null),
    ('gaufre-fruits', 'Gaufre · Fruits rouges-chantilly', 'desserts', 2000, 15, null),
    ('mochi', 'Mochi glacés', 'desserts', 2000, 15, null),
    ('crepes', 'Crêpes', 'desserts', 1000, 8, null),
    ('crepes-sucre', 'Crêpes · Sucre', 'desserts', 1000, 8, null),
    ('crepes-miel', 'Crêpes · Miel-citron', 'desserts', 1200, 10, null),
    ('crepes-nutella', 'Crêpes · Nutella', 'desserts', 1500, 12, null),
    ('crepes-cookies', 'Crêpes · Cookies', 'desserts', 1800, 14, null),
    ('crepes-banane', 'Crêpes · Banane-chocolat', 'desserts', 2000, 15, null),
    ('croissants', 'Croissants', 'desserts', 600, 6, '2027-01-10'::date),
    ('croissants-beurre', 'Croissants · Pur beurre', 'desserts', 600, 6, '2027-01-10'::date),
    ('croissants-chocolat', 'Croissants · Chocolat', 'desserts', 800, 7, '2027-01-10'::date),
    ('croissants-amande', 'Croissants · Amande', 'desserts', 1000, 8, '2027-01-10'::date),
    ('croissants-pistache', 'Croissants · Pistache', 'desserts', 1200, 10, '2027-01-10'::date),
    ('croissants-framboise', 'Croissants · Framboise', 'desserts', 1000, 8, '2027-01-10'::date),
    ('cookies', 'Cookies géants', 'desserts', 800, 7, '2027-01-10'::date),
    ('cookies-pepites', 'Cookies géants · Pépites chocolat', 'desserts', 800, 7, '2027-01-10'::date),
    ('cookies-double', 'Cookies géants · Double chocolat', 'desserts', 900, 8, '2027-01-10'::date),
    ('cookies-redvelvet', 'Cookies géants · Red velvet', 'desserts', 1000, 8, '2027-01-10'::date),
    ('cookies-caramel', 'Cookies géants · Caramel beurre salé', 'desserts', 1000, 8, '2027-01-10'::date),
    ('brownie', 'Brownie', 'desserts', 1000, 8, '2027-03-01'::date),
    ('cheesecake', 'Cheesecake', 'desserts', 2000, 15, '2027-03-01'::date),
    ('banana-split', 'Banana split', 'desserts', 2000, 15, '2027-05-01'::date),
    ('tarte-pommes', 'Tarte aux pommes', 'desserts', 1500, 12, '2027-08-01'::date),
    ('smores', 'S’mores', 'desserts', 1500, 12, '2027-08-01'::date),
    ('pastel-nata', 'Pastel de nata', 'desserts', 800, 7, '2027-08-01'::date),
    ('biere-locale', 'Bière locale', 'alcool', 1000, 0, null),
    ('biere-locale-flag', 'Bière locale · Flag', 'alcool', 1000, 0, null),
    ('biere-locale-castel', 'Bière locale · Castel', 'alcool', 1000, 0, null),
    ('biere-locale-beaufort', 'Bière locale · Beaufort', 'alcool', 1000, 0, null),
    ('biere-locale-33', 'Bière locale · 33 Export', 'alcool', 1000, 0, null),
    ('biere-blonde', 'Bière blonde', 'alcool', 700, 0, null),
    ('bangui', 'Bangui', 'alcool', 500, 0, null),
    ('tchapalo', 'Tchapalo', 'alcool', 500, 0, null),
    ('vin-rouge', 'Vin au verre', 'alcool', 1500, 0, null),
    ('vin-verre-rouge', 'Vin au verre · Rouge', 'alcool', 1500, 0, null),
    ('vin-verre-blanc', 'Vin au verre · Blanc', 'alcool', 1500, 0, null),
    ('vin-verre-rose', 'Vin au verre · Rosé', 'alcool', 1500, 0, null),
    ('cocktails', 'Cocktails', 'alcool', 2500, 0, null),
    ('cocktail-mojito', 'Cocktails · Mojito', 'alcool', 3000, 0, null),
    ('cocktail-pina', 'Cocktails · Piña colada', 'alcool', 3500, 0, null),
    ('cocktail-caipi', 'Cocktails · Caïpirinha', 'alcool', 3000, 0, null),
    ('cocktail-margarita', 'Cocktails · Margarita', 'alcool', 3500, 0, null),
    ('cocktail-cuba', 'Cocktails · Cuba libre', 'alcool', 2500, 0, null),
    ('cocktail-sotb', 'Cocktails · Sex on the beach', 'alcool', 3500, 0, null),
    ('cocktail-bissap', 'Cocktails · Bissap royal', 'alcool', 3000, 0, null)
on conflict (id) do update
    set nom = excluded.nom, categorie = excluded.categorie,
        prix = excluded.prix, kermones = excluded.kermones,
        disponible_le = excluded.disponible_le;

-- 2. Les récompenses : c'est la base qui tire la roue et qui compte les tampons.
--    L'appli peut seulement LIRE les siennes et demander à en utiliser une.
create table if not exists public.recompenses (
    id          bigint generated always as identity primary key,
    client_id   uuid not null references public.profiles on delete cascade,
    type        text not null check (type in ('boisson', 'dessert', 'repas')),
    origine     text not null check (origine in ('roue', 'fidelite')),
    commande_id bigint references public.commandes on delete set null,   -- vide = pas encore utilisée
    created_at  timestamptz not null default now()
);
create index if not exists recompenses_client on public.recompenses (client_id);
create table if not exists public.tours_roue (
    id        bigint generated always as identity primary key,
    client_id uuid not null references public.profiles on delete cascade,
    jour      date not null default (now() at time zone 'utc')::date,    -- Abidjan = heure UTC
    bonus     boolean not null default false,
    defi      text not null,
    termine   boolean not null default false
);
create index if not exists tours_roue_client on public.tours_roue (client_id, jour);
alter table public.recompenses enable row level security;
alter table public.tours_roue  enable row level security;
revoke all on public.recompenses, public.tours_roue from anon, authenticated;

-- Une récompense est libre si elle n'a jamais servi, ou si la commande où elle a servi est annulée
create or replace function public.recompense_libre(p_commande bigint)
returns boolean language sql stable security definer set search_path = '' as $$
    select p_commande is null
        or exists (select 1 from public.commandes c where c.id = p_commande and c.statut = 'annulee')
$$;

-- Carte de fidélité : 1 tampon par article d'une commande LIVRÉE, 10 tampons = 1 repas offert
create or replace function public.tampons_gagnes(p_client uuid)
returns integer language sql stable security definer set search_path = '' as $$
    select coalesce(sum((x ->> 'quantite')::integer), 0)::integer
    from public.commandes c, jsonb_array_elements(c.articles) x
    where c.client_id = p_client and c.statut = 'livree'
$$;
create or replace function public.repas_fidelite(p_client uuid)
returns integer language sql stable security definer set search_path = '' as $$
    select greatest(0, public.tampons_gagnes(p_client) / 10 - (
        select count(*) from public.recompenses r
        where r.client_id = p_client and r.origine = 'fidelite' and not public.recompense_libre(r.commande_id)
    ))::integer
$$;

-- Tours gratuits du jour : 3, plus 1 par case « Rejoue »
create or replace function public.tours_gratuits(p_client uuid)
returns integer language sql stable security definer set search_path = '' as $$
    select greatest(0, 3 + count(*) filter (where t.defi = 'Rejoue') - count(*) filter (where not t.bonus))::integer
    from public.tours_roue t
    where t.client_id = p_client and t.jour = (now() at time zone 'utc')::date
$$;

-- Ce que l'appli affiche : coupons, repas offerts, tampons, tours restants
create or replace function public.mes_recompenses()
returns jsonb language sql stable security definer set search_path = '' as $$
    select jsonb_build_object(
        'coupons', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'type', r.type, 'date', r.created_at) order by r.id desc)
                             from public.recompenses r
                             where r.client_id = auth.uid() and r.type <> 'repas' and public.recompense_libre(r.commande_id)), '[]'::jsonb),
        'repas', public.repas_fidelite(auth.uid())
                 + (select count(*) from public.recompenses r
                    where r.client_id = auth.uid() and r.type = 'repas' and r.origine = 'roue' and public.recompense_libre(r.commande_id)),
        'tampons', public.tampons_gagnes(auth.uid()) % 10,
        'tours', public.tours_gratuits(auth.uid()))
$$;

-- La roue : le tirage se fait ICI (mêmes cases et mêmes poids que DEFIS dans js/roue.js)
create or replace function public.tourner_roue(p_bonus boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
    moi    uuid := auth.uid();
    noms   text[]    := array['Afro Dance', 'Freestyle', 'Piment', 'Mime Food', 'JACKPOT', 'Speed', 'Quiz', 'Blind', 'Rejoue', 'Pose', 'Nouchi', 'Mystère'
    ];
    poids  integer[] := array[10, 12, 8, 12, 2, 6, 10, 8, 4, 12, 10, 8
    ];
    tirage double precision;
    choix  text;
    num    bigint;
begin
    if moi is null then raise exception 'Connecte-toi pour tourner la roue'; end if;
    perform 1 from public.profiles pr where pr.id = moi for update;   -- un seul tour à la fois
    if p_bonus then
        if (select count(*) from public.tours_roue t where t.client_id = moi and t.bonus
              and t.jour = (now() at time zone 'utc')::date) >= 3 then
            raise exception 'Tu as déjà pris tes 3 tours bonus aujourd''hui. Reviens demain !';
        end if;
    elsif public.tours_gratuits(moi) < 1 then
        raise exception 'Plus de tours gratuits aujourd''hui. Reviens demain !';
    end if;

    tirage := random() * (select sum(x) from unnest(poids) x);
    for i in 1 .. array_length(noms, 1) loop
        choix := noms[i];
        tirage := tirage - poids[i];
        exit when tirage < 0;
    end loop;

    insert into public.tours_roue (client_id, bonus, defi) values (moi, p_bonus, choix) returning id into num;
    if choix = 'JACKPOT' then
        insert into public.recompenses (client_id, type, origine) values (moi, 'repas', 'roue');
    end if;
    return jsonb_build_object('tour', num, 'defi', choix);
end $$;

-- « Défi réussi » : le coupon n'existe que si la roue est vraiment tombée dessus, et une seule fois
create or replace function public.valider_defi(p_tour bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare
    choix text;
    lot   text;
begin
    update public.tours_roue t set termine = true
    where t.id = p_tour and t.client_id = auth.uid() and not t.termine
      and t.jour >= (now() at time zone 'utc')::date - 1
    returning t.defi into choix;
    if choix is null then raise exception 'Ce défi est déjà terminé'; end if;
    lot := case choix when 'Piment' then 'boisson' when 'Blind' then 'boisson' when 'Speed' then 'dessert' end;
    if lot is not null then
        insert into public.recompenses (client_id, type, origine) values (auth.uid(), lot, 'roue');
    end if;
end $$;

revoke all on function public.recompense_libre(bigint), public.tampons_gagnes(uuid), public.repas_fidelite(uuid),
    public.tours_gratuits(uuid), public.mes_recompenses(), public.tourner_roue(boolean), public.valider_defi(bigint)
    from public, anon, authenticated;
grant execute on function public.mes_recompenses(), public.tourner_roue(boolean), public.valider_defi(bigint) to authenticated;

-- 3. Toutes les anciennes versions de la fonction disparaissent (quelle que soit leur liste d'arguments),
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

-- 4. La nouvelle : p_articles = [{ "id": "alloco", "quantite": 2 }, ...]
create or replace function public.passer_commande(
    p_articles     jsonb,
    p_mode         text,
    p_code         text    default null,   -- code promo tapé (revérifié ici)
    p_recompenses  integer default 0,      -- IGNORÉ (gardé pour les anciennes versions de l'appli)
    p_camion       text    default null,
    p_moyen        text    default null,
    p_reference    text    default null,
    p_note         text    default null,
    p_adresse      text    default null,
    p_telephone    text    default null,
    p_coupon       bigint  default null,   -- numéro du coupon de la roue à utiliser
    p_repas        boolean default false   -- utiliser un repas offert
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
    min_boisson  integer;        -- la boisson la moins chère du panier
    min_dessert  integer;        -- le dessert le moins cher du panier
    max_repas    integer := 0;   -- le plat ou combo le plus cher du panier
    remise_code  integer := 0;
    recompenses  integer := 0;
    lot          text;           -- type du coupon
    repas_id     bigint;         -- repas gagné à la roue ; vide = carte de fidélité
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

    -- Une seule commande à la fois par client (pas deux fois la même récompense)
    perform 1 from public.profiles pr where pr.id = moi for update;

    -- Même référence déjà reçue (réseau coupé juste après l'envoi) : on renvoie la commande, sans la doubler
    if p_reference is not null then
        return query select c.id, c.total, c.kermones from public.commandes c
                     where c.client_id = moi and c.reference = left(p_reference, 40)
                       and c.created_at > now() - interval '1 hour' limit 1;
        if found then return; end if;
    end if;

    -- Chaque article : le prix vient de la table, jamais de l'appli
    for a in select * from jsonb_array_elements(p_articles) loop
        select * into p from public.plats where id = a ->> 'id';
        if not found then raise exception 'Plat inconnu : %', coalesce(a ->> 'id', '?'); end if;
        if p.disponible_le > (now() at time zone 'utc')::date then
            raise exception '% arrive le %', p.nom, to_char(p.disponible_le, 'DD/MM/YYYY');
        end if;
        q := coalesce((a ->> 'quantite')::integer, 0);
        if q < 1 or q > 20 then raise exception 'Quantité invalide pour %', p.nom; end if;

        sous_total := sous_total + p.prix * q;
        gain := gain + p.kermones * q;
        if p.categorie = 'boissons' then min_boisson := least(min_boisson, p.prix); end if;
        if p.categorie = 'desserts' then min_dessert := least(min_dessert, p.prix); end if;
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

    -- Coupon de la roue : il doit exister, être à ce client et ne pas avoir servi
    if p_coupon is not null then
        select r.type into lot from public.recompenses r
        where r.id = p_coupon and r.client_id = moi and r.type <> 'repas' and public.recompense_libre(r.commande_id);
        if lot is null then raise exception 'Ce coupon n''est plus valable'; end if;
        recompenses := coalesce(case lot when 'boisson' then min_boisson else min_dessert end, 0);
        if recompenses = 0 then raise exception 'Ce coupon ne va avec aucun article du panier'; end if;
    end if;
    -- Repas offert : gagné à la roue d'abord, sinon carte de fidélité pleine
    if p_repas then
        if max_repas = 0 then raise exception 'Ajoute un plat pour utiliser ton repas offert'; end if;
        select r.id into repas_id from public.recompenses r
        where r.client_id = moi and r.type = 'repas' and r.origine = 'roue' and public.recompense_libre(r.commande_id)
        order by r.id limit 1;
        if repas_id is null and public.repas_fidelite(moi) < 1 then
            raise exception 'Tu n''as pas de repas offert disponible';
        end if;
        recompenses := recompenses + max_repas;
    end if;

    if p_mode = 'livraison' and sous_total < 10000 then frais := 500; end if;
    a_paye := greatest(0, sous_total - remise_code - recompenses + frais);

    insert into public.commandes (client_id, client_pseudo, articles, total, kermones,
                                  mode, camion, moyen, reference, note)
    select moi, pr.pseudo, detail, a_paye, gain,
           p_mode, p_camion, left(p_moyen, 40), left(p_reference, 40), nullif(left(trim(p_note), 200), '')
    from public.profiles pr where pr.id = moi
    returning id into num;

    -- Les récompenses utilisées sont rattachées à la commande
    if p_coupon is not null then
        update public.recompenses r set commande_id = num where r.id = p_coupon;
    end if;
    if p_repas and repas_id is not null then
        update public.recompenses r set commande_id = num where r.id = repas_id;
    elsif p_repas then
        insert into public.recompenses (client_id, type, origine, commande_id) values (moi, 'repas', 'fidelite', num);
    end if;

    if p_mode = 'livraison' then
        insert into public.livraisons (commande_id, adresse, telephone)
        values (num, left(trim(p_adresse), 200), nullif(left(trim(p_telephone), 20), ''));
    end if;

    update public.profiles set kermones = public.profiles.kermones + gain where id = moi;
    return query select num, a_paye, gain;
end $$;

revoke all on function public.passer_commande(jsonb, text, text, integer, text, text, text, text, text, text, bigint, boolean) from public, anon;
grant execute on function public.passer_commande(jsonb, text, text, integer, text, text, text, text, text, text, bigint, boolean) to authenticated;

-- 5. L'appli voit tout de suite la nouvelle fonction
notify pgrst, 'reload schema';
