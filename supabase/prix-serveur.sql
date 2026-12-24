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
    ('combo-solo', 'Combo Solo', 'combos', 3000, 30),
    ('combo-duo', 'Combo Duo', 'combos', 5850, 60),
    ('combo-street', 'Combo Street', 'combos', 4000, 40),
    ('combo-famille', 'Combo Famille', 'combos', 14000, 140),
    ('mini-burgers', 'Mini Burgers Maxi Cheese', 'combos', 5000, 50),
    ('alloco', 'Alloco Signature', 'plats', 1500, 15),
    ('alloco-nature', 'Alloco Signature · Nature', 'plats', 1500, 15),
    ('alloco-oeuf', 'Alloco Signature · Avec œuf', 'plats', 1800, 16),
    ('alloco-poisson', 'Alloco Signature · Avec poisson frit', 'plats', 2500, 20),
    ('alloco-poulet', 'Alloco Signature · Avec poulet', 'plats', 3000, 24),
    ('brochettes', 'Brochettes Dream Loop', 'plats', 1700, 20),
    ('brochettes-boeuf', 'Brochettes Dream Loop · Bœuf', 'plats', 1700, 20),
    ('brochettes-poulet', 'Brochettes Dream Loop · Poulet', 'plats', 1700, 20),
    ('brochettes-mouton', 'Brochettes Dream Loop · Mouton', 'plats', 2150, 22),
    ('brochettes-mixte', 'Brochettes Dream Loop · Mixte', 'plats', 2150, 22),
    ('attieke-royal', 'Attiéké Royal', 'plats', 2500, 18),
    ('poisson-braise', 'Poisson braisé + riz', 'plats', 3000, 22),
    ('garba', 'Garba', 'plats', 1000, 10),
    ('garba-classique', 'Garba · Classique', 'plats', 1000, 10),
    ('garba-oeuf', 'Garba · Avec œuf', 'plats', 1200, 11),
    ('garba-alloco', 'Garba · Avec alloco', 'plats', 1500, 13),
    ('garba-double', 'Garba · Double thon', 'plats', 1500, 13),
    ('poulet-braise', 'Poulet braisé', 'plats', 3500, 30),
    ('poulet-braise-alloco', 'Poulet braisé · Avec alloco', 'plats', 3500, 30),
    ('poulet-braise-attieke', 'Poulet braisé · Avec attiéké', 'plats', 3500, 30),
    ('poulet-braise-frites', 'Poulet braisé · Avec frites', 'plats', 3500, 30),
    ('kedjenou', 'Kédjénou de poulet', 'plats', 3500, 30),
    ('foutou-graine', 'Foutou sauce graine', 'plats', 3000, 25),
    ('placali', 'Placali sauce kopè', 'plats', 2500, 20),
    ('agouti', 'Agouti braisé', 'plats', 5000, 45),
    ('soupe-poisson', 'Soupe de poisson', 'plats', 2500, 20),
    ('riz-gras', 'Riz gras', 'plats', 2000, 18),
    ('thieb', 'Thiéboudienne', 'plats', 3000, 25),
    ('tacos', 'Tacos Crevettes Bassam', 'plats', 2800, 25),
    ('burger', 'GRAMO Burger', 'plats', 3000, 25),
    ('burger-classique', 'GRAMO Burger · Classique', 'plats', 3000, 25),
    ('burger-double', 'GRAMO Burger · Double cheese', 'plats', 4000, 32),
    ('burger-chicken', 'GRAMO Burger · Chicken', 'plats', 3000, 25),
    ('hotdog', 'Hot-dog', 'plats', 1500, 12),
    ('pizza', 'Part de pizza', 'plats', 1500, 12),
    ('pizza-poivrons', 'Part de pizza · Fromage-poivrons', 'plats', 1500, 12),
    ('pizza-pepperoni', 'Part de pizza · Pepperoni', 'plats', 1800, 14),
    ('pizza-poulet', 'Part de pizza · Poulet', 'plats', 1800, 14),
    ('pizza-thon', 'Part de pizza · Thon', 'plats', 1800, 14),
    ('chawarma', 'Chawarma', 'plats', 2000, 18),
    ('chawarma-poulet', 'Chawarma · Poulet', 'plats', 2000, 18),
    ('chawarma-boeuf', 'Chawarma · Bœuf', 'plats', 2200, 19),
    ('chawarma-mixte', 'Chawarma · Mixte', 'plats', 2500, 21),
    ('mafe', 'Mafé', 'plats', 3000, 25),
    ('choukouya', 'Choukouya', 'plats', 3500, 30),
    ('frites', 'Frites signature', 'plats', 1000, 8),
    ('frites-classiques', 'Frites signature · Classiques', 'plats', 1000, 8),
    ('frites-cheese', 'Frites signature · Cheese', 'plats', 1500, 12),
    ('frites-cajun', 'Frites signature · Cajun', 'plats', 1200, 10),
    ('frites-patate', 'Frites signature · Patate douce', 'plats', 1500, 12),
    ('frites-ail', 'Frites signature · Ail-parmesan', 'plats', 1500, 12),
    ('frites-coreennes', 'Frites signature · Coréennes épicées', 'plats', 1500, 12),
    ('corn-dog', 'Corn dog', 'plats', 1200, 10),
    ('corn-dog-classique', 'Corn dog · Classique', 'plats', 1200, 10),
    ('corn-dog-fromage', 'Corn dog · Fromage', 'plats', 1500, 12),
    ('corn-dog-patate', 'Corn dog · Pomme de terre', 'plats', 1500, 12),
    ('corn-dog-coreen', 'Corn dog · Coréen épicé', 'plats', 1500, 12),
    ('corn-dog-miel', 'Corn dog · Miel', 'plats', 1300, 11),
    ('claclo', 'Claclo', 'plats', 500, 6),
    ('escargots', 'Escargots braisés', 'plats', 3000, 26),
    ('djoumgble', 'Sauce djoumgblé', 'plats', 3000, 26),
    ('ramen-carrefour', 'Ramen du Carrefour 🍥', 'monde', 4500, 45),
    ('pho', 'Pho bœuf', 'monde', 4000, 35),
    ('chili', 'Chili con carne', 'monde', 3500, 30),
    ('soupe-oignon', 'Soupe à l’oignon', 'monde', 3000, 25),
    ('bao', 'Bao porc caramélisé', 'monde', 3000, 25),
    ('butter-chicken', 'Butter chicken & naan', 'monde', 4500, 40),
    ('lasagnes', 'Lasagnes bolognaise', 'monde', 4000, 35),
    ('smash-burger', 'Smash burger', 'monde', 3500, 30),
    ('poulet-coreen', 'Poulet frit coréen', 'monde', 4000, 35),
    ('poke-bowl', 'Poke bowl saumon', 'monde', 5000, 45),
    ('tacos-pastor', 'Tacos al pastor', 'monde', 3500, 30),
    ('sushi-box', 'Sushi box', 'monde', 6000, 55),
    ('salade-grecque', 'Salade grecque', 'monde', 3000, 25),
    ('pizza-margherita', 'Pizza margherita', 'monde', 4500, 40),
    ('pad-thai', 'Pad thaï crevettes', 'monde', 4000, 35),
    ('fish-chips', 'Fish & chips', 'monde', 4000, 35),
    ('falafel', 'Wrap falafel', 'monde', 2500, 20),
    ('paella', 'Paella', 'monde', 5500, 50),
    ('gyros', 'Gyros', 'monde', 3000, 26),
    ('burrito', 'Burrito', 'monde', 3000, 26),
    ('burrito-poulet', 'Burrito · Poulet', 'monde', 3000, 26),
    ('burrito-boeuf', 'Burrito · Bœuf', 'monde', 3500, 30),
    ('burrito-vege', 'Burrito · Végé', 'monde', 3000, 26),
    ('nachos', 'Nachos', 'monde', 2500, 20),
    ('quesadilla', 'Quesadilla', 'monde', 2500, 20),
    ('sub', 'Sub sandwich', 'monde', 2500, 22),
    ('sub-teriyaki', 'Sub sandwich · Poulet teriyaki', 'monde', 3000, 26),
    ('sub-thon', 'Sub sandwich · Thon', 'monde', 2500, 22),
    ('sub-steak', 'Sub sandwich · Steak-fromage', 'monde', 3500, 30),
    ('sub-poulet', 'Sub sandwich · Poulet crudités', 'monde', 2500, 22),
    ('bissap', 'Bissap', 'boissons', 500, 8),
    ('bissap-citron', 'Bissap · Citron vert', 'boissons', 500, 8),
    ('bissap-menthe', 'Bissap · Menthe', 'boissons', 500, 8),
    ('bissap-gingembre', 'Bissap · Gingembre', 'boissons', 600, 8),
    ('bissap-ananas', 'Bissap · Ananas', 'boissons', 700, 9),
    ('gnamakoudji', 'Gnamakoudji', 'boissons', 500, 6),
    ('jus-baobab', 'Jus de bouye', 'boissons', 700, 7),
    ('jus-passion', 'Jus de passion', 'boissons', 550, 7),
    ('cola', 'Pepsi', 'boissons', 500, 5),
    ('canette', 'Fanta orange', 'boissons', 500, 5),
    ('bubble-tea', 'Bubble tea', 'boissons', 2000, 14),
    ('bubble-tea-lait', 'Bubble tea · Thé au lait', 'boissons', 2000, 14),
    ('bubble-tea-taro', 'Bubble tea · Taro', 'boissons', 2200, 15),
    ('bubble-tea-mangue', 'Bubble tea · Mangue', 'boissons', 2200, 15),
    ('bubble-tea-fraise', 'Bubble tea · Fraise', 'boissons', 2200, 15),
    ('bubble-tea-matcha', 'Bubble tea · Matcha', 'boissons', 2500, 16),
    ('cafe-touba', 'Café Touba', 'boissons', 300, 4),
    ('eau', 'Eau minérale', 'boissons', 300, 2),
    ('chocolat-chaud', 'Chocolat chaud épicé', 'boissons', 1500, 12),
    ('smoothie-mangue', 'Smoothie', 'boissons', 1800, 14),
    ('smoothie-mangue-mangue', 'Smoothie · Mangue-passion', 'boissons', 1800, 14),
    ('smoothie-mangue-fraise', 'Smoothie · Fraise-banane', 'boissons', 1800, 14),
    ('smoothie-mangue-ananas', 'Smoothie · Ananas-coco', 'boissons', 1800, 14),
    ('mocktails', 'Mocktails', 'boissons', 1500, 12),
    ('mocktails-mojito', 'Mocktails · Virgin mojito', 'boissons', 1500, 12),
    ('mocktails-bissap', 'Mocktails · Bissap fizz', 'boissons', 1500, 12),
    ('mocktails-passion', 'Mocktails · Passion-gingembre', 'boissons', 1500, 12),
    ('mocktails-pina', 'Mocktails · Piña colada sans alcool', 'boissons', 1800, 14),
    ('frappes', 'Frappés', 'boissons', 2000, 15),
    ('frappes-caramel', 'Frappés · Caramel', 'boissons', 2000, 15),
    ('frappes-chocolat', 'Frappés · Chocolat', 'boissons', 2000, 15),
    ('frappes-fraise', 'Frappés · Fraise', 'boissons', 2000, 15),
    ('frappes-cookies', 'Frappés · Cookies', 'boissons', 2200, 16),
    ('frappes-noisette', 'Frappés · Noisette', 'boissons', 2200, 16),
    ('frappes-cappuccino', 'Frappés · Cappuccino', 'boissons', 2000, 15),
    ('frappes-pina', 'Frappés · Piña', 'boissons', 2200, 16),
    ('beignets', 'Beignets maison', 'desserts', 500, 10),
    ('donut', 'Donut glacé', 'desserts', 800, 8),
    ('donut-sucre', 'Donut glacé · Sucre glace', 'desserts', 800, 8),
    ('donut-chocolat', 'Donut glacé · Chocolat', 'desserts', 800, 8),
    ('donut-fraise', 'Donut glacé · Fraise', 'desserts', 800, 8),
    ('donut-caramel', 'Donut glacé · Caramel beurre salé', 'desserts', 900, 9),
    ('donut-nutella', 'Donut glacé · Nutella', 'desserts', 1000, 10),
    ('donut-cookies', 'Donut glacé · Cookies & cream', 'desserts', 1000, 10),
    ('fraisier', 'Fraisier', 'desserts', 1150, 12),
    ('degue', 'Dêguê', 'desserts', 700, 7),
    ('gateau-coco', 'Gâteau coco', 'desserts', 500, 5),
    ('glace-coco', 'Glace artisanale', 'desserts', 1000, 8),
    ('glace-coco-coco', 'Glace artisanale · Coco', 'desserts', 1000, 8),
    ('glace-coco-vanille', 'Glace artisanale · Vanille', 'desserts', 1000, 8),
    ('glace-coco-chocolat', 'Glace artisanale · Chocolat', 'desserts', 1000, 8),
    ('glace-coco-mangue', 'Glace artisanale · Mangue', 'desserts', 1000, 8),
    ('glace-coco-fraise', 'Glace artisanale · Fraise', 'desserts', 1000, 8),
    ('salade-fruits', 'Salade de fruits', 'desserts', 1000, 8),
    ('churros', 'Churros', 'desserts', 1500, 12),
    ('churros-cannelle', 'Churros · Sucre-cannelle', 'desserts', 1500, 12),
    ('churros-chocolat', 'Churros · Sauce chocolat', 'desserts', 2000, 15),
    ('churros-caramel', 'Churros · Sauce caramel', 'desserts', 2000, 15),
    ('churros-nutella', 'Churros · Nutella', 'desserts', 2500, 18),
    ('gaufre', 'Gaufre', 'desserts', 1000, 8),
    ('gaufre-sucre', 'Gaufre · Sucre glace', 'desserts', 1000, 8),
    ('gaufre-nutella', 'Gaufre · Nutella', 'desserts', 1500, 12),
    ('gaufre-banane', 'Gaufre · Banane-chocolat', 'desserts', 1800, 14),
    ('gaufre-cookies', 'Gaufre · Cookies & cream', 'desserts', 1800, 14),
    ('gaufre-fruits', 'Gaufre · Fruits rouges-chantilly', 'desserts', 2000, 15),
    ('mochi', 'Mochi glacés', 'desserts', 2000, 15),
    ('crepes', 'Crêpes', 'desserts', 1000, 8),
    ('crepes-sucre', 'Crêpes · Sucre', 'desserts', 1000, 8),
    ('crepes-miel', 'Crêpes · Miel-citron', 'desserts', 1200, 10),
    ('crepes-nutella', 'Crêpes · Nutella', 'desserts', 1500, 12),
    ('crepes-cookies', 'Crêpes · Cookies', 'desserts', 1800, 14),
    ('crepes-banane', 'Crêpes · Banane-chocolat', 'desserts', 2000, 15),
    ('croissants', 'Croissants', 'desserts', 600, 6),
    ('croissants-beurre', 'Croissants · Pur beurre', 'desserts', 600, 6),
    ('croissants-chocolat', 'Croissants · Chocolat', 'desserts', 800, 7),
    ('croissants-amande', 'Croissants · Amande', 'desserts', 1000, 8),
    ('croissants-pistache', 'Croissants · Pistache', 'desserts', 1200, 10),
    ('croissants-framboise', 'Croissants · Framboise', 'desserts', 1000, 8),
    ('cookies', 'Cookies géants', 'desserts', 800, 7),
    ('cookies-pepites', 'Cookies géants · Pépites chocolat', 'desserts', 800, 7),
    ('cookies-double', 'Cookies géants · Double chocolat', 'desserts', 900, 8),
    ('cookies-redvelvet', 'Cookies géants · Red velvet', 'desserts', 1000, 8),
    ('cookies-caramel', 'Cookies géants · Caramel beurre salé', 'desserts', 1000, 8),
    ('brownie', 'Brownie', 'desserts', 1000, 8),
    ('cheesecake', 'Cheesecake', 'desserts', 2000, 15),
    ('banana-split', 'Banana split', 'desserts', 2000, 15),
    ('tarte-pommes', 'Tarte aux pommes', 'desserts', 1500, 12),
    ('smores', 'S’mores', 'desserts', 1500, 12),
    ('pastel-nata', 'Pastel de nata', 'desserts', 800, 7),
    ('biere-locale', 'Bière locale', 'alcool', 1000, 0),
    ('biere-locale-flag', 'Bière locale · Flag', 'alcool', 1000, 0),
    ('biere-locale-castel', 'Bière locale · Castel', 'alcool', 1000, 0),
    ('biere-locale-beaufort', 'Bière locale · Beaufort', 'alcool', 1000, 0),
    ('biere-locale-33', 'Bière locale · 33 Export', 'alcool', 1000, 0),
    ('biere-blonde', 'Bière blonde', 'alcool', 700, 0),
    ('bangui', 'Bangui', 'alcool', 500, 0),
    ('tchapalo', 'Tchapalo', 'alcool', 500, 0),
    ('vin-rouge', 'Vin au verre', 'alcool', 1500, 0),
    ('vin-verre-rouge', 'Vin au verre · Rouge', 'alcool', 1500, 0),
    ('vin-verre-blanc', 'Vin au verre · Blanc', 'alcool', 1500, 0),
    ('vin-verre-rose', 'Vin au verre · Rosé', 'alcool', 1500, 0),
    ('cocktails', 'Cocktails', 'alcool', 2500, 0),
    ('cocktail-mojito', 'Cocktails · Mojito', 'alcool', 3000, 0),
    ('cocktail-pina', 'Cocktails · Piña colada', 'alcool', 3500, 0),
    ('cocktail-caipi', 'Cocktails · Caïpirinha', 'alcool', 3000, 0),
    ('cocktail-margarita', 'Cocktails · Margarita', 'alcool', 3500, 0),
    ('cocktail-cuba', 'Cocktails · Cuba libre', 'alcool', 2500, 0),
    ('cocktail-sotb', 'Cocktails · Sex on the beach', 'alcool', 3500, 0),
    ('cocktail-bissap', 'Cocktails · Bissap royal', 'alcool', 3000, 0)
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
