-- Liens « mot de passe oublié ».
-- À appliquer AVANT la mise en ligne, sur le projet Supabase gidcbpqeqwgmuihpfmus.
-- N'ajoute qu'une table ; ne modifie aucune donnée existante. Peut être rejoué.

begin;

-- Seule l'empreinte du lien est gardée : lire la table ne permet pas de changer un mot de passe.
create table if not exists public.password_resets (
  "tokenHash" text primary key,
  "userId" uuid not null,
  "createdAt" timestamp(3) not null default current_timestamp,
  "expiresAt" timestamp(3) not null,
  "usedAt" timestamp(3)
);

create index if not exists "password_resets_userId_createdAt_idx" on public.password_resets ("userId", "createdAt");

-- Double verrou : aucune politique, et aucun droit pour l'API publique de Supabase.
alter table public.password_resets enable row level security;
revoke all on public.password_resets from anon, authenticated;

commit;
