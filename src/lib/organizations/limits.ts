import type { BillingPlanId } from "@/config/billing";
import { getPlanLimits } from "@/config/plan-limits";
import prisma from "@/lib/database/prisma";

export async function getOrganizationPlan(organizationId: string): Promise<BillingPlanId> {
  const subscription = await prisma.subscription.findUnique({
    where: { organizationId },
    select: { plan: true },
  });

  return subscription?.plan ?? "FREE";
}

export async function countOrganizationMembers(organizationId: string) {
  const [members, pendingInvites] = await Promise.all([
    prisma.organizationMember.count({ where: { organizationId } }),
    prisma.organizationInvitation.count({
      where: { organizationId, status: "PENDING", expiresAt: { gt: new Date() } },
    }),
  ]);

  return { members, pendingInvites, total: members + pendingInvites };
}

export async function assertCanAddMember(organizationId: string) {
  const plan = await getOrganizationPlan(organizationId);
  const limits = getPlanLimits(plan);
  const counts = await countOrganizationMembers(organizationId);

  if (counts.total >= limits.maxMembers) {
    throw new Error(
      `وصلت مساحة العمل لحد الأعضاء في خطة ${plan}. رقِّ الخطة من صفحة الفوترة.`,
    );
  }

  if (counts.pendingInvites >= limits.maxPendingInvites) {
    throw new Error("وصلت للحد الأقصى من الدعوات المعلّقة.");
  }
}

export async function assertCanCreateOrganization(userId: string) {
  const ownedOrganizations = await prisma.organizationMember.count({
    where: { userId, role: "OWNER" },
  });

  const highestPlan = await prisma.organizationMember.findMany({
    where: { userId, role: "OWNER" },
    include: { organization: { include: { subscription: true } } },
  });

  let maxOrgs = getPlanLimits("FREE").maxOrganizations;

  for (const membership of highestPlan) {
    const plan = membership.organization.subscription?.plan ?? "FREE";
    const limit = getPlanLimits(plan).maxOrganizations;
    if (limit > maxOrgs) {
      maxOrgs = limit;
    }
  }

  if (ownedOrganizations >= maxOrgs) {
    throw new Error("وصلت للحد الأقصى من مساحات العمل في خطتك الحالية.");
  }
}
