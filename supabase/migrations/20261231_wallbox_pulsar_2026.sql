-- Wallbox, génération 2026 : Pulsar Max à prise (fiche existante mise à jour), Pulsar Max à câble et Pulsar Pro (nouvelles fiches).
-- Sources : fiches techniques Wallbox Pulsar Max 2026 et Pulsar Pro 2026, fiches Rexel et Sonepar France des trois références.
-- ISO 15118-20 : Rexel France pour les deux Pulsar Max, blog Wallbox (AFIR 2027) pour les Pulsar Max et Pulsar Pro.
-- Garantie : 5 ans pour la Pulsar Max (communiqué Wallbox du 9 octobre 2026), 3 ans pour la Pulsar Pro (aide Wallbox).
-- À appliquer APRÈS la mise en ligne du code, qui contient les nouvelles images.
begin;

-- Prix TTC et stock à fournir par Manu : tant qu'une valeur est vide, rien n'est appliqué.
create temp table saisie (id text primary key, ttc numeric, stock int) on commit drop;
insert into saisie values
  ('cmtbrpa4i000uwtu3nh4buswm', null, null), -- Pulsar Max à prise
  ('wallbox-pulsar-max-cable', null, null),  -- Pulsar Max à câble
  ('wallbox-pulsar-pro', null, null);        -- Pulsar Pro
do $$ begin
  if exists (select 1 from saisie where ttc is null or stock is null) then
    raise exception 'Prix ou stock manquant : compléter la table saisie';
  end if;
end $$;

insert into products (id, reference, sku, slug, name, "brandId", "categoryId", "productType", description, "priceHT", "priceTTC", "vatRate",
  "leadTimeDays", "isFeatured", "isBestSeller", "isActive", "isAdvenirEligible", "createdAt", "updatedAt")
select v.id, v.ref, v.ref, v.slug, v.name, p."brandId", c.id, 'CHARGER', '', 0, 0, 20, p."leadTimeDays", false, false, true, false, p."createdAt", now()
from products p
cross join (values
  ('wallbox-pulsar-max-cable', 'PLP5-A-2-2-U-002', 'wallbox-pulsar-max-7-4kw-cable-t2s-5m', 'Borne Wallbox Pulsar Max 7,4 kW Monophasé - Câble T2S 5 m', 'bornes-residentielles'),
  ('wallbox-pulsar-pro', 'PPR3-W-2-4-Y-002', 'wallbox-pulsar-pro-22kw-prise-t2s', 'Borne Wallbox Pulsar Pro 7,4 à 22 kW - Prise T2S', 'bornes-professionnelles')
) v(id, ref, slug, name, cat)
join categories c on c.slug = v.cat
where p.id = 'cmtbrpa4i000uwtu3nh4buswm'
on conflict (id) do nothing;

update products set name = 'Borne Wallbox Pulsar Max 7,4 à 22 kW - Prise T2S', reference = 'PLP5-W-2-4-U-002', sku = 'PLP5-W-2-4-U-002'
where id = 'cmtbrpa4i000uwtu3nh4buswm';

update products p set
  "priceTTC" = s.ttc, "priceHT" = round(s.ttc / 1.2, 2), "compareAtPrice" = null, stock = s.stock, "inStock" = s.stock > 0, "updatedAt" = now(),
  "powerKw" = case when p.id = 'wallbox-pulsar-max-cable' then 7.4 else 22 end,
  "phaseType" = case when p.id = 'wallbox-pulsar-max-cable' then 'MONO' else 'MONO_TRI' end,
  "connectorType" = case when p.id = 'wallbox-pulsar-max-cable' then 'ATTACHED_CABLE' else 'T2S' end,
  "cableLengthMeters" = case when p.id = 'wallbox-pulsar-max-cable' then 5 end,
  "ipRating" = 'IP55', "ikRating" = case when p.id = 'wallbox-pulsar-pro' then 'IK10' else 'IK09' end,
  "ocppVersion" = case when p.id = 'wallbox-pulsar-pro' then null else '1.6J' end,
  "hasDynamicLoad" = true, "hasSolarMode" = true, "hasWifi" = true, "hasRfid" = true, "has4G" = p.id = 'wallbox-pulsar-pro',
  "shortDescription" = t.short, description = t.long
from saisie s, (values
  ('cmtbrpa4i000uwtu3nh4buswm',
   'La nouvelle Pulsar Max à prise T2S, en monophasé ou en triphasé : badge, Ethernet et application Wallbox.',
   'La Wallbox Pulsar Max à prise s''adapte à votre installation : jusqu''à 7,4 kW en monophasé ou 22 kW en triphasé. Une voiture limitée à 11 kW ne chargera pas plus vite que sa propre limite.'
   || E'\n\n' || 'Sa prise Type 2S à obturateurs reçoit votre propre câble de recharge, à prévoir séparément. Son boîtier noir de 31 cm de haut se pose dedans comme dehors.'
   || E'\n\n' || 'Cette version 2026 ajoute un lecteur de badge et une prise réseau Ethernet, en plus du Wi-Fi et du Bluetooth. Dans l''application Wallbox, vous réglez la borne et suivez la recharge. Une carte RFID est fournie.'
   || E'\n\n' || 'Avec un compteur d''énergie Wallbox, non inclus, elle ajuste sa puissance à la consommation de la maison et peut charger avec le surplus de vos panneaux solaires.'),
  ('wallbox-pulsar-max-cable',
   'La nouvelle Pulsar Max pour la maison en monophasé, avec câble T2S de 5 m intégré : badge, Ethernet et application Wallbox.',
   'La Wallbox Pulsar Max à câble est faite pour les logements alimentés en monophasé, jusqu''à 7,4 kW. Son boîtier noir ne mesure que 20 cm de côté et se pose dedans comme dehors.'
   || E'\n\n' || 'Son câble Type 2S à obturateurs, long de 5 mètres, est fixé à la borne : vous le branchez directement à la voiture, sans sortir de câble du coffre.'
   || E'\n\n' || 'Cette version 2026 ajoute un lecteur de badge et une prise réseau Ethernet, en plus du Wi-Fi et du Bluetooth. Dans l''application Wallbox, vous réglez la borne et suivez la recharge.'
   || E'\n\n' || 'Avec un compteur d''énergie Wallbox, non inclus, elle ajuste sa puissance à la consommation de la maison et peut charger avec le surplus de vos panneaux solaires.'),
  ('wallbox-pulsar-pro',
   'La borne pour la voiture de fonction, l''entreprise ou la copropriété : compteur MID, badge et 4G intégrés.',
   'La Wallbox Pulsar Pro est faite pour la voiture de fonction, les parkings d''entreprise et la copropriété. Elle charge jusqu''à 7,4 kW en monophasé ou 22 kW en triphasé. Une voiture limitée à 11 kW ne chargera pas plus vite que sa propre limite.'
   || E'\n\n' || 'Son compteur MID intégré mesure l''énergie de chaque recharge. L''application Wallbox crée des relevés PDF ou CSV et peut les envoyer à l''employeur, pour le remboursement.'
   || E'\n\n' || 'L''accès se fait par badge RFID ou avec l''application. La borne se connecte en 4G, en Wi-Fi ou en Ethernet, et se relie à une plateforme de supervision en OCPP.'
   || E'\n\n' || 'Sa prise Type 2S à obturateurs reçoit le câble de chaque conducteur. Avec un compteur d''énergie Wallbox, non inclus, elle ajuste aussi sa puissance à la consommation du bâtiment.')
) t(id, short, long)
where s.id = p.id and t.id = p.id;

delete from product_images where "productId" in (select id from saisie);
insert into product_images (id, "productId", url, alt, "isPrimary", "order", kind)
select gen_random_uuid()::text, i.pid, '/images/products/hd/' || i.file, i.alt, i.ord = 0, i.ord, case when i.ord = 0 then 'main' else 'detail' end
from (values
  ('cmtbrpa4i000uwtu3nh4buswm', 'wallbox-pulsar-max-2026-prise-face.webp', 'Borne Wallbox Pulsar Max à prise : vue de face', 0),
  ('cmtbrpa4i000uwtu3nh4buswm', 'wallbox-pulsar-max-2026-prise-cable-branche.webp', 'Borne Wallbox Pulsar Max à prise : câble branché', 1),
  ('wallbox-pulsar-max-cable', 'wallbox-pulsar-max-2026-cable.webp', 'Borne Wallbox Pulsar Max avec son câble rangé sur le support', 0),
  ('wallbox-pulsar-max-cable', 'wallbox-pulsar-max-2026-cable-face.webp', 'Boîtier de la borne Wallbox Pulsar Max à câble : vue de face', 1),
  ('wallbox-pulsar-max-cable', 'wallbox-pulsar-max-2026-cable-profil.webp', 'Boîtier de la borne Wallbox Pulsar Max à câble : vue de profil', 2),
  ('wallbox-pulsar-pro', 'wallbox-pulsar-pro-2026-face.webp', 'Borne Wallbox Pulsar Pro : vue de face, avec la fenêtre du compteur', 0),
  ('wallbox-pulsar-pro', 'wallbox-pulsar-pro-2026-profil.webp', 'Borne Wallbox Pulsar Pro : vue de profil', 1)
) i(pid, file, alt, ord);

delete from product_specifications where "productId" in (select id from saisie);
insert into product_specifications (id, "productId", "group", name, value, "order")
select gen_random_uuid()::text, s.id, x.grp, x.name, x.value, x.ord
from (select id, id = 'wallbox-pulsar-max-cable' as cable, id = 'wallbox-pulsar-pro' as pro from saisie) s
cross join lateral (values
  ('Norme', 'Conforme à la norme 2027 (ISO 15118-20)', 'Oui', 0),
  ('Électrique', 'Puissance de charge', case when s.cable then 'Jusqu''à 7,4 kW en monophasé (32 A)' else 'Jusqu''à 7,4 kW en monophasé ou 22 kW en triphasé (32 A)' end, 1),
  ('Électrique', 'Intensité réglable', 'De 6 à 32 A', 2),
  ('Connecteur', 'Sortie', case when s.cable then 'Câble Type 2 avec obturateurs (T2S) de 5 m, fixé à la borne' else 'Prise Type 2 avec obturateurs (T2S), câble non fourni' end, 3),
  ('Accès', 'Contrôle d''accès', 'Badge RFID ou application Wallbox', 4),
  ('Comptage', 'Compteur d''énergie', case when s.pro then 'Compteur MID intégré' end, 5),
  ('Délestage', 'Charge dynamique et solaire', 'Avec un compteur d''énergie Wallbox, non inclus', 6),
  ('Équipement', 'Module Linky (TIC)', 'Non intégré', 7),
  ('Connectivité', 'Connexions', case when s.pro then '4G, Wi-Fi, Ethernet et Bluetooth' else 'Wi-Fi, Ethernet et Bluetooth' end, 8),
  ('Logiciel', 'Protocole', case when s.pro then 'OCPP' else 'OCPP 1.6' end, 9),
  ('Sécurité', 'Détection des fuites de courant continu', 'Intégrée (6 mA)', 10),
  ('Boîtier', 'Protection du boîtier', case when s.pro then 'IP55 et IK10' else 'IP55 et IK09' end, 11),
  ('Boîtier', 'Dimensions (H × L × P)', case when s.cable then '201 × 198 × 99 mm, sans le câble' else '313 × 204 × 143 mm' end, 12),
  ('Boîtier', 'Température d''utilisation', 'De −30 à +50 °C', 13),
  ('Équipement', 'Protections du tableau électrique', 'Non incluses, à prévoir séparément', 14),
  ('Garantie', 'Garantie du fabricant', case when s.pro then '3 ans' else '5 ans' end, 15)
) x(grp, name, value, ord)
where x.value is not null;

commit;
