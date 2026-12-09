-- Boutique d'accessoires : puissance facultative, type de produit, nouvelles catégories.
-- À appliquer UNE fois sur le projet Supabase gidcbpqeqwgmuihpfmus.
-- Idempotent : peut être rejoué sans effet de bord.

begin;

-- 1) Un accessoire n'a pas de puissance en kW.
alter table public.products alter column "powerKw" drop not null;

-- 2) Type de produit : CHARGER (borne) ou ACCESSORY (accessoire / gadget).
alter table public.products add column if not exists "productType" text not null default 'CHARGER';

-- Les catégories vides existantes contiennent des accessoires, pas des bornes.
-- (Les 7 produits actuels restent CHARGER grâce à la valeur par défaut.)

-- 3) Nouvelles catégories d'accessoires. Les slugs correspondent à lib/catalog-content.ts.
insert into public.categories (id, name, slug, description, "displayOrder", "createdAt", "updatedAt")
values
  ('cat_enrouleurs', 'Enrouleurs de câble', 'enrouleurs-cable-recharge', 'Enrouleurs et supports pour ranger le câble de recharge Type 2.', 6, now(), now()),
  ('cat_preaux',     'Préaux et abris pour borne', 'preaux-abris-borne', 'Préaux, auvents et abris pour protéger une borne installée à l''extérieur.', 7, now(), now()),
  ('cat_gadgets',    'Gadgets et confort de recharge', 'gadgets-recharge', 'Housses, supports de pistolet, éclairage et sacs de transport.', 8, now(), now())
on conflict (slug) do nothing;

commit;
