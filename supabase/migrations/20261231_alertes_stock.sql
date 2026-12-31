-- Alertes de retour en stock : e-mail laissé par un client sur une fiche en rupture.
-- À appliquer AVANT la mise en ligne, sur le projet Supabase gidcbpqeqwgmuihpfmus.
-- N'ajoute qu'une table ; ne modifie aucune donnée existante. Peut être rejoué.

begin;

create table if not exists public.stock_alerts (
  id text primary key,
  "productId" text not null references public.products(id) on delete cascade on update cascade,
  email text not null,
  "createdAt" timestamp(3) not null default current_timestamp
);

create unique index if not exists "stock_alerts_productId_email_key" on public.stock_alerts ("productId", email);
create index if not exists "stock_alerts_email_idx" on public.stock_alerts (email);

-- Double verrou : aucune politique, et aucun droit pour l'API publique de Supabase.
alter table public.stock_alerts enable row level security;
revoke all on public.stock_alerts from anon, authenticated;

commit;
