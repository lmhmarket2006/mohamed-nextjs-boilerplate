import prisma from "@/lib/database/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { getRequestMeta } from "@/lib/utils/request-meta";
import { getSession } from "@/lib/auth/session";

const SENSITIVE_KEYS = [
  "password",
  "token",
  "secret",
  "accessToken",
  "refreshToken",
  "authorization",
];

type AuditInput = {
  action: string;
  resource: string;
  resourceId?: string;
  oldValue?: unknown;
  newValue?: unknown;
  userId?: string | null;
  organizationId?: string | null;
};

function sanitizeValue(value: unknown): unknown {
  if (!value || typeof value !== "object") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((entry) => sanitizeValue(entry));
  }

  const sanitized: Record<string, unknown> = {};

  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (SENSITIVE_KEYS.some((sensitiveKey) => key.toLowerCase().includes(sensitiveKey))) {
      sanitized[key] = "[REDACTED]";
      continue;
    }

    sanitized[key] =
      entry && typeof entry === "object" ? sanitizeValue(entry) : entry;
  }

  return sanitized;
}

export async function createAuditLog(input: AuditInput) {
  const session = await getSession();
  const meta = await getRequestMeta();

  return prisma.auditLog.create({
    data: {
      userId: input.userId ?? session?.user.id ?? null,
      organizationId: input.organizationId ?? null,
      action: input.action,
      resource: input.resource,
      resourceId: input.resourceId,
      oldValue: input.oldValue
        ? (sanitizeValue(input.oldValue) as Prisma.InputJsonValue)
        : undefined,
      newValue: input.newValue
        ? (sanitizeValue(input.newValue) as Prisma.InputJsonValue)
        : undefined,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    },
  });
}

export async function logAuthEvent(
  action: "LOGIN_SUCCESS" | "LOGIN_FAILED" | "LOGOUT" | "REGISTER",
  details?: Record<string, unknown>,
) {
  return createAuditLog({
    action,
    resource: "auth",
    newValue: details,
  });
}
