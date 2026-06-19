import "dotenv/config";
import { hashPassword } from "better-auth/crypto";
import {
  defaultPermissions,
  defaultRoles,
  permissionActions,
  permissionResources,
} from "../src/config/permissions";
import prisma from "../src/lib/database/prisma";
import { createDefaultOrganization } from "../src/lib/organizations";

const roleLabels: Record<(typeof defaultRoles)[number], string> = {
  SUPER_ADMIN: "مدير عام",
  ADMIN: "مدير",
  MANAGER: "مشرف",
  EMPLOYEE: "موظف",
  USER: "مستخدم",
};

const rolePermissionMap: Record<(typeof defaultRoles)[number], string[]> = {
  SUPER_ADMIN: defaultPermissions,
  ADMIN: defaultPermissions.filter((key) => !key.startsWith("permissions.manage")),
  MANAGER: defaultPermissions.filter(
    (key) =>
      key.startsWith("users.") ||
      key.startsWith("reports.") ||
      key.startsWith("audit_logs.view") ||
      key.startsWith("settings.view"),
  ),
  EMPLOYEE: ["users.view", "reports.view", "settings.view"],
  USER: ["settings.view"],
};

async function seedPermissions() {
  const permissions = [];

  for (const resource of permissionResources) {
    for (const action of permissionActions) {
      const key = `${resource}.${action}`;
      if (!defaultPermissions.includes(key as (typeof defaultPermissions)[number])) {
        continue;
      }

      permissions.push(
        prisma.permission.upsert({
          where: { key },
          update: {},
          create: {
            key,
            resource,
            action,
            description: `${action} ${resource}`,
          },
        }),
      );
    }
  }

  await Promise.all(permissions);
}

async function seedRoles() {
  const permissions = await prisma.permission.findMany();
  const permissionByKey = new Map(permissions.map((entry) => [entry.key, entry.id]));

  for (const roleName of defaultRoles) {
    const role = await prisma.role.upsert({
      where: { name: roleName },
      update: {
        label: roleLabels[roleName],
      },
      create: {
        name: roleName,
        label: roleLabels[roleName],
        description: `الدور الافتراضي ${roleName}`,
        isSystem: true,
      },
    });

    const allowedKeys = rolePermissionMap[roleName];
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({
      data: allowedKeys
        .map((key) => permissionByKey.get(key))
        .filter(Boolean)
        .map((permissionId) => ({
          roleId: role.id,
          permissionId: permissionId!,
        })),
      skipDuplicates: true,
    });
  }
}

async function seedAdminUser() {
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@example.com";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "ChangeThisPassword123";
  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });

  if (existing) {
    return existing;
  }

  const superAdminRole = await prisma.role.findUnique({
    where: { name: "SUPER_ADMIN" },
  });

  if (!superAdminRole) {
    throw new Error("SUPER_ADMIN role not found");
  }

  const userId = crypto.randomUUID();
  const hashedPassword = await hashPassword(adminPassword);

  const user = await prisma.user.create({
    data: {
      id: userId,
      name: "Super Admin",
      email: adminEmail,
      emailVerified: true,
      onboardingCompleted: true,
      accounts: {
        create: {
          id: crypto.randomUUID(),
          accountId: userId,
          providerId: "credential",
          password: hashedPassword,
        },
      },
      userRoles: {
        create: {
          roleId: superAdminRole.id,
        },
      },
    },
  });

  await createDefaultOrganization(user.id, user.name);

  return user;
}

async function seedSettings() {
  await prisma.setting.upsert({
    where: { key: "app.name" },
    update: {},
    create: {
      key: "app.name",
      value: process.env.NEXT_PUBLIC_APP_NAME ?? "My Application",
      group: "general",
    },
  });

  await prisma.setting.upsert({
    where: { key: "app.support_email" },
    update: {},
    create: {
      key: "app.support_email",
      value: process.env.ADMIN_EMAIL ?? "admin@example.com",
      group: "general",
    },
  });

  await prisma.setting.upsert({
    where: { key: "app.maintenance_mode" },
    update: {},
    create: {
      key: "app.maintenance_mode",
      value: false,
      group: "system",
    },
  });
}

async function main() {
  await seedPermissions();
  await seedRoles();
  await seedSettings();
  const admin = await seedAdminUser();

  console.info(`Seed completed. Admin user: ${admin.email}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
