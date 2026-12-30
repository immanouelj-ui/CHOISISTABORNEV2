-- Demandes de retour : rétractation ou produit à problème.
-- À appliquer AVANT la mise en ligne, sur le projet Supabase gidcbpqeqwgmuihpfmus.
-- N'ajoute qu'une table ; ne modifie aucune donnée existante. Peut être rejoué.

begin;

create table if not exists public.return_requests (
  id text primary key,
  reference text not null,
  type text not null,
  "orderNumber" text not null,
  "orderId" text references public.orders(id) on delete set null on update cascade,
  "firstName" text not null,
  "lastName" text not null,
  email text not null,
  products text,
  message text,
  status text not null default 'NOUVEAU',
  "adminNote" text,
  "ackSentAt" timestamp(3),
  "createdAt" timestamp(3) not null default current_timestamp,
  "updatedAt" timestamp(3) not null
);

create unique index if not exists "return_requests_reference_key" on public.return_requests (reference);
create index if not exists "return_requests_orderId_idx" on public.return_requests ("orderId");
create index if not exists "return_requests_email_createdAt_idx" on public.return_requests (email, "createdAt");

-- Comme les autres tables : aucune politique, donc aucun accès par l'API publique de Supabase.
alter table public.return_requests enable row level security;

commit;
