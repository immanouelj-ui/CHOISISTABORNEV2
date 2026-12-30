-- Hager Witty One 7,4 kW en 2 versions : sans carte TIC (nouvelle fiche) ou avec carte TIC filaire pour Linky (fiche existante).
-- Prix et stock donnés par Manu le 30 décembre 2026 : 660 € TTC sans, 770 € TTC avec, 2 en stock de chaque.
-- Sources Hager : fiche technique OAV249, fiches XVR107S et XVA200, manuel 6LE009775C (carte TIC en option sur XVR107Sxx).
-- ISO 15118-20 : non. Chez Hager, seules les Witty One XVC107STP et XVC122S le sont d'origine ; les XVR107Sxx de 2026
-- demandent la carte XVA255, non vendue ici (Sonepar, « Nouvelle norme ISO 15118-20 »).
-- La version avec carte garde une référence interne : le carton peut être XVR107S + XVA200 ou XVR107STI, à confirmer.
-- À appliquer APRÈS la mise en ligne du code, qui contient la photo de la carte et le choix de version.
begin;

insert into products (id, reference, sku, slug, name, "brandId", "categoryId", "productType", description, "priceHT", "priceTTC", "vatRate",
  "leadTimeDays", "powerKw", "phaseType", "connectorType", "ipRating", "ikRating", "ocppVersion",
  "hasDynamicLoad", "hasSolarMode", "hasWifi", "hasRfid", "has4G", "isFeatured", "isBestSeller", "isActive", "isAdvenirEligible", "createdAt", "updatedAt")
select 'hager-witty-one-sans-tic', 'XVR107S', 'XVR107S', 'hager-witty-one-7-4kw-t2s-sans-carte-tic', '', "brandId", "categoryId", 'CHARGER', '', 0, 0, 20,
  "leadTimeDays", "powerKw", "phaseType", "connectorType", "ipRating", "ikRating", "ocppVersion",
  false, false, false, true, false, false, false, true, false, "createdAt", now()
from products where id = 'cmtbrpaic001ewtu36jzvvvl6'
on conflict (id) do nothing;

create temp table witty on commit drop as
select * from (values ('hager-witty-one-sans-tic', false, 660), ('cmtbrpaic001ewtu36jzvvvl6', true, 770)) v(id, tic, ttc);

update products p set
  name = 'Borne Hager Witty One 7,4 kW Monophasé - Prise T2S, ' || case when w.tic then 'avec' else 'sans' end || ' carte Linky',
  "priceTTC" = w.ttc, "priceHT" = round(w.ttc / 1.2, 2), "compareAtPrice" = null, stock = 2, "inStock" = true, "updatedAt" = now(),
  "shortDescription" = 'Borne noire robuste pour la maison : 7,4 kW, prise Type 2S et badge RFID, ' ||
    case when w.tic then 'avec la carte TIC filaire pour le compteur Linky.' else 'sans carte pour le compteur Linky.' end,
  description = 'La Hager Witty One est une borne de 7,4 kW pour les logements alimentés en monophasé. Son boîtier noir, classé IP55 et IK10, se pose dedans comme dehors.'
    || E'\n\n' || 'Sa prise Type 2S à obturateurs reçoit votre propre câble de recharge, à prévoir séparément. L''accès est libre ou réservé à un badge RFID ; un badge est fourni. Les réglages se font en Bluetooth, à proximité de la borne, avec l''application Hager Charge.'
    || E'\n\n' || case when w.tic
      then 'Cette version comprend la carte TIC filaire. Reliée par un câble au compteur Linky, la borne adapte la charge à la consommation du logement et suit les heures creuses.'
      else 'Cette version est vendue sans carte TIC : elle ne lit pas le compteur Linky et n''adapte pas la charge à la consommation du logement. Si vous voulez cette fonction, choisissez la version avec carte.' end
from witty w where w.id = p.id;

delete from product_images where "productId" in (select id from witty);
insert into product_images (id, "productId", url, alt, "isPrimary", "order", kind)
select gen_random_uuid()::text, w.id, '/images/products/hd/' || i.file, i.alt, i.ord = 0, i.ord, i.kind
from witty w join (values
  ('hager-witty-face.webp', 'Borne Hager Witty One 7,4 kW : vue de trois quarts', 0, 'main', false),
  ('hager-carte-tic.webp', 'Carte TIC filaire Hager pour le compteur Linky, incluse dans cette version', 1, 'detail', true),
  ('hager-witty-detail.webp', 'Borne Hager Witty One 7,4 kW : détail de la façade', 2, 'detail', false)) i(file, alt, ord, kind, tic) on w.tic or not i.tic;

delete from product_specifications where "productId" in (select id from witty);
insert into product_specifications (id, "productId", "group", name, value, "order")
select gen_random_uuid()::text, w.id, s.grp, s.name, s.value, s.ord
from witty w cross join lateral (values
  ('Norme', 'Conforme à la norme 2027 (ISO 15118-20)', 'Non', 0),
  ('Électrique', 'Puissance de charge', 'De 1,4 à 7,4 kW en monophasé (32 A)', 1),
  ('Connecteur', 'Raccordement', 'Prise Type 2 avec obturateurs (T2S), câble non fourni', 2),
  ('Équipement', 'Carte Linky (TIC filaire)', case when w.tic then 'Incluse' else 'Non incluse' end, 3),
  ('Linky', 'Adaptation à la consommation du logement', case when w.tic then 'Oui, par la sortie TIC du compteur Linky' else 'Non, sans la carte TIC' end, 4),
  ('Linky', 'Heures creuses', case when w.tic then 'Oui, par la sortie TIC du compteur Linky' else 'Par un contact heures creuses, à câbler par l''électricien' end, 5),
  ('Accès', 'Contrôle d''accès', 'Accès libre ou badge RFID, 1 badge fourni', 6),
  ('Connectivité', 'Connexions', 'Bluetooth ; Wi-Fi et Ethernet avec une carte en option', 7),
  ('Sécurité', 'Détection des fuites de courant continu', 'Intégrée (6 mA)', 8),
  ('Boîtier', 'Résistance', 'IP55 et IK10, de −25 à +50 °C', 9),
  ('Boîtier', 'Dimensions (H × L × P)', '370 × 250 × 150 mm', 10),
  ('Équipement', 'Protections du tableau électrique', 'Non incluses, à prévoir séparément', 11),
  ('Garantie', 'Garantie du fabricant', '2 ans à compter de la date de fabrication', 12)) s(grp, name, value, ord);

commit;
