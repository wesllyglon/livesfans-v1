import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/database/prisma";
import { requireAuth } from "@/lib/permissions/rbac";
import { deleteUserAccountLgpd } from "@/modules/authentication/service";

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  displayName: z.string().trim().min(2).max(80).optional(),
  preferredCurrency: z.enum(["BRL", "USD", "EUR"]).optional(),
  marketingOptIn: z.boolean().optional(),
});

export async function GET() {
  const { error, user } = await requireAuth();
  if (error || !user) return error;

  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      isAdultVerified: true,
      createdAt: true,
      profile: true,
    },
  });

  return NextResponse.json({ user: record }, { status: 200 });
}

export async function PATCH(request: NextRequest) {
  const { error, user } = await requireAuth();
  if (error || !user) return error;

  const body = await request.json();
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  await prisma.$transaction([
    ...(parsed.data.name
      ? [
          prisma.user.update({
            where: { id: user.id },
            data: { name: parsed.data.name },
          }),
        ]
      : []),
    prisma.userProfile.upsert({
      where: { userId: user.id },
      update: {
        ...(parsed.data.displayName !== undefined && {
          displayName: parsed.data.displayName,
        }),
        ...(parsed.data.preferredCurrency !== undefined && {
          preferredCurrency: parsed.data.preferredCurrency,
        }),
        ...(parsed.data.marketingOptIn !== undefined && {
          marketingOptIn: parsed.data.marketingOptIn,
        }),
      },
      create: {
        userId: user.id,
        displayName: parsed.data.displayName ?? user.name ?? "Usuário",
        preferredCurrency: parsed.data.preferredCurrency ?? "BRL",
        marketingOptIn: parsed.data.marketingOptIn ?? false,
      },
    }),
  ]);

  return NextResponse.json({ updated: true }, { status: 200 });
}

export async function DELETE() {
  const { error, user } = await requireAuth();
  if (error || !user) return error;

  await deleteUserAccountLgpd(user.id);
  return NextResponse.json(
    { deleted: true, message: "Conta excluída e anonimizada conforme LGPD." },
    { status: 200 }
  );
}
