"use server";

import { requireAdmin, requireUser } from "@/lib/auth/session";
import { requireActiveOrganization } from "@/lib/organizations";
import prisma from "@/lib/database/prisma";

export async function getPlatformAnalytics() {
  await requireAdmin();

  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    newUsers30d,
    totalOrganizations,
    activeSubscriptions,
    proCount,
    enterpriseCount,
    audit30d,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    prisma.organization.count(),
    prisma.subscription.count({ where: { status: "active" } }),
    prisma.subscription.count({ where: { plan: "PRO", status: "active" } }),
    prisma.subscription.count({ where: { plan: "ENTERPRISE", status: "active" } }),
    prisma.auditLog.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
  ]);

  const mrrEstimate = proCount * 99 + enterpriseCount * 299;

  return {
    totalUsers,
    newUsers30d,
    totalOrganizations,
    activeSubscriptions,
    proCount,
    enterpriseCount,
    audit30d,
    mrrEstimate,
  };
}

export async function getOrganizationAnalytics() {
  const { organization, membership } = await requireActiveOrganization();

  const [members, invites, notifications, deliveries] = await Promise.all([
    prisma.organizationMember.count({ where: { organizationId: organization.id } }),
    prisma.organizationInvitation.count({
      where: { organizationId: organization.id, status: "PENDING" },
    }),
    prisma.notification.count({ where: { organizationId: organization.id } }),
    prisma.webhookDelivery.count({
      where: { endpoint: { organizationId: organization.id }, success: true },
    }),
  ]);

  return {
    organizationName: organization.name,
    plan: organization.subscription?.plan ?? "FREE",
    trialEndsAt: organization.subscription?.trialEndsAt ?? null,
    role: membership.role,
    members,
    pendingInvites: invites,
    notifications,
    successfulWebhooks: deliveries,
  };
}

export async function getSignupTrend() {
  await requireAdmin();

  const days = 7;
  const result: { date: string; count: number }[] = [];

  for (let i = days - 1; i >= 0; i -= 1) {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - i);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const count = await prisma.user.count({
      where: { createdAt: { gte: start, lt: end } },
    });

    result.push({
      date: start.toISOString().slice(0, 10),
      count,
    });
  }

  return result;
}
