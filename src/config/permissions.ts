export const defaultRoles = [
  "SUPER_ADMIN",
  "ADMIN",
  "MANAGER",
  "EMPLOYEE",
  "USER",
] as const;

export type DefaultRole = (typeof defaultRoles)[number];

export const permissionActions = [
  "view",
  "create",
  "edit",
  "delete",
  "print",
  "export",
  "approve",
  "manage",
] as const;

export type PermissionAction = (typeof permissionActions)[number];

export const permissionResources = [
  "users",
  "roles",
  "permissions",
  "settings",
  "reports",
  "audit_logs",
] as const;

export type PermissionResource = (typeof permissionResources)[number];

export type PermissionKey = `${PermissionResource}.${PermissionAction}`;

export const defaultPermissions: PermissionKey[] = [
  "users.view",
  "users.create",
  "users.edit",
  "users.delete",
  "users.export",
  "roles.view",
  "roles.create",
  "roles.edit",
  "roles.delete",
  "permissions.view",
  "permissions.manage",
  "settings.view",
  "settings.edit",
  "reports.view",
  "reports.print",
  "reports.export",
  "audit_logs.view",
];
