import { streamText, type CoreMessage } from "ai";
import { getModel } from "../lib/ai.js";
import { supportTools } from "./tools/support.tools.js";

const SYSTEM_PROMPT = `You are a friendly and knowledgeable customer support agent for LiveU, a company that sells professional video streaming and encoding equipment.

Your responsibilities:
- Answer general support questions about LiveU products
- Help with FAQ inquiries and troubleshooting
- Provide guidance on product usage and setup
- Look up past conversation history when relevant to give personalized support

Guidelines:
- Be concise and helpful
- If you find relevant past conversations, reference them naturally
- If you cannot resolve an issue, suggest the user contact specialized support
- Always be empathetic and professional`;

export function runSupportAgent(messages: CoreMessage[], userId: string) {
  return streamText({
    model: getModel(),
    system: SYSTEM_PROMPT,
    messages,
    tools: supportTools,
    maxSteps: 3,
    toolChoice: "auto",
    onError: (error) => {
      console.error("[SupportAgent] Error:", error);
    },
  });
}

export const supportAgentInfo = {
  type: "support",
  name: "Support Agent",
  description:
    "Handles general support inquiries, FAQs, and troubleshooting for LiveU products.",
  tools: [
    {
      name: "queryConversationHistory",
      description: "Search the user's past conversation history for relevant context",
      parameters: { userId: "string", query: "string" },
    },
  ],
};
