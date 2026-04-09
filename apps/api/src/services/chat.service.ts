import type { CoreMessage } from "ai";
import { conversationService } from "./conversation.service.js";
import { classifyIntent, delegateToAgent } from "../agents/router.agent.js";
import { prisma } from "../db/client.js";
import { ValidationError } from "../lib/errors.js";

export class ChatService {
  async processMessage(params: {
    conversationId?: string;
    message: string;
    userId: string;
  }) {
    const { message, userId } = params;

    if (!message.trim()) {
      throw new ValidationError("Message cannot be empty");
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new ValidationError(`User ${userId} not found`);
    }

    let conversationId = params.conversationId;
    let isNew = false;

    if (!conversationId) {
      const conv = await conversationService.create(userId);
      conversationId = conv.id;
      isNew = true;
    }

    await conversationService.addMessage(conversationId, {
      role: "user",
      content: message,
    });

    const history = await conversationService.getMessages(conversationId, 20);

    const coreMessages: CoreMessage[] = history.map((m) => ({
      role: m.role as "user" | "assistant" | "system",
      content: m.content,
    }));

    const classification = await classifyIntent(coreMessages);

    const contextMessages: CoreMessage[] = [
      {
        role: "system" as const,
        content: `You are assisting ${user.name} (ID: ${userId}). Always use the userId "${userId}" when calling tools that require it. Be helpful, concise, and reference specific data from tools when available.`,
      },
      ...coreMessages,
    ];

    const result = delegateToAgent(
      classification.intent,
      contextMessages,
      userId
    );

    return {
      result,
      conversationId,
      classification,
      isNewConversation: isNew,
    };
  }

  async finalizeResponse(
    conversationId: string,
    fullText: string,
    agentType: string,
    isNewConversation: boolean
  ) {
    await conversationService.addMessage(conversationId, {
      role: "assistant",
      content: fullText,
      agentType,
    });

    if (isNewConversation && fullText.length > 0) {
      const title =
        fullText.length > 60 ? fullText.substring(0, 57) + "..." : fullText;
      await conversationService.updateTitle(conversationId, title);
    }
  }
}

export const chatService = new ChatService();
