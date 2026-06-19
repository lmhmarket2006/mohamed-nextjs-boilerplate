import prisma from "@/lib/database/prisma";

type CreateNotificationInput = {
  userId: string;
  title: string;
  body: string;
  organizationId?: string;
  type?: string;
  href?: string;
};

export async function createNotification(input: CreateNotificationInput) {
  return prisma.notification.create({
    data: {
      userId: input.userId,
      organizationId: input.organizationId,
      title: input.title,
      body: input.body,
      type: input.type ?? "info",
      href: input.href,
    },
  });
}

export async function notifyOrganizationAdmins(input: {
  organizationId: string;
  title: string;
  body: string;
  href?: string;
}) {
  const admins = await prisma.organizationMember.findMany({
    where: {
      organizationId: input.organizationId,
      role: { in: ["OWNER", "ADMIN"] },
    },
    select: { userId: true },
  });

  await prisma.notification.createMany({
    data: admins.map((admin) => ({
      userId: admin.userId,
      organizationId: input.organizationId,
      title: input.title,
      body: input.body,
      href: input.href,
    })),
  });
}
