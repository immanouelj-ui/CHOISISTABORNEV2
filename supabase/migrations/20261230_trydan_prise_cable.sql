-- V2C Trydan en 4 versions : prise T2S ou câble T2S de 5 m, en monophasé 7,4 kW ou triphasé 22 kW.
-- Prix donnés par Manu le 30 décembre 2026 : 990 € TTC en monophasé, 1 090 € TTC en triphasé, prise ou câble.
-- Caractéristiques : fiche technique V2C Trydan (07/2026) et boutique V2C, v2charge.com/store/fr/produit/trydan-iso/.
-- Version ISO 15118-20 choisie par Manu le 30 décembre 2026 (références V2C en ISO-FR).
-- À COMPLÉTER AVANT APPLICATION : le stock des trois nouvelles versions, à 0 ici. Celui de la version existante n'est pas touché.
-- À appliquer APRÈS la mise en ligne du code, qui contient les nouvelles images.
begin;

update products set
  name = 'Borne V2C Trydan 7,4 kW Monophasé - Câble T2S 5 m',
  reference = 'TRY32-1-OL5-ISO-FR', sku = 'TRY32-1-OL5-ISO-FR', "priceTTC" = 990, "priceHT" = 825, "connectorType" = 'ATTACHED_CABLE', "cableLengthMeters" = 5, "updatedAt" = now()
where id = 'cmtbrpa9l0011wtu3gqdimgo4';

insert into products (id, reference, sku, slug, name, "brandId", "categoryId", "productType", "shortDescription", description,
  "priceHT", "priceTTC", "vatRate", stock, "inStock", "leadTimeDays", "powerKw", "phaseType", "connectorType", "cableLengthMeters", "ipRating", "ikRating", "ocppVersion",
  "hasDynamicLoad", "hasSolarMode", "hasWifi", "hasRfid", "has4G", "isFeatured", "isBestSeller", "isActive", "isAdvenirEligible", "createdAt", "updatedAt")
select v.id, v.ref, v.ref, v.slug, v.name, p."brandId", p."categoryId", 'CHARGER', '', '',
  v.ht, v.ttc, 20, 0, true, p."leadTimeDays", v.kw, v.phase, v.connector, v.cable, 'IP54', 'IK10', '1.6J',
  true, true, true, false, false, false, false, true, false, p."createdAt", now()
from products p,
 (values
  ('v2c-trydan-74-prise', 'TRY32-1-SO-ISO-FR', 'v2c-trydan-7-4kw-monophase-prise-t2s', 'Borne V2C Trydan 7,4 kW Monophasé - Prise T2S', 825, 990, 7.4, 'MONO', 'T2S', null::float),
  ('v2c-trydan-22-prise', 'TRY32-3-SO-ISO-FR', 'v2c-trydan-22kw-triphase-prise-t2s', 'Borne V2C Trydan 22 kW Triphasé - Prise T2S', 908.33, 1090, 22, 'TRI', 'T2S', null),
  ('v2c-trydan-22-cable', 'TRY32-3-OL5-ISO-FR', 'v2c-trydan-22kw-triphase-cable-5m', 'Borne V2C Trydan 22 kW Triphasé - Câble T2S 5 m', 908.33, 1090, 22, 'TRI', 'ATTACHED_CABLE', 5)
 ) v(id, ref, slug, name, ht, ttc, kw, phase, connector, cable)
where p.id = 'cmtbrpa9l0011wtu3gqdimgo4'
on conflict (id) do nothing;

create temp table trydan on commit drop as
select id, "powerKw" = 22 as tri, "connectorType" = 'T2S' as prise from products
where id in ('cmtbrpa9l0011wtu3gqdimgo4', 'v2c-trydan-74-prise', 'v2c-trydan-22-prise', 'v2c-trydan-22-cable');

update products p set
  "shortDescription" = 'La borne pour la maison en ' || case when t.tri then 'triphasé' else 'monophasé' end || ', avec ' ||
    case when t.prise then 'prise T2S' else 'câble de 5 m intégré' end || ' : elle peut charger la voiture avec le surplus de vos panneaux solaires.',
  description =
    case when t.tri then 'La V2C Trydan 22 kW est faite pour les logements alimentés en triphasé. Une voiture limitée à 11 kW ne chargera pas plus vite que sa propre limite.'
         else 'La V2C Trydan 7,4 kW est faite pour les logements alimentés en monophasé.' end
    || ' Elle se pose dedans comme dehors : son boîtier est classé IP54 et IK10.' || E'\n\n' ||
    case when t.prise then 'Sa prise Type 2S à obturateurs reçoit votre propre câble de recharge, à prévoir séparément. Quand la voiture est partie, rien ne pend au mur.'
         else 'Son câble Type 2S à obturateurs, long de 5 mètres, est fixé à la borne : vous le branchez directement à la voiture, sans sortir de câble du coffre.' end
    || E'\n\n' || 'Si vous avez des panneaux solaires, elle communique sans fil avec les onduleurs de plusieurs marques et charge la voiture avec le surplus. Vérifiez avec nous la compatibilité du vôtre avant d''acheter.'
    || E'\n\n' || 'Dans l''application V2C Cloud, vous programmez la recharge aux heures les moins chères et vous suivez la charge en direct, en Wi-Fi ou en Bluetooth.'
    || E'\n\n' || 'Cette version suit la norme ISO 15118-20. Elle est prévue pour le Plug & Charge, où la borne reconnaît la voiture au branchement, et pour la recharge bidirectionnelle. Ces fonctions demandent une voiture compatible. La recharge bidirectionnelle demande aussi l''accord du fournisseur d''énergie et du gestionnaire du réseau.'
from trydan t where t.id = p.id;

delete from product_images where "productId" in (select id from trydan);
insert into product_images (id, "productId", url, alt, "isPrimary", "order", kind)
select gen_random_uuid()::text, t.id, '/images/products/hd/' || i.file, 'Borne V2C Trydan ' || case when t.tri then '22' else '7,4' end || ' kW : ' || i.alt, i.ord = 0, i.ord, i.kind
from trydan t join (values
  (true, 'v2c-trydan-prise.webp', 'la prise T2S sur le côté, avec ses obturateurs', 0, 'main'),
  (true, 'v2c-trydan-prise-detail.webp', 'prise T2S et obturateurs de près', 1, 'detail'),
  (false, 'v2c-trydan-face.webp', 'vue de face avec son câble', 0, 'main'),
  (false, 'v2c-trydan-pluie.webp', 'sous la pluie, avec son câble intégré', 1, 'detail'),
  (false, 'v2c-trydan-maison.webp', 'sur la façade d''une maison', 2, 'installation')) i(prise, file, alt, ord, kind) on i.prise = t.prise;

delete from product_specifications where "productId" in (select id from trydan);
insert into product_specifications (id, "productId", "group", name, value, "order")
select gen_random_uuid()::text, t.id, s.grp, s.name, s.value, s.ord
from trydan t cross join lateral (values
  ('Norme', 'Conforme à la norme 2027 (ISO 15118-20)', 'Oui', 0),
  ('Électrique', 'Puissance de charge', case when t.tri then 'Jusqu''à 22 kW en triphasé (32 A)' else 'Jusqu''à 7,4 kW en monophasé (32 A)' end, 1),
  ('Connecteur', 'Sortie', case when t.prise then 'Prise Type 2 avec obturateurs (T2S), câble non fourni' else 'Câble Type 2 avec obturateurs (T2S) de 5 m, fixé à la borne' end, 2),
  ('Solaire', 'Onduleurs compatibles sans fil', 'SMA, Fronius, Huawei, Kostal, SolarEdge, Sungrow, SolaX, Victron, GoodWe, Solis, Ingeteam', 3),
  ('Délestage', 'Adaptation à la consommation du logement', 'Oui, avec un compteur ou un module compatible, non inclus', 4),
  ('Équipement', 'Module Linky (TIC)', 'En option : accessoire LinkyLoRa V2C, non inclus', 5),
  ('Connectivité', 'Connexions', 'Wi-Fi et Bluetooth', 6),
  ('Logiciel', 'Protocoles', 'OCPP 1.6 JSON, API REST, Home Assistant, Alexa, Google Home', 7),
  ('Sécurité', 'Détection des fuites de courant continu', 'Intégrée (6 mA)', 8),
  ('Boîtier', 'Protection du boîtier', 'IP54 et IK10', 9),
  ('Boîtier', 'Dimensions', '240 × 334 × 153 mm', 10),
  ('Boîtier', 'Température d''utilisation', 'De −25 à +50 °C', 11),
  ('Équipement', 'Protections du tableau électrique', 'Non incluses, à prévoir séparément', 12),
  ('Garantie', 'Garantie du fabricant', '3 ans', 13)) s(grp, name, value, ord);

commit;
