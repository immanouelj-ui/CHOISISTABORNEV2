import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

const ADMIN_EMAIL = "immanouelj@gmail.com";

/** Utilisateur connecté, et s'il a le droit d'administrer la boutique. */
export async function getAdminStatus() {
  const store = cookies();
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (items) => {
        try {
          items.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Une page ne peut pas écrire de cookie : la session sera rafraîchie par la prochaine route d'API.
        }
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { user: null, isAdmin: false };
  if ((user.email ?? "").trim().toLowerCase() === ADMIN_EMAIL) return { user, isAdmin: true };
  const dbUser = await prisma.user.findUnique({ where: { id: user.id }, select: { role: true } });
  return { user, isAdmin: dbUser?.role === "ADMIN" };
}

/** À appeler en haut d'une page d'administration. */
export async function requireAdminPage() {
  const { user, isAdmin } = await getAdminStatus();
  if (!user) redirect("/compte");
  if (!isAdmin) redirect("/");
}
