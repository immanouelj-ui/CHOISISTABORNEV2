import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const ADMIN_EMAIL = "immanouelj@gmail.com";

/** « anonymous » : non connecté. « forbidden » : connecté sans droit d'administration. */
export async function checkAdmin(): Promise<"admin" | "anonymous" | "forbidden"> {
  const cookieStore = cookies();
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => cookieStore.getAll(), setAll: () => undefined },
  });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return "anonymous";
  if ((user.email ?? "").trim().toLowerCase() === ADMIN_EMAIL) return "admin";
  const dbUser = await prisma.user.findUnique({ where: { id: user.id }, select: { role: true } });
  return dbUser?.role === "ADMIN" ? "admin" : "forbidden";
}
