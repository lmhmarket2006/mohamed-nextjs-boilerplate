import Stripe from "stripe";
import { billingPlans, type BillingPlanId } from "@/config/billing";

let stripeClient: Stripe | null = null;

export function isStripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function getStripeClient() {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }

  if (!stripeClient) {
    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
  }

  return stripeClient;
}

export function getStripePriceId(plan: BillingPlanId) {
  const priceId = billingPlans[plan].stripePriceId;
  if (!priceId) {
    throw new Error(`Stripe price is not configured for plan ${plan}`);
  }
  return priceId;
}

export function mapStripePlan(priceId: string | null | undefined): BillingPlanId {
  if (priceId === billingPlans.PRO.stripePriceId) {
    return "PRO";
  }

  if (priceId === billingPlans.ENTERPRISE.stripePriceId) {
    return "ENTERPRISE";
  }

  return "FREE";
}
