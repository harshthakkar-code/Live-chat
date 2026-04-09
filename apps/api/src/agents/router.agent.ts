import { generateObject, type CoreMessage } from "ai";
import { z } from "zod";
import { getModel } from "../lib/ai.js";
import { runSupportAgent } from "./support.agent.js";
import { runOrderAgent } from "./order.agent.js";
import { runBillingAgent } from "./billing.agent.js";

const classificationSchema = z.object({
  intent: z
    .enum(["support", "order", "billing", "general"])
    .describe("The classified intent of the user's message"),
  confidence: z
    .number()
    .min(0)
    .max(1)
    .describe("Confidence score between 0 and 1"),
  reasoning: z
    .string()
    .describe("Brief explanation of why this intent was chosen"),
});

export type IntentClassification = z.infer<typeof classificationSchema>;

const ROUTER_SYSTEM_PROMPT = `You are an intent classification router for a customer support system. Analyze the user's message and classify it into one of these categories:

- "support": General support questions, FAQs, product help, troubleshooting, setup guidance, how-to questions
- "order": Questions about orders, order status, tracking, shipping, delivery, modifications, cancellations
- "billing": Questions about payments, invoices, refunds, charges, subscriptions, billing history
- "general": Greetings, small talk, or messages that don't clearly fit the above categories

Consider the full conversation history for context. If a user follows up on a previous topic, classify based on that topic.`;

export async function classifyIntent(
  messages: CoreMessage[]
): Promise<IntentClassification> {
  const { object } = await generateObject({
    model: getModel(),
    schema: classificationSchema,
    system: ROUTER_SYSTEM_PROMPT,
    messages,
  });

  return object;
}

export function delegateToAgent(
  intent: string,
  messages: CoreMessage[],
  userId: string
) {
  switch (intent) {
    case "order":
      return runOrderAgent(messages, userId);
    case "billing":
      return runBillingAgent(messages, userId);
    case "support":
      return runSupportAgent(messages, userId);
    default:
      return runSupportAgent(messages, userId);
  }
}
