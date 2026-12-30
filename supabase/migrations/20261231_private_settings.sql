-- Réglages secrets lus uniquement par le serveur du site (ex. accès Chronopost).
-- N'ajoute qu'une table ; ne modifie aucune donnée existante. Peut être rejoué.
-- Les valeurs s'ajoutent à la main dans Supabase, jamais dans ce fichier :
--   chronopost_account_number, chronopost_password

begin;

create table if not exists public.private_settings (
  key text primary key,
  value text not null,
  "updatedAt" timestamp(3) not null default current_timestamp
);

-- Double verrou : aucune politique, et aucun droit pour l'API publique de Supabase.
alter table public.private_settings enable row level security;
revoke all on public.private_settings from anon, authenticated;

commit;
