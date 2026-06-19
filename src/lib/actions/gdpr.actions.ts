"use server";

import { revalidatePath } from "next/cache";
import { requireUser, requireAdmin } from "@/lib/auth/session";
import { createAuditLog } from "@/lib/logger/audit";
import prisma from "@/lib/database/prisma";

export async function requestDataExport() {
  const user = await requireUser();

  const request = await prisma.dataExportRequest.create({
    data: {
      userId: user.id,
      status: "completed",
      fileUrl: `/api/gdpr/export?userId=${user.id}`,
    },
  });

  await createAuditLog({
    action: "GDPR_EXPORT_REQUESTED",
    resource: "data_export_request",
    resourceId: request.id,
    userId: user.id,
  });

  revalidatePath("/profile");
  return request;
}

export async function deleteMyAccount() {
  const user = await requireUser();

  await createAuditLog({
    action: "GDPR_DELETE_REQUESTED",
    resource: "user",
    resourceId: user.id,
    userId: user.id,
  });

  await prisma.user.delete({ where: { id: user.id } });
  return { success: true };
}

export async function exportAuditLogsCsv() {
  await requireAdmin();

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 1000,
    include: {
      user: { select: { email: true, name: true } },
    },
  });

  const header = "id,action,resource,user,createdAt\n";
  const rows = logs
    .map((log) =>
      [
        log.id,
        log.action,
        log.resource,
        log.user?.email ?? "",
        log.createdAt.toISOString(),
      ].join(","),
    )
    .join("\n");

  return header + rows;
}

export async function startImpersonation(userId: string) {
  await requireAdmin();

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) {
    throw new Error("المستخدم غير موجود");
  }

  await createAuditLog({
    action: "IMPERSONATION_STARTED",
    resource: "user",
    resourceId: userId,
    newValue: { email: target.email },
  });

  return { userId: target.id, email: target.email, name: target.name };
}
