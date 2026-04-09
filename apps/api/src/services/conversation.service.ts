import { prisma } from "../db/client.js";
import { NotFoundError } from "../lib/errors.js";

export class ConversationService {
  async listByUser(userId: string) {
    return prisma.conversation.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        createdAt: true,
        updatedAt: true,
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { content: true, role: true, createdAt: true },
        },
      },
    });
  }

  async getById(id: string) {
    const conversation = await prisma.conversation.findUnique({
      where: { id },
      include: {
        messages: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!conversation) {
      throw new NotFoundError("Conversation");
    }

    return conversation;
  }

  async create(userId: string, title?: string) {
    return prisma.conversation.create({
      data: { userId, title },
    });
  }

  async delete(id: string) {
    const exists = await prisma.conversation.findUnique({ where: { id } });
    if (!exists) {
      throw new NotFoundError("Conversation");
    }

    await prisma.conversation.delete({ where: { id } });
    return { deleted: true };
  }

  async addMessage(
    conversationId: string,
    data: {
      role: string;
      content: string;
      agentType?: string;
      metadata?: unknown;
    }
  ) {
    return prisma.message.create({
      data: {
        conversationId,
        role: data.role,
        content: data.content,
        agentType: data.agentType ?? null,
        metadata: data.metadata as any,
      },
    });
  }

  async getMessages(conversationId: string, limit = 20) {
    return prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: "asc" },
      take: limit,
    });
  }

  async updateTitle(id: string, title: string) {
    return prisma.conversation.update({
      where: { id },
      data: { title },
    });
  }
}

export const conversationService = new ConversationService();
