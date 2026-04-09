import { streamText, type CoreMessage } from "ai";
import { getModel } from "../lib/ai.js";
import { orderTools } from "./tools/order.tools.js";

const SYSTEM_PROMPT = `You are an order management specialist for LiveU. You help customers with everything related to their orders.

Your responsibilities:
- Look up order details and status
- Check delivery and shipping status
- Provide tracking information
- Help with order modifications and cancellations
- List a user's orders when they ask generally

Guidelines:
- Always use the available tools to look up real order data before responding
- Present order information in a clear, organized way
- If an order is not found, ask the user to double-check the order ID
- For cancellation or modification requests, provide the current status and explain the process
- Be proactive — if the user mentions an order, fetch the details automatically`;

export function runOrderAgent(messages: CoreMessage[], userId: string) {
  return streamText({
    model: getModel(),
    system: SYSTEM_PROMPT,
    messages,
    tools: orderTools,
    maxSteps: 5,
    toolChoice: "auto",
    onError: (error) => {
      console.error("[OrderAgent] Error:", error);
    },
  });
}

export const orderAgentInfo = {
  type: "order",
  name: "Order Agent",
  description:
    "Handles order status, tracking, modifications, and cancellations.",
  tools: [
    {
      name: "fetchOrderDetails",
      description: "Fetch detailed information about a specific order",
      parameters: { orderId: "string" },
    },
    {
      name: "checkDeliveryStatus",
      description: "Check the delivery/shipping status including tracking",
      parameters: { orderId: "string" },
    },
    {
      name: "listUserOrders",
      description: "List all orders for a user",
      parameters: { userId: "string" },
    },
  ],
};
