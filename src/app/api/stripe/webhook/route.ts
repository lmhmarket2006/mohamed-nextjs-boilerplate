import { NextResponse } from "next/server";
import Stripe from "stripe";
import prisma from "@/lib/database/prisma";
import { getStripeClient, mapStripePlan } from "@/lib/billing/stripe";
import { createAuditLog } from "@/lib/logger/audit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const stripe = getStripeClient();
  const body = await request.text();

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const organizationId = session.metadata?.organizationId;

      if (organizationId && session.subscription) {
        const subscription = await stripe.subscriptions.retrieve(
          String(session.subscription),
        );
        const priceId = subscription.items.data[0]?.price.id ?? null;
        const periodEndUnix =
          "current_period_end" in subscription
            ? Number((subscription as Stripe.Subscription & { current_period_end?: number }).current_period_end)
            : null;

        await prisma.subscription.update({
          where: { organizationId },
          data: {
            stripeSubscriptionId: subscription.id,
            stripePriceId: priceId,
            plan: mapStripePlan(priceId),
            status: subscription.status,
            currentPeriodEnd: periodEndUnix
              ? new Date(periodEndUnix * 1000)
              : null,
          },
        });

        await createAuditLog({
          action: "SUBSCRIPTION_ACTIVATED",
          resource: "billing",
          resourceId: organizationId,
          organizationId,
          newValue: { plan: mapStripePlan(priceId), status: subscription.status },
        });
      }
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      const existing = await prisma.subscription.findFirst({
        where: { stripeSubscriptionId: subscription.id },
      });

      if (existing) {
        const priceId = subscription.items.data[0]?.price.id ?? null;
        const isDeleted = event.type === "customer.subscription.deleted";
        const periodEndUnix =
          "current_period_end" in subscription
            ? Number((subscription as Stripe.Subscription & { current_period_end?: number }).current_period_end)
            : null;

        await prisma.subscription.update({
          where: { id: existing.id },
          data: {
            stripePriceId: priceId,
            plan: isDeleted ? "FREE" : mapStripePlan(priceId),
            status: isDeleted ? "canceled" : subscription.status,
            stripeSubscriptionId: isDeleted ? null : subscription.id,
            currentPeriodEnd: periodEndUnix
              ? new Date(periodEndUnix * 1000)
              : null,
          },
        });
      }
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
