"use server";

import { hashPassword } from "better-auth/crypto";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/database/prisma";
import { requirePermission } from "@/lib/auth/session";
import { createAuditLog } from "@/lib/logger/audit";
import { userFormSchema } from "@/lib/validations/user.schema";

const DEFAULT_USER_PASSWORD = "ChangeThisPassword123";

export async function getUsers() {
  await requirePermission("users.view");

  return prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      userRoles: {
        include: {
          role: true,
        },
      },
    },
  });
}

export async function getUserById(id: string) {
  await requirePermission("users.view");

  return prisma.user.findUnique({
    where: { id },
    include: {
      userRoles: {
        include: {
          role: true,
        },
      },
    },
  });
}

export async function updateUserRoles(userId: string, input: unknown) {
  await requirePermission("users.edit");

  const values = userFormSchema.parse(input);
  const existing = await prisma.user.findUnique({ where: { id: userId } });

  if (!existing) {
    throw new Error("المستخدم غير موجود");
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: {
        name: values.name,
        email: values.email,
      },
    }),
    prisma.userRole.deleteMany({ where: { userId } }),
    prisma.userRole.createMany({
      data: values.roleIds.map((roleId) => ({
        userId,
        roleId,
      })),
    }),
  ]);

  await createAuditLog({
    action: "USER_UPDATED",
    resource: "users",
    resourceId: userId,
    newValue: values,
  });

  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${userId}`);

  return { success: true };
}

export async function deleteUser(userId: string) {
  await requirePermission("users.delete");

  const existing = await prisma.user.findUnique({ where: { id: userId } });

  if (!existing) {
    throw new Error("المستخدم غير موجود");
  }

  await prisma.user.delete({ where: { id: userId } });

  await createAuditLog({
    action: "USER_DELETED",
    resource: "users",
    resourceId: userId,
    oldValue: { email: existing.email, name: existing.name },
  });

  revalidatePath("/admin/users");

  return { success: true };
}

export async function createUser(input: unknown) {
  await requirePermission("users.create");

  const values = userFormSchema.parse(input);
  const existing = await prisma.user.findUnique({
    where: { email: values.email },
  });

  if (existing) {
    throw new Error("البريد الإلكتروني مستخدم بالفعل");
  }

  const userId = crypto.randomUUID();
  const hashedPassword = await hashPassword(DEFAULT_USER_PASSWORD);

  const user = await prisma.user.create({
    data: {
      id: userId,
      name: values.name,
      email: values.email,
      emailVerified: true,
      accounts: {
        create: {
          id: crypto.randomUUID(),
          accountId: userId,
          providerId: "credential",
          password: hashedPassword,
        },
      },
      userRoles: {
        create: values.roleIds.map((roleId) => ({ roleId })),
      },
    },
  });

  await createAuditLog({
    action: "USER_CREATED",
    resource: "users",
    resourceId: user.id,
    newValue: {
      name: values.name,
      email: values.email,
      roleIds: values.roleIds,
    },
  });

  revalidatePath("/admin/users");

  return user;
}
