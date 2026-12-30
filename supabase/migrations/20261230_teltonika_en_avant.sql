-- Teltonika mise en avant : descriptions complètes, délai de 48 h, photos du tore et image de la façade noire.
-- Délai donné par Manu le 30 décembre 2026. Caractéristiques : wiki.teltonika-energy.com (General specifications EVC3,
-- Electrical specifications EVC3, Functionalities EVC3, CT clamps). Prix et stocks non touchés.
-- À appliquer APRÈS la mise en ligne du code, qui contient les nouvelles images.
begin;

update products set "leadTimeDays" = 2, "updatedAt" = now()
where id in ('cmtbrp9r3000dwtu3ab078673', 'teltonika-evc3-11', 'cmtbrpa0u000nwtu3l66vxn4u', 'acc-teltonika-tore');

update products set
  "shortDescription" = 'La borne pour la maison en monophasé : prise T2S, façade au choix en 5 couleurs, pilotage depuis l''application.',
  description = 'La Teltonika EVC3 7,4 kW est faite pour les logements alimentés en monophasé. Elle se pose dedans comme dehors : son boîtier IP56 et IK10 résiste à la pluie et aux chocs, et elle fonctionne de −30 à +50 °C.

Sa prise Type 2S à obturateurs reçoit votre propre câble. Pendant la charge, la borne verrouille le câble dans la prise. Vous choisissez la couleur de la façade : gris, noir, bordeaux, blanc ou marron.

Dans l''application Teltonika, vous programmez la recharge aux heures de votre choix, par exemple la nuit, et vous suivez la charge en direct. La borne se connecte en Wi-Fi, en Ethernet, en Bluetooth ou en 4G, et ses mises à jour se font à distance.

Avec un tore de délestage, vendu en option, elle adapte sa puissance à la consommation du logement.'
where id = 'cmtbrp9r3000dwtu3ab078673';

update products set
  "isFeatured" = true,
  "shortDescription" = 'La borne pour la maison en triphasé : 11 kW, prise T2S, façade au choix en 5 couleurs, pilotage depuis l''application.',
  description = 'La Teltonika EVC3 11 kW est faite pour les logements alimentés en triphasé, avec une voiture qui accepte 11 kW en courant alternatif. En monophasé, elle est limitée à 3,7 kW : la version 7,4 kW est alors un meilleur choix.

Sa prise Type 2S à obturateurs reçoit votre propre câble, que la borne verrouille pendant la charge. Le boîtier IP56 et IK10 résiste à la pluie et aux chocs. Vous choisissez la couleur de la façade : gris, noir, bordeaux, blanc ou marron.

Vous programmez les heures de recharge dans l''application Teltonika et vous suivez la charge en direct, en Wi-Fi, en Ethernet, en Bluetooth ou en 4G. Vous pouvez aussi réserver la borne à certaines personnes avec un badge NFC.

Avec trois tores de délestage, un par phase, elle adapte sa puissance à la consommation du logement. Les tores sont vendus en option.'
where id = 'teltonika-evc3-11';

update products set
  "shortDescription" = 'La borne pour l''entreprise, le commerce ou la copropriété : 22 kW, prise T2S, 4G, badges NFC et supervision à distance.',
  description = 'La Teltonika EVC3 22 kW est faite pour les parkings d''entreprise, les commerces et les copropriétés alimentés en triphasé. Une voiture limitée à 11 kW ne chargera pas plus vite que sa propre limite.

Chaque conducteur branche son propre câble dans la prise Type 2S à obturateurs. La borne le verrouille pendant la charge. Vous pouvez réserver l''accès aux badges NFC que vous avez autorisés.

La connexion 4G évite de dépendre du Wi-Fi sur place. La borne se relie à une plateforme de supervision en OCPP 1.6 JSON, ou se gère à distance avec le portail de Teltonika. Plusieurs bornes installées sur le même circuit peuvent se partager la puissance disponible.

Le boîtier IP56 et IK10 résiste à la pluie et aux chocs, de −30 à +50 °C. Vous choisissez la couleur de la façade : gris, noir, bordeaux, blanc ou marron.'
where id = 'cmtbrpa0u000nwtu3l66vxn4u';

update products set
  "shortDescription" = 'Il mesure la consommation du logement pour que la borne Teltonika baisse sa puissance et évite de faire disjoncter.',
  description = 'Quand le four, le chauffage et la voiture tirent en même temps, le compteur peut disjoncter. Le tore de délestage évite cette situation : il mesure le courant qui entre dans le logement, et la borne réduit la charge quand il le faut.

Il s''ouvre et se referme autour du câble d''arrivée, dans le tableau électrique, puis se relie à la borne par un fil. Teltonika recommande de ne pas dépasser 15 mètres entre les deux.

Il faut un tore par phase : un seul en monophasé, trois en triphasé. La pose se fait par un électricien, en même temps que la borne.'
where id = 'acc-teltonika-tore';

insert into product_specifications (id, "productId", "group", name, value, "order")
select 'tel-' || s.ord || '-' || p.id, p.id, s.grp, s.name, s.value, s.ord
from (values ('cmtbrp9r3000dwtu3ab078673'), ('teltonika-evc3-11'), ('cmtbrpa0u000nwtu3l66vxn4u')) p(id),
     (values ('Logiciel', 'Programmation', 'Heures de recharge réglables dans l''application', 12),
             ('Sécurité', 'Détection des fuites de courant continu', 'Intégrée (6 mA)', 13),
             ('Mesure', 'Compteur d''énergie interne', 'Précision de 1 %', 14),
             ('Boîtier', 'Température d''utilisation', 'De −30 à +50 °C', 15),
             ('Boîtier', 'Poids', '4,6 kg', 16),
             ('Contenu', 'Fourni avec la borne', 'Support mural, vis et chevilles, carte et badge NFC', 17)) s(grp, name, value, ord)
on conflict (id) do nothing;

insert into product_specifications (id, "productId", "group", name, value, "order") values
 ('tel-tore-2', 'acc-teltonika-tore', 'Installation', 'Distance conseillée avec la borne', '15 m au maximum', 2),
 ('tel-tore-3', 'acc-teltonika-tore', 'Électrique', 'Courant mesuré', 'Jusqu''à 100 A', 3)
on conflict (id) do nothing;

insert into product_images (id, "productId", url, alt, "isPrimary", "order", kind) values
 ('tel-tore-img-0', 'acc-teltonika-tore', '/images/products/hd/teltonika-tore.webp', 'Tore de délestage fermé', true, 0, 'main'),
 ('tel-tore-img-1', 'acc-teltonika-tore', '/images/products/hd/teltonika-tore-pose.webp', 'Tore de délestage refermé autour d''un câble', false, 1, 'detail'),
 ('tel-tore-img-2', 'acc-teltonika-tore', '/images/products/hd/teltonika-tore-ouvert.webp', 'Tore de délestage ouvert', false, 2, 'detail')
on conflict (id) do nothing;

commit;
