"use server";

import { revalidatePath } from "next/cache";
import type { KitType } from "@/generated/prisma/client";
import { kitCatalog } from "@/kits";
import { requireActiveOrganization } from "@/lib/organizations";
import { createAuditLog } from "@/lib/logger/audit";
import prisma from "@/lib/database/prisma";

export async function getKitsOverview() {
  const { organization } = await requireActiveOrganization();

  const enabled = await prisma.kitModule.findMany({
    where: { organizationId: organization.id, enabled: true },
  });

  const enabledTypes = new Set(enabled.map((entry) => entry.kitType));

  return {
    catalog: kitCatalog,
    enabledTypes: [...enabledTypes],
  };
}

export async function toggleKit(kitType: KitType, enabled: boolean) {
  const { organization, membership } = await requireActiveOrganization();

  if (membership.role !== "OWNER" && membership.role !== "ADMIN") {
    throw new Error("غير مصرح");
  }

  await prisma.kitModule.upsert({
    where: {
      organizationId_kitType: {
        organizationId: organization.id,
        kitType,
      },
    },
    update: { enabled },
    create: {
      organizationId: organization.id,
      kitType,
      enabled,
    },
  });

  await createAuditLog({
    action: enabled ? "KIT_ENABLED" : "KIT_DISABLED",
    resource: "kit_module",
    resourceId: kitType,
    organizationId: organization.id,
  });

  revalidatePath("/kits");
  return { success: true };
}
