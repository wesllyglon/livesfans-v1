import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/database/prisma";

export async function getCurrentUserSession() {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  return session.user;
}

export async function requireAuth() {
  const user = await getCurrentUserSession();
  if (!user) {
    return {
      error: NextResponse.json(
        { error: "Autenticação obrigatória." },
        { status: 401 }
      ),
      user: null,
    };
  }
  return { error: null, user };
}

export async function requireAdultUser() {
  const authResult = await requireAuth();
  if (authResult.error || !authResult.user) {
    return authResult;
  }

  if (!authResult.user.isAdultVerified) {
    return {
      error: NextResponse.json(
        { error: "Verificação de maioridade (18+) obrigatória." },
        { status: 403 }
      ),
      user: null,
    };
  }

  return authResult;
}

export async function requireAdmin(requiredPermission?: string) {
  const authResult = await requireAuth();
  if (authResult.error || !authResult.user) {
    return { error: authResult.error, admin: null };
  }

  const admin = await prisma.admin.findUnique({
    where: { userId: authResult.user.id },
    include: {
      role: {
        include: {
          permissions: {
            include: { permission: true },
          },
        },
      },
    },
  });

  if (!admin) {
    return {
      error: NextResponse.json(
        { error: "Acesso restrito a administradores." },
        { status: 403 }
      ),
      admin: null,
    };
  }

  if (requiredPermission && admin.role.name !== "SUPER_ADMIN") {
    const hasPerm = admin.role.permissions.some(
      (rp) => rp.permission.code === requiredPermission
    );
    if (!hasPerm) {
      return {
        error: NextResponse.json(
          { error: "Permissão administrativa insuficiente." },
          { status: 403 }
        ),
        admin: null,
      };
    }
  }

  return { error: null, admin };
}
