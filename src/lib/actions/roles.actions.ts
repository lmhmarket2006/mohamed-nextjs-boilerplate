"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/database/prisma";
import { requirePermission } from "@/lib/auth/session";
import { createAuditLog } from "@/lib/logger/audit";
import { roleFormSchema } from "@/lib/validations/role.schema";

export async function getRoles() {
  await requirePermission("roles.view");

  return prisma.role.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      rolePermissions: {
        include: {
          permission: true,
        },
      },
      _count: {
        select: {
          userRoles: true,
        },
      },
    },
  });
}

export async function getRoleById(id: string) {
  await requirePermission("roles.view");

  return prisma.role.findUnique({
    where: { id },
    include: {
      rolePermissions: {
        include: {
          permission: true,
        },
      },
    },
  });
}

export async function getPermissions() {
  await requirePermission("permissions.view");

  return prisma.permission.findMany({
    orderBy: [{ resource: "asc" }, { action: "asc" }],
  });
}

export async function createRole(input: unknown) {
  await requirePermission("roles.create");

  const values = roleFormSchema.parse(input);

  const role = await prisma.role.create({
    data: {
      name: values.name,
      label: values.label,
      description: values.description,
      rolePermissions: {
        create: values.permissionIds.map((permissionId) => ({
          permissionId,
        })),
      },
    },
  });

  await createAuditLog({
    action: "ROLE_CREATED",
    resource: "roles",
    resourceId: role.id,
    newValue: values,
  });

  revalidatePath("/admin/roles");

  return role;
}

export async function updateRole(roleId: string, input: unknown) {
  await requirePermission("roles.edit");

  const values = roleFormSchema.parse(input);
  const existing = await prisma.role.findUnique({ where: { id: roleId } });

  if (!existing) {
    throw new Error("الدور غير موجود");
  }

  if (existing.isSystem && existing.name !== values.name) {
    throw new Error("لا يمكن تغيير اسم الدور النظامي");
  }

  await prisma.$transaction([
    prisma.role.update({
      where: { id: roleId },
      data: {
        label: values.label,
        description: values.description,
      },
    }),
    prisma.rolePermission.deleteMany({ where: { roleId } }),
    prisma.rolePermission.createMany({
      data: values.permissionIds.map((permissionId) => ({
        roleId,
        permissionId,
      })),
    }),
  ]);

  await createAuditLog({
    action: "ROLE_UPDATED",
    resource: "roles",
    resourceId: roleId,
    newValue: values,
  });

  revalidatePath("/admin/roles");
  revalidatePath(`/admin/roles/${roleId}`);

  return { success: true };
}

export async function getAuditLogs() {
  await requirePermission("audit_logs.view");

  return prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });
}
