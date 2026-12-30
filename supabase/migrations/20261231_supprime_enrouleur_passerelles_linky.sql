-- Supprime l'enrouleur et les deux passerelles Linky. À appliquer après le déploiement (redirections).
-- Une ligne de commande liée à l'un d'eux bloque la suppression : l'historique des ventes ne se perd pas.
begin;

create temporary table retires on commit drop as
  select id from products where slug in ('enrouleur', 'passerelle-linky-wallbox-pulsar', 'module-linkylora-v2c-trydan');

do $$ begin
  if exists (select 1 from order_items where "productId" in (select id from retires))
    or exists (select 1 from installation_requests where "productId" in (select id from retires)) then
    raise exception 'Une commande ou un devis pointe vers un produit à supprimer';
  end if;
end $$;

delete from cart_items where "productId" in (select id from retires);
delete from product_images where "productId" in (select id from retires);
delete from product_specifications where "productId" in (select id from retires);
delete from products where id in (select id from retires);

-- Les fiches Wallbox et V2C ne renvoient plus vers une option qui n'est plus vendue.
update product_specifications set value = 'Non intégré'
where name = 'Module Linky (TIC)' and value ~* '(passerelle Linky|LinkyLoRa)';

commit;
