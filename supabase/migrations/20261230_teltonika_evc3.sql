-- Teltonika EVC3 à prise T2S : fiches 7,4 et 22 kW mises à jour, 11 kW et tore de délestage ajoutés.
-- Prix, stocks et couleurs : donnés par Manu le 30 décembre 2026.
-- Caractéristiques : wiki.teltonika-energy.com (General specifications EVC3, Electrical specifications EVC3,
-- Functionalities EVC3, Warranty/EVC3, Dynamic Load Balancing). Le stock des 7,4 et 22 kW n'est pas touché.
begin;

update products set
  name = 'Borne Teltonika EVC3 7,4 kW Monophasé - Prise T2S',
  "shortDescription" = 'Borne connectée pour la maison, avec prise T2S, façade au choix en 5 couleurs et connexion Wi-Fi ou 4G.',
  description = 'La Teltonika EVC3 7,4 kW se pose sur un mur, dedans comme dehors. Sa prise Type 2S à obturateurs reçoit votre propre câble de recharge. Son boîtier IP56 et IK10 résiste à la pluie et aux chocs. Vous choisissez la couleur de la façade : gris, noir, bordeaux, blanc ou marron. Depuis l''application, en Bluetooth, en Wi-Fi ou en 4G, vous programmez la charge et la suivez. Avec un tore de délestage, en option, la borne adapte sa puissance à la consommation du logement.',
  "powerKw" = 7.4, "phaseType" = 'MONO', "connectorType" = 'T2S', "ipRating" = 'IP56', "ikRating" = 'IK10', "ocppVersion" = '1.6J',
  "hasWifi" = true, "has4G" = true, "hasRfid" = true, "hasDynamicLoad" = true, "updatedAt" = now()
where id = 'cmtbrp9r3000dwtu3ab078673';

update products set
  name = 'Borne Teltonika EVC3 22 kW Triphasé - Prise T2S',
  "shortDescription" = 'Borne connectée pour l''entreprise, le commerce ou la copropriété, avec prise T2S, 4G, badges NFC et façade au choix en 5 couleurs.',
  description = 'La Teltonika EVC3 22 kW convient aux parkings d''entreprise, aux commerces et aux copropriétés alimentés en triphasé. Sa prise Type 2S à obturateurs reçoit le câble de chaque conducteur. La connexion 4G évite de dépendre du Wi-Fi sur place, et le lecteur NFC réserve l''accès aux badges autorisés. La borne se relie à une plateforme de supervision en OCPP 1.6 JSON. Vous choisissez la couleur de la façade : gris, noir, bordeaux, blanc ou marron. Une voiture limitée à 11 kW ne chargera pas plus vite que sa propre limite.',
  "powerKw" = 22, "phaseType" = 'MONO_TRI', "connectorType" = 'T2S', "ipRating" = 'IP56', "ikRating" = 'IK10', "ocppVersion" = '1.6J',
  "hasWifi" = true, "has4G" = true, "hasRfid" = true, "hasDynamicLoad" = true, "updatedAt" = now()
where id = 'cmtbrpa0u000nwtu3l66vxn4u';

insert into products (id, reference, sku, slug, name, "brandId", "categoryId", "productType", "shortDescription", description,
  "priceHT", "priceTTC", "vatRate", stock, "inStock", "leadTimeDays", "powerKw", "phaseType", "connectorType", "ipRating", "ikRating", "ocppVersion",
  "hasDynamicLoad", "hasSolarMode", "hasWifi", "hasRfid", "has4G", "isFeatured", "isBestSeller", "isActive", "isAdvenirEligible", "createdAt", "updatedAt")
values
 ('teltonika-evc3-11', 'CB-TELTONIKA-EVC3-11-T2S', 'CB-TELTONIKA-EVC3-11-T2S', 'teltonika-evc3-11kw-triphase-prise-t2s',
  'Borne Teltonika EVC3 11 kW Triphasé - Prise T2S', 'cmtbrp9db0001wtu3golcmzvp', 'cmtbrp9lj0007wtu32z95pgnt', 'CHARGER',
  'Borne connectée pour une maison en triphasé, avec prise T2S, façade au choix en 5 couleurs et connexion Wi-Fi ou 4G.',
  'La Teltonika EVC3 11 kW convient aux logements alimentés en triphasé, avec une voiture qui accepte cette puissance. Sa prise Type 2S à obturateurs reçoit votre propre câble de recharge. Son boîtier IP56 et IK10 résiste à la pluie et aux chocs. Vous choisissez la couleur de la façade : gris, noir, bordeaux, blanc ou marron. Depuis l''application, en Bluetooth, en Wi-Fi ou en 4G, vous programmez la charge et la suivez. En monophasé, cette borne est limitée à 3,7 kW : la 7,4 kW est alors un meilleur choix.',
  733.33, 880, 20, 5, true, 7, 11, 'MONO_TRI', 'T2S', 'IP56', 'IK10', '1.6J',
  true, true, true, true, true, false, false, true, false, now(), now()),
 ('acc-teltonika-tore', 'CB-TELTONIKA-TORE', 'CB-TELTONIKA-TORE', 'tore-delestage-teltonika-evc3',
  'Tore de délestage pour borne Teltonika EVC3', 'cmtbrp9db0001wtu3golcmzvp', 'cmtbrp9qj000bwtu3d6dz685r', 'ACCESSORY',
  'Mesure la consommation du logement pour que la borne adapte sa puissance et évite de faire disjoncter.',
  'Le tore se place dans le tableau électrique, autour du câble d''arrivée, et se relie à la borne par un fil. La borne connaît alors la consommation du logement et réduit la charge quand il le faut. Il faut un tore par phase : un seul en monophasé, trois en triphasé. La pose se fait par un électricien, avec la borne.',
  25, 30, 20, 20, true, 7, null, 'MONO', 'T2S', null, null, null,
  false, false, false, false, false, false, false, true, false, now(), now())
on conflict (id) do nothing;

delete from product_images where "productId" in ('cmtbrp9r3000dwtu3ab078673', 'cmtbrpa0u000nwtu3l66vxn4u', 'teltonika-evc3-11');
insert into product_images (id, "productId", url, alt, "isPrimary", "order", kind)
select gen_random_uuid()::text, p.id, i.url, 'Borne Teltonika EVC3 ' || p.kw || ' kW : ' || i.alt, i.ord = 0, i.ord, i.kind
from (values ('cmtbrp9r3000dwtu3ab078673', '7,4'), ('teltonika-evc3-11', '11'), ('cmtbrpa0u000nwtu3l66vxn4u', '22')) p(id, kw),
     (values ('/images/products/hd/teltonika-evc3-gris.webp', 'façade grise fermée', 0, 'main'),
             ('/images/products/hd/teltonika-evc3-t2s.webp', 'volet ouvert sur la prise T2S à obturateurs', 1, 'detail'),
             ('/images/products/hd/teltocharge-matiere.webp', 'façade sous la pluie', 2, 'closeup'),
             ('/images/products/hd/teltocharge-parking.webp', 'sur pied dans un parking', 3, 'installation'),
             ('/images/products/hd/teltonika-evc3-t2s-face.webp', 'prise T2S vue de face', 4, 'detail')) i(url, alt, ord, kind)
-- La photo de parking ne correspond qu'au modèle pour les professionnels.
where i.kind <> 'installation' or p.kw = '22';

delete from product_specifications where "productId" in ('cmtbrp9r3000dwtu3ab078673', 'cmtbrpa0u000nwtu3l66vxn4u', 'teltonika-evc3-11', 'acc-teltonika-tore');
insert into product_specifications (id, "productId", "group", name, value, "order")
select gen_random_uuid()::text, p.id, s.grp, s.name, s.value, s.ord
from (values ('cmtbrp9r3000dwtu3ab078673'), ('teltonika-evc3-11'), ('cmtbrpa0u000nwtu3l66vxn4u')) p(id),
     (values ('Norme', 'Conforme à la norme 2027 (ISO 15118-20)', 'Oui', 0),
             ('Option', 'Couleur de façade', 'Gris, Noir, Bordeaux, Blanc, Marron', 1),
             ('Connecteur', 'Type de prise', 'Type 2 avec obturateurs (T2S), câble non fourni', 3),
             ('Connectivité', 'Connexions', 'Wi-Fi 2,4 GHz, Ethernet, Bluetooth et 4G', 4),
             ('Identification', 'Contrôle d''accès', 'Application ou badge NFC (une carte et un badge fournis)', 5),
             ('Logiciel', 'Supervision', 'OCPP 1.6 JSON', 6),
             ('Énergie', 'Délestage', 'Avec tore en option : 1 en monophasé, 3 en triphasé', 7),
             ('Boîtier', 'Protection du boîtier', 'IP56 et IK10', 8),
             ('Boîtier', 'Dimensions', '401 × 190 × 125 mm', 9),
             ('Équipement', 'Protections du tableau électrique', 'Non incluses, à prévoir séparément', 10),
             ('Garantie', 'Garantie du fabricant', '3 ans', 11)) s(grp, name, value, ord)
union all
select gen_random_uuid()::text, v.id, 'Électrique', 'Puissance de charge', v.value, 2
from (values ('cmtbrp9r3000dwtu3ab078673', 'Jusqu''à 7,4 kW en monophasé (32 A)'),
             ('teltonika-evc3-11', 'Jusqu''à 11 kW en triphasé (16 A), 3,7 kW en monophasé'),
             ('cmtbrpa0u000nwtu3l66vxn4u', 'Jusqu''à 22 kW en triphasé (32 A), 7,4 kW en monophasé')) v(id, value)
union all
select gen_random_uuid()::text, 'acc-teltonika-tore', v.grp, v.name, v.value, v.ord
from (values ('Compatibilité', 'Bornes compatibles', 'Teltonika EVC3 7,4, 11 et 22 kW', 0),
             ('Compatibilité', 'Quantité à prévoir', '1 en monophasé, 3 en triphasé', 1)) v(grp, name, value, ord);

commit;
