-- Demande d'avis Google après l'expédition d'une commande.
-- À appliquer AVANT la mise en ligne, sur le projet Supabase gidcbpqeqwgmuihpfmus.
-- N'ajoute que deux colonnes vides ; ne modifie aucune donnée existante. Peut être rejoué.

alter table public.orders
  add column if not exists "shippedAt" timestamp(3),
  add column if not exists "reviewRequestedAt" timestamp(3);
