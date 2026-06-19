"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/database/prisma";
import { requirePermission } from "@/lib/auth/session";
import { createAuditLog } from "@/lib/logger/audit";
import { settingsFormSchema } from "@/lib/validations/settings.schema";

export async function getDashboardStats() {
  const [usersCount, activeSessions, auditCount] = await Promise.all([
    prisma.user.count(),
    prisma.session.count({
      where: {
        expiresAt: {
          gt: new Date(),
        },
      },
    }),
    prisma.auditLog.count(),
  ]);

  const recentLogs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  return {
    usersCount,
    activeSessions,
    auditCount,
    recentLogs,
  };
}

export async function updateSystemSettings(input: unknown) {
  await requirePermission("settings.edit");

  const values = settingsFormSchema.parse(input);

  await prisma.setting.upsert({
    where: { key: "app.name" },
    update: { value: values.appName },
    create: { key: "app.name", value: values.appName, group: "general" },
  });

  await prisma.setting.upsert({
    where: { key: "app.support_email" },
    update: { value: values.supportEmail },
    create: {
      key: "app.support_email",
      value: values.supportEmail,
      group: "general",
    },
  });

  await prisma.setting.upsert({
    where: { key: "app.maintenance_mode" },
    update: { value: values.maintenanceMode },
    create: {
      key: "app.maintenance_mode",
      value: values.maintenanceMode,
      group: "system",
    },
  });

  await createAuditLog({
    action: "SETTINGS_UPDATED",
    resource: "settings",
    newValue: values,
  });

  revalidatePath("/admin/settings");
  revalidatePath("/settings");

  return { success: true };
}

export async function getSystemSettings() {
  const settings = await prisma.setting.findMany({
    where: {
      key: {
        in: ["app.name", "app.support_email", "app.maintenance_mode"],
      },
    },
  });

  const map = Object.fromEntries(settings.map((setting) => [setting.key, setting.value]));

  return {
    appName: String(map["app.name"] ?? "My Application"),
    supportEmail: String(map["app.support_email"] ?? "support@example.com"),
    maintenanceMode: Boolean(map["app.maintenance_mode"] ?? false),
  };
}
