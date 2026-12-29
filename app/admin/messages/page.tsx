import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;
const ADMIN_EMAIL = "immanouelj@gmail.com";

async function requireAdmin() {
  const cookieStore = cookies();
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => cookieStore.getAll(), setAll: () => undefined },
  });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/compte");
  if ((user.email ?? "").toLowerCase() === ADMIN_EMAIL) return;
  const dbUser = await prisma.user.findUnique({ where: { id: user.id }, select: { role: true } });
  if (dbUser?.role !== "ADMIN") redirect("/");
}

export default async function AdminMessagesPage() {
  await requireAdmin();
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 200 });

  return (
    <main className="min-h-screen bg-ink px-6 pb-24 pt-32 text-paper">
      <div className="mx-auto max-w-3xl">
        <Link href="/admin" className="text-sm text-paper/50 hover:text-paper">← Tableau de bord</Link>
        <h1 className="mt-6 font-display text-display-3 font-light">Messages reçus</h1>
        <p className="mb-8 mt-3 text-paper/50">Formulaire de contact du site, du plus récent au plus ancien.</p>
        <ul className="space-y-4">
          {messages.map((m) => (
            <li key={m.id} className="rounded-2xl border border-line bg-ink-soft p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold">{m.firstName} {m.lastName}</p>
                <time className="text-xs text-fog">
                  {m.createdAt.toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" })}
                </time>
              </div>
              {m.subject && <p className="mt-1 text-sm text-paper/70">{m.subject}</p>}
              <p className="mt-4 whitespace-pre-wrap break-words">{m.message}</p>
              <p className="mt-4 flex flex-wrap gap-4 text-sm text-charge">
                <a href={`mailto:${m.email}`} className="underline-offset-4 hover:underline">{m.email}</a>
                {m.phone && <a href={`tel:${m.phone}`} className="underline-offset-4 hover:underline">{m.phone}</a>}
              </p>
            </li>
          ))}
        </ul>
        {messages.length === 0 && <p className="text-paper/60">Aucun message pour le moment.</p>}
      </div>
    </main>
  );
}
