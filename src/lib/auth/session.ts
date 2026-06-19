import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/database/prisma";
import {
  getUserPermissions,
  hasPermission as checkPermission,
} from "@/lib/permissions";
import type { DefaultRole, PermissionKey } from "@/config/permissions";

export async function getSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function getCurrentUser() {
  const session = await getSession();

  if (!session?.user) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      userRoles: {
        include: {
          role: true,
        },
      },
    },
  });

  if (!user) {
    return null;
  }

  const permissions = await getUserPermissions(user.id);
  const roles = user.userRoles.map((entry) => entry.role.name as DefaultRole);

  return {
    ...user,
    roles,
    permissions,
    session,
  };
}

export async function requireUser(redirectTo = "/login") {
  const user = await getCurrentUser();

  if (!user) {
    redirect(redirectTo);
  }

  return user;
}

export async function requireRole(role: DefaultRole | DefaultRole[], redirectTo = "/403") {
  const user = await requireUser();
  const allowedRoles = Array.isArray(role) ? role : [role];
  const hasRole = user.roles.some((entry) => allowedRoles.includes(entry));

  if (!hasRole) {
    redirect(redirectTo);
  }

  return user;
}

export async function requireAdmin() {
  return requireRole(["SUPER_ADMIN", "ADMIN"]);
}

export async function hasPermission(permission: PermissionKey, userId?: string) {
  const user = userId ? null : await getCurrentUser();
  const resolvedUserId = userId ?? user?.id;

  if (!resolvedUserId) {
    return false;
  }

  return checkPermission(resolvedUserId, permission);
}

export async function requirePermission(permission: PermissionKey, redirectTo = "/403") {
  const user = await requireUser();
  const allowed = await checkPermission(user.id, permission);

  if (!allowed) {
    redirect(redirectTo);
  }

  return user;
}
