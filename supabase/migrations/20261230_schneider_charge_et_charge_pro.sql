-- Schneider Charge : fiche corrigée, la borne se règle en monophasé ou en triphasé (elle était annoncée en 7,4 kW seulement).
-- Schneider Charge Pro : nouvelle fiche.
-- Prix et stock donnés par Manu le 30 décembre 2026 : Charge Pro à 1 190 € TTC, 3 en stock ; Schneider Charge, 10 en stock, prix inchangé (699 €).
-- Références : EVH5A22N400F8 (capture de Manu) et EVB4S22N40MG8 (à confirmer sur les cartons).
-- Caractéristiques : fiches se.com/fr de ces deux références. ISO 15118-20 : se.com/ch pour EVB4S22N40MG8, 123elec pour EVH5A22N400F8.
-- À appliquer APRÈS la mise en ligne du code, qui contient les nouvelles images.
begin;

update products set
  name = 'Borne Schneider Charge 7,4 à 22 kW - Prise T2S',
  reference = 'EVH5A22N400F8', sku = 'EVH5A22N400F8',
  "powerKw" = 22, "phaseType" = 'MONO_TRI', stock = 10, "inStock" = true, "updatedAt" = now(),
  "shortDescription" = 'La borne connectée pour la maison, en monophasé ou en triphasé : prise T2S, lecture du compteur Linky et pilotage depuis l''application Wiser Home.',
  description = 'La Schneider Charge s''adapte à votre installation : l''électricien la règle à la pose, en monophasé jusqu''à 7,4 kW ou en triphasé à 11 ou 22 kW. Une voiture limitée à 11 kW ne chargera pas plus vite que sa propre limite.'
    || E'\n\n' || 'Reliée à la sortie d''information (TIC) du compteur Linky, elle ajuste la puissance de charge à la consommation du logement, pour éviter de faire disjoncter, et suit les heures creuses.'
    || E'\n\n' || 'Dans l''application Wiser Home, vous lancez et suivez la recharge à distance. La borne se connecte en Wi-Fi ou par câble Ethernet.'
    || E'\n\n' || 'Sa prise Type 2S à obturateurs reçoit votre propre câble. Compacte, avec 35 cm de haut, elle se pose dedans comme dehors : son boîtier est classé IP55 et IK10.'
where id = 'cmtbrpac70018wtu3yh8k051x';

insert into products (id, reference, sku, slug, name, "brandId", "categoryId", "productType", "shortDescription", description,
  "priceHT", "priceTTC", "vatRate", stock, "inStock", "leadTimeDays", "powerKw", "phaseType", "connectorType", "ipRating", "ikRating", "ocppVersion",
  "hasDynamicLoad", "hasSolarMode", "hasWifi", "hasRfid", "has4G", "isFeatured", "isBestSeller", "isActive", "isAdvenirEligible", "createdAt", "updatedAt")
select 'schneider-charge-pro', 'EVB4S22N40MG8', 'EVB4S22N40MG8', 'schneider-charge-pro-22kw-prise-t2s', 'Borne Schneider Charge Pro 7,4 à 22 kW - Prise T2S',
  p."brandId", c.id, 'CHARGER',
  'La borne pour l''entreprise, la copropriété ou la voiture de fonction : accès par badge, compteur MID et 4G intégrés.',
  'La Schneider Charge Pro est faite pour les immeubles, les parkings et la recharge d''une voiture de fonction à domicile. L''électricien la règle à la pose, en monophasé jusqu''à 7,4 kW ou en triphasé à 11 ou 22 kW. Une voiture limitée à 11 kW ne chargera pas plus vite que sa propre limite.'
    || E'\n\n' || 'Vous laissez l''accès libre ou vous le réservez à des badges RFID. Le compteur MID intégré mesure l''énergie de chaque recharge, ce qui aide à la facturer ou à se la faire rembourser.'
    || E'\n\n' || 'La borne se connecte en 4G, en Wi-Fi ou en Ethernet, et se relie à une plateforme de supervision en OCPP 1.6 JSON. Reliée au compteur Linky (TIC), elle ajuste sa puissance à la consommation du bâtiment et suit les heures creuses.'
    || E'\n\n' || 'Sa prise Type 2S à obturateurs reçoit le câble de chaque conducteur. Son boîtier noir, classé IP55 et IK10, se fixe au mur ou sur un pied vendu séparément, dedans comme dehors.',
  991.67, 1190, 20, 3, true, p."leadTimeDays", 22, 'MONO_TRI', 'T2S', 'IP55', 'IK10', '1.6J',
  true, false, true, true, true, false, false, true, false, p."createdAt", now()
from products p, categories c
where p.id = 'cmtbrpac70018wtu3yh8k051x' and c.slug = 'bornes-professionnelles'
on conflict (id) do nothing;

update product_images set alt = replace(alt, 'Borne Schneider Charge 7,4 kW', 'Borne Schneider Charge') where "productId" = 'cmtbrpac70018wtu3yh8k051x';

delete from product_images where "productId" = 'schneider-charge-pro';
insert into product_images (id, "productId", url, alt, "isPrimary", "order", kind) values
  (gen_random_uuid()::text, 'schneider-charge-pro', '/images/products/hd/schneider-charge-pro-face.webp', 'Borne Schneider Charge Pro noire : vue de face', true, 0, 'main'),
  (gen_random_uuid()::text, 'schneider-charge-pro', '/images/products/hd/schneider-charge-pro-prise.webp', 'Borne Schneider Charge Pro : prise Type 2S sous son clapet et fenêtre du compteur', false, 1, 'detail');

delete from product_specifications where "productId" in ('cmtbrpac70018wtu3yh8k051x', 'schneider-charge-pro');
insert into product_specifications (id, "productId", "group", name, value, "order")
select gen_random_uuid()::text, s.pid, s.grp, s.name, s.value, s.ord
from (values
  ('cmtbrpac70018wtu3yh8k051x', 'Norme', 'Conforme à la norme 2027 (ISO 15118-20)', 'Oui', 0),
  ('cmtbrpac70018wtu3yh8k051x', 'Électrique', 'Puissance de charge', '7,4 kW en monophasé (32 A), 11 kW (16 A) ou 22 kW (32 A) en triphasé', 1),
  ('cmtbrpac70018wtu3yh8k051x', 'Connecteur', 'Sortie', 'Prise Type 2 avec obturateurs (T2S), câble non fourni', 2),
  ('cmtbrpac70018wtu3yh8k051x', 'Délestage', 'Adaptation à la consommation du logement', 'Oui, par la sortie TIC du compteur Linky', 3),
  ('cmtbrpac70018wtu3yh8k051x', 'Équipement', 'Module Linky (TIC)', 'Intégré', 4),
  ('cmtbrpac70018wtu3yh8k051x', 'Connectivité', 'Connexions', 'Wi-Fi et Ethernet, application Wiser Home', 5),
  ('cmtbrpac70018wtu3yh8k051x', 'Logiciel', 'Protocole', 'OCPP 1.6', 6),
  ('cmtbrpac70018wtu3yh8k051x', 'Sécurité', 'Détection des fuites de courant continu', 'Intégrée (6 mA)', 7),
  ('cmtbrpac70018wtu3yh8k051x', 'Boîtier', 'Protection du boîtier', 'IP55 et IK10', 8),
  ('cmtbrpac70018wtu3yh8k051x', 'Boîtier', 'Dimensions (H × L × P)', '352 × 244 × 117 mm', 9),
  ('cmtbrpac70018wtu3yh8k051x', 'Boîtier', 'Température d''utilisation', 'De −30 à +45 °C', 10),
  ('cmtbrpac70018wtu3yh8k051x', 'Équipement', 'Protections du tableau électrique', 'Non incluses, à prévoir séparément', 11),
  ('cmtbrpac70018wtu3yh8k051x', 'Garantie', 'Garantie du fabricant', '24 mois', 12),
  ('schneider-charge-pro', 'Norme', 'Conforme à la norme 2027 (ISO 15118-20)', 'Oui', 0),
  ('schneider-charge-pro', 'Électrique', 'Puissance de charge', '7,4 kW en monophasé (32 A), 11 kW (16 A) ou 22 kW (32 A) en triphasé', 1),
  ('schneider-charge-pro', 'Connecteur', 'Sortie', 'Prise Type 2 avec obturateurs (T2S), câble non fourni', 2),
  ('schneider-charge-pro', 'Accès', 'Contrôle d''accès', 'Libre, ou réservé à des badges RFID MIFARE', 3),
  ('schneider-charge-pro', 'Comptage', 'Compteur d''énergie', 'Compteur MID intégré', 4),
  ('schneider-charge-pro', 'Délestage', 'Adaptation à la consommation du bâtiment', 'Oui, par la sortie TIC du compteur Linky', 5),
  ('schneider-charge-pro', 'Équipement', 'Module Linky (TIC)', 'Intégré', 6),
  ('schneider-charge-pro', 'Connectivité', 'Connexions', '4G, Wi-Fi et Ethernet', 7),
  ('schneider-charge-pro', 'Logiciel', 'Protocoles', 'OCPP 1.6 JSON, Modbus', 8),
  ('schneider-charge-pro', 'Sécurité', 'Détection des fuites de courant continu', 'Intégrée (6 mA)', 9),
  ('schneider-charge-pro', 'Boîtier', 'Protection du boîtier', 'IP55 et IK10', 10),
  ('schneider-charge-pro', 'Boîtier', 'Dimensions (H × L × P)', '418 × 292 × 136 mm', 11),
  ('schneider-charge-pro', 'Boîtier', 'Température d''utilisation', 'De −30 à +50 °C', 12),
  ('schneider-charge-pro', 'Boîtier', 'Pose', 'Au mur, ou sur un pied vendu séparément', 13),
  ('schneider-charge-pro', 'Équipement', 'Protections du tableau électrique', 'Non incluses, à prévoir séparément', 14),
  ('schneider-charge-pro', 'Garantie', 'Garantie du fabricant', '24 mois', 15)
) s(pid, grp, name, value, ord);

commit;
