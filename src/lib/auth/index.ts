import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins/two-factor";
import {
  isEmailConfigured,
  sendPasswordResetEmail,
  sendVerificationEmail,
} from "@/lib/email/resend";
import {
  createDefaultOrganization,
  setActiveOrganizationCookie,
} from "@/lib/organizations";
import prisma from "@/lib/database/prisma";

function getAuthSecret() {
  const secret = process.env.BETTER_AUTH_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must be at least 32 characters.");
  }

  return secret;
}

function getAuthBaseUrl() {
  return (
    process.env.BETTER_AUTH_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000"
  );
}

const emailEnabled = isEmailConfigured();

export const auth = betterAuth({
  baseURL: getAuthBaseUrl(),
  secret: getAuthSecret(),
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  experimental: {
    joins: true,
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: emailEnabled,
    minPasswordLength: 8,
  },
  emailVerification: {
    sendOnSignUp: emailEnabled,
    sendVerificationEmail: async ({ user, url }) => {
      await sendVerificationEmail(user.email, url, user.name);
    },
  },
  forgotPassword: {
    sendResetPassword: async ({
      user,
      url,
    }: {
      user: { email: string; name: string };
      url: string;
    }) => {
      await sendPasswordResetEmail(user.email, url, user.name);
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  trustedOrigins: [getAuthBaseUrl()],
  plugins: [nextCookies(), twoFactor()],
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          const defaultRole = await prisma.role.findUnique({
            where: { name: "USER" },
          });

          if (defaultRole) {
            await prisma.userRole.create({
              data: {
                userId: user.id,
                roleId: defaultRole.id,
              },
            });
          }

          await createDefaultOrganization(user.id, user.name);
          const firstMembership = await prisma.organizationMember.findFirst({
            where: { userId: user.id },
            orderBy: { createdAt: "asc" },
          });

          if (firstMembership) {
            await setActiveOrganizationCookie(firstMembership.organizationId);
          }
        },
      },
    },
  },
});

export type Session = typeof auth.$Infer.Session;
export type AuthUser = Session["user"];
