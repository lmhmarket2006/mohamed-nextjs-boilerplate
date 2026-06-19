"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { OrganizationRole } from "@/generated/prisma/client";
import { requireUser } from "@/lib/auth/session";
import { createAuditLog } from "@/lib/logger/audit";
import prisma from "@/lib/database/prisma";
import { requireActiveOrganization, setActiveOrganizationCookie } from "@/lib/organizations";

function assertOrgOwner(role: OrganizationRole) {
  if (role !== "OWNER") {
    throw new Error("فقط مالك المساحة يمكنه تنفيذ هذه العملية");
  }
}

function assertOrgAdmin(role: OrganizationRole) {
  if (role !== "OWNER" && role !== "ADMIN") {
    throw new Error("غير مصرح");
  }
}

const updateRoleSchema = z.object({
  memberId: z.string().min(1),
  role: z.enum(["ADMIN", "MEMBER"]),
});

export async function updateOrganizationMemberRole(input: unknown) {
  const { membership, organization } = await requireActiveOrganization();
  assertOrgOwner(membership.role);
  const values = updateRoleSchema.parse(input);

  const target = await prisma.organizationMember.findFirst({
    where: { id: values.memberId, organizationId: organization.id },
  });

  if (!target) {
    throw new Error("العضو غير موجود");
  }

  if (target.role === "OWNER") {
    throw new Error("لا يمكن تغيير دور المالك");
  }

  await prisma.organizationMember.update({
    where: { id: target.id },
    data: { role: values.role },
  });

  await createAuditLog({
    action: "ORG_MEMBER_ROLE_UPDATED",
    resource: "organization_members",
    resourceId: target.id,
    organizationId: organization.id,
    newValue: { role: values.role },
  });

  revalidatePath("/organizations");
  return { success: true };
}

export async function removeOrganizationMember(memberId: string) {
  const { user, membership, organization } = await requireActiveOrganization();
  assertOrgAdmin(membership.role);

  const target = await prisma.organizationMember.findFirst({
    where: { id: memberId, organizationId: organization.id },
  });

  if (!target) {
    throw new Error("العضو غير موجود");
  }

  if (target.role === "OWNER") {
    throw new Error("لا يمكن إزالة مالك المساحة");
  }

  if (target.userId === user.id && membership.role !== "OWNER") {
    throw new Error("لا يمكنك إزالة نفسك");
  }

  await prisma.organizationMember.delete({ where: { id: target.id } });

  await createAuditLog({
    action: "ORG_MEMBER_REMOVED",
    resource: "organization_members",
    resourceId: target.id,
    organizationId: organization.id,
  });

  revalidatePath("/organizations");
  return { success: true };
}

export async function completeOnboarding(input: unknown) {
  const user = await requireUser();
  const values = z
    .object({
      organizationName: z.string().min(2).max(80),
      inviteEmail: z.string().email().optional().or(z.literal("")),
    })
    .parse(input);

  const membership = await prisma.organizationMember.findFirst({
    where: { userId: user.id, role: "OWNER" },
    include: { organization: true },
    orderBy: { createdAt: "asc" },
  });

  if (membership) {
    await prisma.organization.update({
      where: { id: membership.organization.id },
      data: { name: values.organizationName },
    });
    await setActiveOrganizationCookie(membership.organization.id);
  }

  if (values.inviteEmail) {
    const { inviteOrganizationMember } = await import("@/lib/actions/invitations.actions");
    try {
      await inviteOrganizationMember({
        email: values.inviteEmail,
        role: "MEMBER",
      });
    } catch {
      // Invites may fail on FREE plan — onboarding still completes.
    }
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { onboardingCompleted: true },
  });

  revalidatePath("/dashboard");
  revalidatePath("/onboarding");

  return { success: true };
}

export async function getUserSessions() {
  const user = await requireUser();

  return prisma.session.findMany({
    where: { userId: user.id, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      createdAt: true,
      expiresAt: true,
      ipAddress: true,
      userAgent: true,
      token: true,
    },
  });
}

export async function revokeUserSession(sessionId: string) {
  const user = await requireUser();

  await prisma.session.deleteMany({
    where: { id: sessionId, userId: user.id },
  });

  revalidatePath("/profile");
  return { success: true };
}
