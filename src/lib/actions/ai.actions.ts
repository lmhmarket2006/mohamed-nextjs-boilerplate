"use server";

import { requireUser } from "@/lib/auth/session";
import { requireActiveOrganization } from "@/lib/organizations";
import prisma from "@/lib/database/prisma";

export async function listAiConversations() {
  const user = await requireUser();

  return prisma.aiConversation.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    take: 20,
  });
}

export async function getAiConversation(id: string) {
  const user = await requireUser();

  return prisma.aiConversation.findFirst({
    where: { id, userId: user.id },
    include: {
      messages: { orderBy: { createdAt: "asc" } },
    },
  });
}

export async function createAiConversation(title?: string) {
  const user = await requireUser();
  const { organization } = await requireActiveOrganization();

  return prisma.aiConversation.create({
    data: {
      userId: user.id,
      organizationId: organization.id,
      title: title ?? "محادثة جديدة",
    },
  });
}

export async function saveAiMessage(input: {
  conversationId: string;
  role: "user" | "assistant";
  content: string;
}) {
  const user = await requireUser();

  const conversation = await prisma.aiConversation.findFirst({
    where: { id: input.conversationId, userId: user.id },
  });

  if (!conversation) {
    throw new Error("المحادثة غير موجودة");
  }

  await prisma.aiMessage.create({
    data: {
      conversationId: input.conversationId,
      role: input.role,
      content: input.content,
    },
  });

  await prisma.aiConversation.update({
    where: { id: input.conversationId },
    data: { updatedAt: new Date() },
  });
}
