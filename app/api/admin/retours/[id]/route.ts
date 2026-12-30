import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminStatus } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { RETURN_STATUSES } from "@/lib/returns";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({ status: z.enum(RETURN_STATUSES), adminNote: z.string().trim().max(2000) });

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!(await getAdminStatus()).isAdmin) return NextResponse.json({ error: "Non autorisé." }, { status: 403 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Statut ou note invalide." }, { status: 400 });

  try {
    await prisma.returnRequest.update({
      where: { id: params.id },
      data: { status: parsed.data.status, adminNote: parsed.data.adminNote || null, updatedAt: new Date() },
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("RETURN_UPDATE_ERROR", error);
    return NextResponse.json({ error: "Mise à jour impossible." }, { status: 500 });
  }
}
