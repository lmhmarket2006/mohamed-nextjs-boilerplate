"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveOrganization } from "@/lib/organizations";
import { createAuditLog } from "@/lib/logger/audit";
import prisma from "@/lib/database/prisma";
import { dispatchWebhook } from "@/lib/webhooks/dispatch";

const webhookSchema = z.object({
  url: z.string().url(),
  events: z.array(z.string()).min(1),
});

function assertOrgAdmin(role: string) {
  if (role !== "OWNER" && role !== "ADMIN") {
    throw new Error("غير مصرح");
  }
}

export async function getWebhooksOverview() {
  const { organization, membership } = await requireActiveOrganization();
  assertOrgAdmin(membership.role);

  const endpoints = await prisma.webhookEndpoint.findMany({
    where: { organizationId: organization.id },
    include: {
      deliveries: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return { endpoints };
}

export async function createWebhookEndpoint(input: unknown) {
  const { organization, membership } = await requireActiveOrganization();
  assertOrgAdmin(membership.role);
  const values = webhookSchema.parse(input);

  const endpoint = await prisma.webhookEndpoint.create({
    data: {
      organizationId: organization.id,
      url: values.url,
      secret: crypto.randomUUID(),
      events: values.events,
    },
  });

  await createAuditLog({
    action: "WEBHOOK_CREATED",
    resource: "webhook_endpoint",
    resourceId: endpoint.id,
    organizationId: organization.id,
  });

  revalidatePath("/webhooks");
  return endpoint;
}

export async function testWebhookEndpoint(endpointId: string) {
  const { organization, membership } = await requireActiveOrganization();
  assertOrgAdmin(membership.role);

  const endpoint = await prisma.webhookEndpoint.findFirst({
    where: { id: endpointId, organizationId: organization.id },
  });

  if (!endpoint) {
    throw new Error("Webhook غير موجود");
  }

  const result = await dispatchWebhook({
    url: endpoint.url,
    secret: endpoint.secret,
    event: "webhook.test",
    payload: { organizationId: organization.id, message: "Test event" },
  });

  await prisma.webhookDelivery.create({
    data: {
      endpointId: endpoint.id,
      event: "webhook.test",
      payload: { test: true },
      statusCode: result.statusCode,
      success: result.success,
    },
  });

  revalidatePath("/webhooks");
  return result;
}

export async function deleteWebhookEndpoint(endpointId: string) {
  const { organization, membership } = await requireActiveOrganization();
  assertOrgAdmin(membership.role);

  await prisma.webhookEndpoint.deleteMany({
    where: { id: endpointId, organizationId: organization.id },
  });

  revalidatePath("/webhooks");
  return { success: true };
}
