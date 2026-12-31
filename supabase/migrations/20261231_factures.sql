-- Factures numérotées, et n° de bon de commande des clients professionnels.
-- À appliquer AVANT la mise en ligne, sur le projet Supabase gidcbpqeqwgmuihpfmus :
-- sans la colonne ajoutée à orders, le site en ligne ne pourrait plus lire les commandes.
-- N'ajoute qu'une table et une colonne vide, et corrige une réponse de la FAQ. Peut être rejoué.

begin;

alter table public.orders add column if not exists "purchaseOrder" text;

create table if not exists public.invoices (
  id text primary key,
  number text not null,
  year integer not null,
  sequence integer not null,
  -- Une commande qui a une facture ne peut plus être supprimée : la numérotation doit rester continue.
  "orderId" text not null references public.orders(id) on delete restrict on update cascade,
  data jsonb not null,
  "issuedAt" timestamp(3) not null default current_timestamp
);

create unique index if not exists "invoices_number_key" on public.invoices (number);
create unique index if not exists "invoices_orderId_key" on public.invoices ("orderId");
create unique index if not exists "invoices_year_sequence_key" on public.invoices (year, sequence);

-- Double verrou : aucune politique, et aucun droit pour l'API publique de Supabase.
alter table public.invoices enable row level security;
revoke all on public.invoices from anon, authenticated;

-- La FAQ promettait un suivi des demandes d'installation qui n'existe pas.
update public.faq_items
set answer = 'Nous vous recontactons par téléphone ou par e-mail pour établir votre devis. Pour savoir où en est votre demande, écrivez-nous depuis la page Contact. Votre espace client regroupe vos commandes et vos factures, si vous étiez connecté en commandant.',
    "updatedAt" = current_timestamp
where question = 'Comment suivre mes demandes d''installation ?';

commit;
