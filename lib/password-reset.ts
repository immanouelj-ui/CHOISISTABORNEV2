/**
 * Mot de passe oublié (serveur uniquement).
 *
 * Le site envoie lui-même le lien avec Resend, comme ses autres e-mails : l'envoi
 * intégré de Supabase, sans SMTP à soi, n'écrit qu'aux membres du projet.
 * Le mot de passe reste dans auth.users, au format bcrypt attendu par Supabase Auth.
 */
import { createHash, randomBytes } from "crypto";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const RESET_COOKIE = "ctb-reset";
export const RESET_MINUTES = 60;
const MAX_LINKS_PER_HOUR = 3;
const HOUR = 60 * 60 * 1000;

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

const validLink = (token: string) => ({ tokenHash: hashToken(token), usedAt: null, expiresAt: { gt: new Date() } });

/** Jeton à envoyer par e-mail, ou null si le compte n'existe pas ou a déjà reçu trop de liens. */
export async function createResetToken(email: string) {
  const [user] = await prisma.$queryRaw<{ id: string }[]>`
    select id::text from auth.users
    where lower(email) = ${email.toLowerCase()} and deleted_at is null and not is_sso_user
    limit 1`;
  if (!user) return null;

  const now = Date.now();
  const recent = await prisma.passwordReset.count({ where: { userId: user.id, createdAt: { gt: new Date(now - HOUR) } } });
  if (recent >= MAX_LINKS_PER_HOUR) return null;

  await prisma.passwordReset.deleteMany({ where: { createdAt: { lt: new Date(now - 24 * HOUR) } } });
  const token = randomBytes(32).toString("base64url");
  await prisma.passwordReset.create({
    data: { tokenHash: hashToken(token), userId: user.id, createdAt: new Date(now), expiresAt: new Date(now + RESET_MINUTES * 60 * 1000) },
  });
  return token;
}

export async function isResetTokenValid(token: string) {
  return (await prisma.passwordReset.count({ where: validLink(token) })) > 0;
}

/** Change le mot de passe et renvoie l'e-mail du compte, ou null si le lien n'est plus valable. */
export async function resetPassword(token: string, password: string) {
  const passwordHash = await hash(password, 10);

  return prisma.$transaction(async (tx) => {
    // Marqué utilisé avant tout : deux envois simultanés ne peuvent pas servir le même lien.
    const { count } = await tx.passwordReset.updateMany({ where: validLink(token), data: { usedAt: new Date() } });
    if (!count) return null;
    const { userId } = await tx.passwordReset.findUniqueOrThrow({ where: { tokenHash: hashToken(token) } });

    // Le lien reçu prouve que l'adresse est bien la sienne : elle est confirmée au passage.
    const [user] = await tx.$queryRaw<{ email: string }[]>`
      update auth.users
      set encrypted_password = ${passwordHash},
          email_confirmed_at = coalesce(email_confirmed_at, now()),
          updated_at = now()
      where id = ${userId}::uuid and deleted_at is null
      returning email`;
    if (!user) return null;

    // Les autres liens et tous les appareils connectés sont coupés.
    await tx.passwordReset.updateMany({ where: { userId, usedAt: null }, data: { usedAt: new Date() } });
    await tx.$executeRaw`delete from auth.sessions where user_id = ${userId}::uuid`;
    return user.email;
  });
}
