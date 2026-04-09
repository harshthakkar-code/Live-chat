import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { chatService } from "../services/chat.service.js";
import { conversationService } from "../services/conversation.service.js";
import { rateLimiter } from "../middleware/rate-limiter.js";

const messageSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string().min(1),
  userId: z.string().min(1),
});

export const chatRoute = new Hono()
  .post("/messages", rateLimiter, zValidator("json", messageSchema), async (c) => {
    const body = c.req.valid("json");

    const { result, conversationId, classification, isNewConversation } =
      await chatService.processMessage(body);

    return streamSSE(c, async (stream) => {
      // Send metadata event
      await stream.writeSSE({
        event: "metadata",
        data: JSON.stringify({
          conversationId,
          agentType: classification.intent,
          confidence: classification.confidence,
          reasoning: classification.reasoning,
        }),
      });

      await stream.writeSSE({
        event: "status",
        data: JSON.stringify({ status: "typing", agentType: classification.intent }),
      });

      let fullText = "";

      for await (const chunk of result.textStream) {
        fullText += chunk;
        await stream.writeSSE({
          event: "text-delta",
          data: JSON.stringify({ delta: chunk }),
        });
      }

      await chatService.finalizeResponse(
        conversationId,
        fullText,
        classification.intent,
        isNewConversation
      );

      await stream.writeSSE({
        event: "done",
        data: JSON.stringify({
          conversationId,
          agentType: classification.intent,
          fullText,
        }),
      });
    });
  })
  .get("/conversations", async (c) => {
    const userId = c.req.query("userId");
    if (!userId) {
      return c.json(
        { success: false, error: { message: "userId query param required", code: "VALIDATION_ERROR" } },
        400
      );
    }

    const conversations = await conversationService.listByUser(userId);
    return c.json({ success: true, data: conversations });
  })
  .get("/conversations/:id", async (c) => {
    const id = c.req.param("id");
    const conversation = await conversationService.getById(id);
    return c.json({ success: true, data: conversation });
  })
  .delete("/conversations/:id", async (c) => {
    const id = c.req.param("id");
    await conversationService.delete(id);
    return c.json({ success: true, data: { deleted: true } });
  });
