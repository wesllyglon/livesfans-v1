import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { UserStatus } from "@prisma/client";
import { prisma } from "@/lib/database/prisma";
import { loginSchema } from "@/modules/authentication/schemas";
import { verifyCredentials } from "@/modules/authentication/service";
import { generateSecureToken } from "@/lib/security/password";

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 dias
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
    Credentials({
      name: "Credenciais",
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = loginSchema.safeParse(rawCredentials);
        if (!parsed.success) {
          return null;
        }

        const user = await verifyCredentials(
          parsed.data.email,
          parsed.data.password
        );
        if (!user) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          isAdultVerified: user.isAdultVerified,
          adminRole: user.adminRole,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        const normalizedEmail = user.email.trim().toLowerCase();
        const existing = await prisma.user.findUnique({
          where: { email: normalizedEmail },
          include: { admin: { include: { role: true } } },
        });

        if (existing) {
          if (existing.status !== UserStatus.ACTIVE) {
            return false;
          }
          user.id = existing.id;
          user.isAdultVerified = existing.isAdultVerified;
          user.adminRole = existing.admin?.role.name ?? null;
        } else {
          // Usuário OAuth novo precisa completar verificação 18+ antes de acessar conteúdo adulto
          const created = await prisma.user.create({
            data: {
              name: user.name ?? "Usuário LivesFans",
              email: normalizedEmail,
              emailVerified: new Date(),
              image: user.image ?? null,
              isAdultVerified: false,
              status: UserStatus.ACTIVE,
              profile: {
                create: {
                  displayName: user.name ?? "Usuário LivesFans",
                  preferredCurrency: "BRL",
                  preferredLocale: "pt-BR",
                },
              },
              accounts: {
                create: {
                  type: account.type,
                  provider: account.provider,
                  providerAccountId: account.providerAccountId,
                  access_token: account.access_token ?? null,
                  refresh_token: account.refresh_token ?? null,
                  expires_at: account.expires_at ?? null,
                  token_type: account.token_type ?? null,
                  scope: account.scope ?? null,
                  id_token: account.id_token ?? null,
                },
              },
            },
          });
          user.id = created.id;
          user.isAdultVerified = false;
          user.adminRole = null;
        }
      }

      if (user.id) {
        const sessionToken = generateSecureToken(24);
        await prisma.userSession
          .create({
            data: {
              userId: user.id,
              sessionToken,
              isActive: true,
              expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
          })
          .catch(() => {
            // Não bloqueia login caso tabela ainda não esteja migrada em ambiente de teste
          });
        user.sessionToken = sessionToken;
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.isAdultVerified = Boolean(user.isAdultVerified);
        token.adminRole = user.adminRole ?? null;
        token.sessionToken = user.sessionToken;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.isAdultVerified = Boolean(token.isAdultVerified);
        session.user.adminRole =
          typeof token.adminRole === "string" ? token.adminRole : null;
        session.user.sessionToken =
          typeof token.sessionToken === "string" ? token.sessionToken : undefined;
      }
      return session;
    },
  },
});
