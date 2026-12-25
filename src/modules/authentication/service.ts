import { ConsentType, UserStatus } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import {
  generateSecureToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from "@/lib/security/password";
import type { RegisterInput } from "./schemas";

const POLICY_VERSION = "1.0.0";

export interface RequestContextMeta {
  ipAddress?: string | null;
  userAgent?: string | null;
}

export async function registerUser(
  input: RegisterInput,
  meta: RequestContextMeta = {}
) {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });

  if (existing) {
    throw new Error("EMAIL_ALREADY_IN_USE");
  }

  const passwordHash = await hashPassword(input.password);
  const rawVerificationToken = generateSecureToken(32);
  const hashedVerificationToken = hashToken(rawVerificationToken);
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const now = new Date();

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        birthDate: input.birthDate,
        isAdultVerified: true,
        adultVerifiedAt: now,
        status: UserStatus.ACTIVE,
        profile: {
          create: {
            displayName: input.name,
            preferredCurrency: "BRL",
            preferredLocale: "pt-BR",
          },
        },
        consentRecords: {
          createMany: {
            data: [
              {
                consentType: ConsentType.TERMS,
                version: POLICY_VERSION,
                accepted: true,
                ipAddress: meta.ipAddress ?? null,
                userAgent: meta.userAgent ?? null,
              },
              {
                consentType: ConsentType.PRIVACY,
                version: POLICY_VERSION,
                accepted: true,
                ipAddress: meta.ipAddress ?? null,
                userAgent: meta.userAgent ?? null,
              },
              {
                consentType: ConsentType.AGE_18_PLUS,
                version: POLICY_VERSION,
                accepted: true,
                ipAddress: meta.ipAddress ?? null,
                userAgent: meta.userAgent ?? null,
              },
            ],
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        isAdultVerified: true,
        createdAt: true,
      },
    });

    await tx.verificationToken.create({
      data: {
        identifier: input.email,
        token: hashedVerificationToken,
        expires,
      },
    });

    return created;
  });

  return {
    user,
    verificationToken: rawVerificationToken,
  };
}

export async function verifyCredentials(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    include: {
      admin: {
        include: {
          role: true,
        },
      },
    },
  });

  if (!user || !user.passwordHash) {
    return null;
  }

  if (user.status !== UserStatus.ACTIVE) {
    throw new Error(`USER_${user.status}`);
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    isAdultVerified: user.isAdultVerified,
    adminRole: user.admin?.role.name ?? null,
  };
}

export async function verifyEmailByToken(rawToken: string) {
  const tokenHash = hashToken(rawToken);
  const record = await prisma.verificationToken.findUnique({
    where: { token: tokenHash },
  });

  if (!record || record.expires < new Date()) {
    throw new Error("INVALID_OR_EXPIRED_TOKEN");
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { email: record.identifier },
      data: { emailVerified: new Date() },
    }),
    prisma.verificationToken.delete({
      where: { token: tokenHash },
    }),
  ]);

  return { verified: true, email: record.identifier };
}

export async function createPasswordReset(email: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true, email: true, status: true },
  });

  if (!user || user.status !== UserStatus.ACTIVE) {
    return { issued: false };
  }

  const rawToken = generateSecureToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt,
    },
  });

  return {
    issued: true,
    email: user.email,
    resetToken: rawToken,
  };
}

export async function resetPasswordWithToken(
  rawToken: string,
  newPassword: string
) {
  const tokenHash = hashToken(rawToken);
  const resetRecord = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
  });

  if (
    !resetRecord ||
    resetRecord.usedAt !== null ||
    resetRecord.expiresAt < new Date()
  ) {
    throw new Error("INVALID_OR_EXPIRED_TOKEN");
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetRecord.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: resetRecord.id },
      data: { usedAt: new Date() },
    }),
    prisma.userSession.updateMany({
      where: { userId: resetRecord.userId, isActive: true },
      data: { isActive: false },
    }),
  ]);

  return { reset: true };
}

export async function deleteUserAccountLgpd(userId: string) {
  const anonymizedEmail = `deleted_${userId}@anonymized.livesfans.local`;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: {
        name: "Usuário Removido",
        email: anonymizedEmail,
        passwordHash: null,
        image: null,
        birthDate: null,
        status: UserStatus.DELETED,
        deletedAt: new Date(),
      },
    }),
    prisma.userSession.updateMany({
      where: { userId, isActive: true },
      data: { isActive: false },
    }),
  ]);

  return { deleted: true };
}
