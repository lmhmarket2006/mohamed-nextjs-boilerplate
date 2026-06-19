import { cookies } from "next/headers";
import prisma from "@/lib/database/prisma";
import { getCurrentUser } from "@/lib/auth/session";

export const ACTIVE_ORG_COOKIE = "active-org-id";

export function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 48);
}

export async function createDefaultOrganization(userId: string, userName: string) {
  const baseSlug = slugify(userName || "workspace") || "workspace";
  let slug = baseSlug;
  let suffix = 1;

  while (await prisma.organization.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  return prisma.organization.create({
    data: {
      name: `مساحة ${userName}`,
      slug,
      members: {
        create: {
          userId,
          role: "OWNER",
        },
      },
      subscription: {
        create: {
          plan: "FREE",
          status: "active",
          trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        },
      },
    },
    include: {
      subscription: true,
    },
  });
}

export async function getUserOrganizations(userId: string) {
  return prisma.organizationMember.findMany({
    where: { userId },
    include: {
      organization: {
        include: {
          subscription: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });
}

export async function getActiveOrganization(userId: string) {
  const cookieStore = await cookies();
  const activeOrgId = cookieStore.get(ACTIVE_ORG_COOKIE)?.value;
  const memberships = await getUserOrganizations(userId);

  if (memberships.length === 0) {
    return null;
  }

  if (activeOrgId) {
    const match = memberships.find(
      (membership) => membership.organizationId === activeOrgId,
    );
    if (match) {
      return match;
    }
  }

  return memberships[0] ?? null;
}

export async function requireActiveOrganization() {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("Not authenticated");
  }

  const membership = await getActiveOrganization(user.id);

  if (!membership) {
    throw new Error("No organization found");
  }

  return { user, membership, organization: membership.organization };
}

export async function setActiveOrganizationCookie(organizationId: string) {
  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_ORG_COOKIE, organizationId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
}
