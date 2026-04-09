import { tool } from "ai";
import { z } from "zod";
import { prisma } from "../../db/client.js";

export const supportTools = {
  queryConversationHistory: tool({
    description:
      "Search the user's past conversation history for relevant context. Use this to find previous interactions, past issues, or recurring topics the user has discussed.",
    parameters: z.object({
      userId: z.string().describe("The user's ID"),
      query: z
        .string()
        .describe("A search keyword or topic to look for in past conversations"),
    }),
    execute: async ({ userId, query }) => {
      const messages = await prisma.message.findMany({
        where: {
          conversation: { userId },
          content: { contains: query, mode: "insensitive" },
        },
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          content: true,
          role: true,
          agentType: true,
          createdAt: true,
          conversation: { select: { title: true } },
        },
      });

      if (messages.length === 0) {
        return { found: false, message: "No matching conversation history found." };
      }

      return {
        found: true,
        results: messages.map((m) => ({
          conversationTitle: m.conversation.title,
          role: m.role,
          content: m.content,
          agentType: m.agentType,
          date: m.createdAt.toISOString(),
        })),
      };
    },
  }),
};
