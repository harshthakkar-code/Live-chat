import { tool } from "ai";
import { z } from "zod";
import { prisma } from "../../db/client.js";

export const billingTools = {
  getInvoiceDetails: tool({
    description:
      "Retrieve invoice/payment details by invoice number. Use this when the user asks about a specific invoice or payment.",
    parameters: z.object({
      invoiceNo: z
        .string()
        .describe("The invoice number (e.g. INV-2025-001)"),
    }),
    execute: async ({ invoiceNo }) => {
      const payment = await prisma.payment.findUnique({
        where: { invoiceNo },
        include: { user: { select: { name: true, email: true } } },
      });

      if (!payment) {
        return { found: false, message: `Invoice ${invoiceNo} not found.` };
      }

      return {
        found: true,
        invoice: {
          invoiceNo: payment.invoiceNo,
          amount: Number(payment.amount),
          status: payment.status,
          method: payment.method,
          customerName: payment.user.name,
          refundStatus: payment.refundStatus,
          createdAt: payment.createdAt.toISOString(),
        },
      };
    },
  }),

  checkRefundStatus: tool({
    description:
      "Check the refund status of a payment. Use this when the user asks about a refund they requested.",
    parameters: z.object({
      paymentId: z.string().describe("The payment ID to check refund status for"),
    }),
    execute: async ({ paymentId }) => {
      const payment = await prisma.payment.findUnique({
        where: { id: paymentId },
        select: {
          id: true,
          invoiceNo: true,
          amount: true,
          status: true,
          refundStatus: true,
          method: true,
        },
      });

      if (!payment) {
        return { found: false, message: `Payment ${paymentId} not found.` };
      }

      if (!payment.refundStatus) {
        return {
          found: true,
          refund: {
            paymentId: payment.id,
            invoiceNo: payment.invoiceNo,
            message: "No refund has been requested for this payment.",
          },
        };
      }

      const refundMessages: Record<string, string> = {
        requested:
          "Your refund request has been received and is awaiting review. Please allow 1-2 business days.",
        processing:
          "Your refund is currently being processed. The amount will be returned to your original payment method within 5-7 business days.",
        completed:
          "Your refund has been completed. The amount has been returned to your original payment method.",
      };

      return {
        found: true,
        refund: {
          paymentId: payment.id,
          invoiceNo: payment.invoiceNo,
          amount: Number(payment.amount),
          refundStatus: payment.refundStatus,
          originalMethod: payment.method,
          message: refundMessages[payment.refundStatus] ?? "Status unknown.",
        },
      };
    },
  }),

  listUserPayments: tool({
    description:
      "List all payments/invoices for a specific user. Use this when the user asks about their billing history or payments.",
    parameters: z.object({
      userId: z.string().describe("The user's ID"),
    }),
    execute: async ({ userId }) => {
      const payments = await prisma.payment.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
      });

      if (payments.length === 0) {
        return { found: false, message: "No payments found for this user." };
      }

      return {
        found: true,
        payments: payments.map((p) => ({
          id: p.id,
          invoiceNo: p.invoiceNo,
          amount: Number(p.amount),
          status: p.status,
          method: p.method,
          refundStatus: p.refundStatus,
          createdAt: p.createdAt.toISOString(),
        })),
      };
    },
  }),
};
