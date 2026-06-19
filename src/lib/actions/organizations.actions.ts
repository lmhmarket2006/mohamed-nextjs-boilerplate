"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { BillingPlanId } from "@/config/billing";
import { getStripeClient, getStripePriceId, isStripeConfigured } from "@/lib/billing/stripe";
import { requireUser } from "@/lib/auth/session";
import { createAuditLog } from "@/lib/logger/audit";
import prisma from "@/lib/database/prisma";
import {
  createDefaultOrganization,
  getActiveOrganization,
  requireActiveOrganization,
  setActiveOrganizationCookie,
  slugify,
} from "@/lib/organizations";
import { assertCanCreateOrganization } from "@/lib/organizations/limits";

const organizationSchema = z.object({
  name: z.string().min(2, "اسم المساحة قصير جدًا").max(80),
});

export async function getOrganizationsOverview() {
  const user = await requireUser();
  const memberships = await prisma.organizationMember.findMany({
    where: { userId: user.id },
    include: {
      organization: {
        include: {
          subscription: true,
          _count: {
            select: { members: true },
          },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const active = await getActiveOrganization(user.id);

  return {
    memberships,
    activeOrganizationId: active?.organizationId ?? null,
  };
}

export async function switchOrganization(organizationId: string) {
  const user = await requireUser();
  const membership = await prisma.organizationMember.findFirst({
    where: {
      userId: user.id,
      organizationId,
    },
  });

  if (!membership) {
    throw new Error("ليس لديك وصول إلى هذه المساحة");
  }

  await setActiveOrganizationCookie(organizationId);

  await createAuditLog({
    action: "ORG_SWITCHED",
    resource: "organizations",
    resourceId: organizationId,
    organizationId,
  });

  revalidatePath("/dashboard");
  revalidatePath("/billing");
  revalidatePath("/organizations");

  return { success: true };
}

export async function createOrganization(input: unknown) {
  const user = await requireUser();
  await assertCanCreateOrganization(user.id);
  const values = organizationSchema.parse(input);
  const baseSlug = slugify(values.name);
  let slug = baseSlug;
  let suffix = 1;

  while (await prisma.organization.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const organization = await prisma.organization.create({
    data: {
      name: values.name,
      slug,
      members: {
        create: {
          userId: user.id,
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
  });

  await setActiveOrganizationCookie(organization.id);

  await createAuditLog({
    action: "ORG_CREATED",
    resource: "organizations",
    resourceId: organization.id,
    organizationId: organization.id,
    newValue: values,
  });

  revalidatePath("/organizations");
  revalidatePath("/dashboard");

  return organization;
}

export async function getBillingOverview() {
  const { organization, membership } = await requireActiveOrganization();

  return {
    organization,
    membershipRole: membership.role,
    subscription: organization.subscription,
  };
}

export async function createCheckoutSession(plan: BillingPlanId) {
  if (!isStripeConfigured()) {
    throw new Error("Stripe غير مفعّل. أضف STRIPE_SECRET_KEY في .env");
  }

  const { user, organization, membership } = await requireActiveOrganization();

  if (membership.role !== "OWNER" && membership.role !== "ADMIN") {
    throw new Error("فقط مالك المساحة أو مديرها يمكنه إدارة الفوترة");
  }

  if (plan === "FREE") {
    throw new Error("الخطة المجانية لا تحتاج Checkout");
  }

  const stripe = getStripeClient();
  const priceId = getStripePriceId(plan);
  let subscription = organization.subscription;

  if (!subscription) {
    subscription = await prisma.subscription.create({
      data: {
        organizationId: organization.id,
        plan: "FREE",
        status: "active",
      },
    });
  }

  let customerId = subscription.stripeCustomerId;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      name: organization.name,
      metadata: {
        organizationId: organization.id,
        userId: user.id,
      },
    });

    customerId = customer.id;

    await prisma.subscription.update({
      where: { organizationId: organization.id },
      data: { stripeCustomerId: customerId },
    });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/billing?success=1`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/billing?canceled=1`,
    metadata: {
      organizationId: organization.id,
      plan,
    },
  });

  if (!session.url) {
    throw new Error("تعذر إنشاء جلسة الدفع");
  }

  return { url: session.url };
}

export async function createBillingPortalSession() {
  if (!isStripeConfigured()) {
    throw new Error("Stripe غير مفعّل");
  }

  const { organization, membership } = await requireActiveOrganization();

  if (membership.role !== "OWNER" && membership.role !== "ADMIN") {
    throw new Error("غير مصرح");
  }

  const customerId = organization.subscription?.stripeCustomerId;

  if (!customerId) {
    throw new Error("لا يوجد عميل Stripe مرتبط بهذه المساحة");
  }

  const stripe = getStripeClient();
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/billing`,
  });

  return { url: session.url };
}

export async function ensureOrganizationForUser(userId: string, userName: string) {
  const existing = await prisma.organizationMember.findFirst({
    where: { userId },
  });

  if (existing) {
    return existing;
  }

  return createDefaultOrganization(userId, userName);
}
