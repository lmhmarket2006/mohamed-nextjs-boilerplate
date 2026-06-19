"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { billingPlans, planOrder, type BillingPlanId } from "@/config/billing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  createBillingPortalSession,
  createCheckoutSession,
} from "@/lib/actions/organizations.actions";

type BillingPlansProps = {
  currentPlan: BillingPlanId;
  canManage: boolean;
  stripeEnabled: boolean;
};

export function BillingPlans({
  currentPlan,
  canManage,
  stripeEnabled,
}: BillingPlansProps) {
  const [pending, startTransition] = useTransition();

  function handleUpgrade(plan: BillingPlanId) {
    startTransition(async () => {
      try {
        const result = await createCheckoutSession(plan);
        window.location.href = result.url;
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "تعذر بدء الدفع");
      }
    });
  }

  function handlePortal() {
    startTransition(async () => {
      try {
        const result = await createBillingPortalSession();
        window.location.href = result.url;
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "تعذر فتح بوابة الفوترة");
      }
    });
  }

  return (
    <div className="space-y-4">
      {!stripeEnabled ? (
        <Card>
          <CardContent className="py-6 text-sm text-muted-foreground">
            Stripe غير مفعّل. أضف `STRIPE_SECRET_KEY` وأسعار الخطط في `.env` لتفعيل
            الفوترة.
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        {planOrder.map((planId) => {
          const plan = billingPlans[planId];
          const isCurrent = currentPlan === planId;

          return (
            <Card key={planId} className={isCurrent ? "border-primary" : undefined}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>{plan.name}</CardTitle>
                  {isCurrent ? <Badge>الحالية</Badge> : null}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-2xl font-semibold">{plan.priceLabel}</p>
                <p className="text-sm text-muted-foreground">{plan.description}</p>
                <ul className="space-y-2 text-sm">
                  {plan.features.map((feature) => (
                    <li key={feature}>• {feature}</li>
                  ))}
                </ul>
                {canManage && stripeEnabled && planId !== "FREE" && !isCurrent ? (
                  <Button
                    className="w-full"
                    disabled={pending}
                    onClick={() => handleUpgrade(planId)}
                  >
                    ترقية
                  </Button>
                ) : null}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {canManage && stripeEnabled && currentPlan !== "FREE" ? (
        <Button variant="outline" disabled={pending} onClick={handlePortal}>
          إدارة الاشتراك
        </Button>
      ) : null}
    </div>
  );
}
