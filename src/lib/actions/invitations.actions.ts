"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { OrganizationRole } from "@/generated/prisma/client";
import { requireUser } from "@/lib/auth/session";
import { sendOrganizationInviteEmail } from "@/lib/email/resend";
import { createAuditLog } from "@/lib/logger/audit";
import { notifyOrganizationAdmins } from "@/lib/notifications";
import prisma from "@/lib/database/prisma";
import {
  assertCanAddMember,
  getOrganizationPlan,
} from "@/lib/organizations/limits";
import {
  requireActiveOrganization,
  setActiveOrganizationCookie,
} from "@/lib/organizations";
import { getPlanLimits } from "@/config/plan-limits";

const inviteSchema = z.object({
  email: z.string().email("بريد غير صالح"),
  role: z.enum(["ADMIN", "MEMBER"]),
});

function getAppUrl() {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

function assertOrgAdmin(role: OrganizationRole) {
  if (role !== "OWNER" && role !== "ADMIN") {
    throw new Error("غير مصرح بدعوة الأعضاء");
  }
}

export async function inviteOrganizationMember(input: unknown) {
  const { user, membership, organization } = await requireActiveOrganization();
  assertOrgAdmin(membership.role);
  const values = inviteSchema.parse(input);

  await assertCanAddMember(organization.id);

  const existingMember = await prisma.organizationMember.findFirst({
    where: {
      organizationId: organization.id,
      user: { email: values.email.toLowerCase() },
    },
  });

  if (existingMember) {
    throw new Error("هذا المستخدم عضو بالفعل في المساحة");
  }

  const pendingInvite = await prisma.organizationInvitation.findFirst({
    where: {
      organizationId: organization.id,
      email: values.email.toLowerCase(),
      status: "PENDING",
      expiresAt: { gt: new Date() },
    },
  });

  if (pendingInvite) {
    throw new Error("توجد دعوة معلّقة لهذا البريد بالفعل");
  }

  const token = crypto.randomUUID();
  const invitation = await prisma.organizationInvitation.create({
    data: {
      organizationId: organization.id,
      email: values.email.toLowerCase(),
      role: values.role,
      token,
      invitedById: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  const inviteUrl = `${getAppUrl()}/invite/${invitation.token}`;

  await sendOrganizationInviteEmail({
    to: values.email,
    organizationName: organization.name,
    inviterName: user.name,
    inviteUrl,
  });

  await notifyOrganizationAdmins({
    organizationId: organization.id,
    title: "دعوة مرسلة",
    body: `تمت دعوة ${values.email} للانضمام.`,
    href: "/organizations",
  });

  await createAuditLog({
    action: "ORG_MEMBER_INVITED",
    resource: "organization_invitations",
    resourceId: invitation.id,
    organizationId: organization.id,
    newValue: { email: values.email, role: values.role },
  });

  revalidatePath("/organizations");
  return { success: true };
}

export async function revokeOrganizationInvitation(invitationId: string) {
  const { membership, organization } = await requireActiveOrganization();
  assertOrgAdmin(membership.role);

  const invitation = await prisma.organizationInvitation.findFirst({
    where: { id: invitationId, organizationId: organization.id, status: "PENDING" },
  });

  if (!invitation) {
    throw new Error("الدعوة غير موجودة");
  }

  await prisma.organizationInvitation.update({
    where: { id: invitation.id },
    data: { status: "REVOKED" },
  });

  revalidatePath("/organizations");
  return { success: true };
}

export async function getInvitationByToken(token: string) {
  const invitation = await prisma.organizationInvitation.findUnique({
    where: { token },
    include: {
      organization: {
        include: { subscription: true },
      },
      invitedBy: { select: { name: true, email: true } },
    },
  });

  if (!invitation || invitation.status !== "PENDING") {
    return null;
  }

  if (invitation.expiresAt < new Date()) {
    await prisma.organizationInvitation.update({
      where: { id: invitation.id },
      data: { status: "EXPIRED" },
    });
    return null;
  }

  return invitation;
}

export async function acceptOrganizationInvitation(token: string) {
  const user = await requireUser();
  const invitation = await getInvitationByToken(token);

  if (!invitation) {
    throw new Error("الدعوة غير صالحة أو منتهية");
  }

  if (user.email.toLowerCase() !== invitation.email.toLowerCase()) {
    throw new Error("يجب تسجيل الدخول بنفس البريد المدعو");
  }

  await assertCanAddMember(invitation.organizationId);

  const existing = await prisma.organizationMember.findUnique({
    where: {
      organizationId_userId: {
        organizationId: invitation.organizationId,
        userId: user.id,
      },
    },
  });

  if (existing) {
    throw new Error("أنت عضو بالفعل في هذه المساحة");
  }

  await prisma.$transaction([
    prisma.organizationMember.create({
      data: {
        organizationId: invitation.organizationId,
        userId: user.id,
        role: invitation.role,
      },
    }),
    prisma.organizationInvitation.update({
      where: { id: invitation.id },
      data: { status: "ACCEPTED" },
    }),
  ]);

  await setActiveOrganizationCookie(invitation.organizationId);

  await createAuditLog({
    action: "ORG_INVITE_ACCEPTED",
    resource: "organization_invitations",
    resourceId: invitation.id,
    organizationId: invitation.organizationId,
  });

  revalidatePath("/organizations");
  revalidatePath("/dashboard");

  return { organizationId: invitation.organizationId };
}

export async function getOrganizationTeamOverview() {
  const { membership, organization } = await requireActiveOrganization();
  const plan = await getOrganizationPlan(organization.id);
  const limits = getPlanLimits(plan);

  const [members, invitations] = await Promise.all([
    prisma.organizationMember.findMany({
      where: { organizationId: organization.id },
      include: {
        user: { select: { id: true, name: true, email: true, image: true } },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.organizationInvitation.findMany({
      where: {
        organizationId: organization.id,
        status: "PENDING",
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return {
    members,
    invitations,
    plan,
    limits,
    canManage: membership.role === "OWNER" || membership.role === "ADMIN",
    currentUserRole: membership.role,
  };
}
