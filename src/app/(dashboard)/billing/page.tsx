import { BillingPlans } from "@/components/dashboard/billing-plans";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { BillingPlanId } from "@/config/billing";
import { getBillingOverview } from "@/lib/actions/organizations.actions";
import { isStripeConfigured } from "@/lib/billing/stripe";
import { requireUser } from "@/lib/auth/session";

export default async function BillingPage() {
  await requireUser();
  const billing = await getBillingOverview();
  const currentPlan = (billing.subscription?.plan ?? "FREE") as BillingPlanId;
  const canManage = billing.membershipRole === "OWNER" || billing.membershipRole === "ADMIN";

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>اشتراك {billing.organization.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>الخطة الحالية: {currentPlan}</p>
          <p>الحالة: {billing.subscription?.status ?? "active"}</p>
          {billing.subscription?.currentPeriodEnd ? (
            <p>
              ينتهي في:{" "}
              {new Date(billing.subscription.currentPeriodEnd).toLocaleDateString("ar-SA")}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <BillingPlans
        currentPlan={currentPlan}
        canManage={canManage}
        stripeEnabled={isStripeConfigured()}
      />
    </div>
  );
}
