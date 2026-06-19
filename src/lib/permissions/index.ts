import prisma from "@/lib/database/prisma";
import type { PermissionKey } from "@/config/permissions";

async function getUserRoleNames(userId: string) {
  const assignments = await prisma.userRole.findMany({
    where: { userId },
    include: { role: true },
  });

  return assignments.map((entry) => entry.role.name);
}

export async function getUserPermissions(userId: string): Promise<PermissionKey[]> {
  const roleNames = await getUserRoleNames(userId);

  if (roleNames.includes("SUPER_ADMIN")) {
    return ["users.manage", "roles.manage", "permissions.manage"] as PermissionKey[];
  }

  const assignments = await prisma.userRole.findMany({
    where: { userId },
    include: {
      role: {
        include: {
          rolePermissions: {
            include: {
              permission: true,
            },
          },
        },
      },
    },
  });

  const permissions = new Set<PermissionKey>();

  for (const assignment of assignments) {
    for (const rolePermission of assignment.role.rolePermissions) {
      permissions.add(rolePermission.permission.key as PermissionKey);
    }
  }

  return [...permissions];
}

export async function hasPermission(userId: string, permission: PermissionKey) {
  const roleNames = await getUserRoleNames(userId);

  if (roleNames.includes("SUPER_ADMIN")) {
    return true;
  }

  const permissionRecord = await prisma.permission.findUnique({
    where: { key: permission },
    select: { id: true },
  });

  if (!permissionRecord) {
    return false;
  }

  const assignment = await prisma.userRole.findFirst({
    where: {
      userId,
      role: {
        rolePermissions: {
          some: {
            permissionId: permissionRecord.id,
          },
        },
      },
    },
  });

  return Boolean(assignment);
}

export async function hasAnyAdminAccess(userId: string) {
  const roles = await getUserRoleNames(userId);
  return roles.some((role) => ["SUPER_ADMIN", "ADMIN", "MANAGER"].includes(role));
}
