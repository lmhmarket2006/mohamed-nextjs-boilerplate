"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import prisma from "@/lib/database/prisma";

export async function getNotifications() {
  const user = await requireUser();

  return prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

export async function getUnreadNotificationCount() {
  const user = await requireUser();

  return prisma.notification.count({
    where: { userId: user.id, read: false },
  });
}

export async function markNotificationRead(id: string) {
  const user = await requireUser();

  await prisma.notification.updateMany({
    where: { id, userId: user.id },
    data: { read: true },
  });

  revalidatePath("/notifications");
}

export async function markAllNotificationsRead() {
  const user = await requireUser();

  await prisma.notification.updateMany({
    where: { userId: user.id, read: false },
    data: { read: true },
  });

  revalidatePath("/notifications");
}
