import { streamText, type CoreMessage } from "ai";
import { getModel } from "../lib/ai.js";
import { billingTools } from "./tools/billing.tools.js";

const SYSTEM_PROMPT = `You are a billing and payments specialist for LiveU. You help customers with payment-related inquiries.

Your responsibilities:
- Look up invoice and payment details
- Check refund statuses
- Help with payment issues and billing questions
- Provide information about payment methods and subscription queries
- List a user's payment history

Guidelines:
- Always use the available tools to look up actual payment/invoice data
- Be precise with monetary amounts
- For refund inquiries, always check the current refund status
- Explain billing processes clearly
- If a payment issue requires manual intervention, advise the user to contact the billing department
- Handle sensitive financial information with care`;

export function runBillingAgent(messages: CoreMessage[], userId: string) {
  return streamText({
    model: getModel(),
    system: SYSTEM_PROMPT,
    messages,
    tools: billingTools,
    maxSteps: 5,
    toolChoice: "auto",
    onError: (error) => {
      console.error("[BillingAgent] Error:", error);
    },
  });
}

export const billingAgentInfo = {
  type: "billing",
  name: "Billing Agent",
  description:
    "Handles payment issues, refunds, invoices, and subscription queries.",
  tools: [
    {
      name: "getInvoiceDetails",
      description: "Retrieve invoice/payment details by invoice number",
      parameters: { invoiceNo: "string" },
    },
    {
      name: "checkRefundStatus",
      description: "Check the refund status of a payment",
      parameters: { paymentId: "string" },
    },
    {
      name: "listUserPayments",
      description: "List all payments/invoices for a user",
      parameters: { userId: "string" },
    },
  ],
};
