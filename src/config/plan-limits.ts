import type { BillingPlanId } from "@/config/billing";

export type PlanLimits = {
  maxMembers: number;
  maxOrganizations: number;
  maxPendingInvites: number;
};

export const planLimits: Record<BillingPlanId, PlanLimits> = {
  FREE: {
    maxMembers: 1,
    maxOrganizations: 1,
    maxPendingInvites: 0,
  },
  PRO: {
    maxMembers: 5,
    maxOrganizations: 3,
    maxPendingInvites: 10,
  },
  ENTERPRISE: {
    maxMembers: 999,
    maxOrganizations: 999,
    maxPendingInvites: 100,
  },
};

export function getPlanLimits(plan: BillingPlanId): PlanLimits {
  return planLimits[plan];
}
