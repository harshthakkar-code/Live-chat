import { tool } from "ai";
import { z } from "zod";
import { prisma } from "../../db/client.js";

export const orderTools = {
  fetchOrderDetails: tool({
    description:
      "Fetch detailed information about a specific order including items, status, and total amount. Use this when the user asks about an order.",
    parameters: z.object({
      orderId: z.string().describe("The order ID to look up (e.g. order_1001)"),
    }),
    execute: async ({ orderId }) => {
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
          items: true,
          user: { select: { name: true, email: true } },
        },
      });

      if (!order) {
        return { found: false, message: `Order ${orderId} not found.` };
      }

      return {
        found: true,
        order: {
          id: order.id,
          status: order.status,
          totalAmount: Number(order.totalAmount),
          trackingNo: order.trackingNo,
          customerName: order.user.name,
          items: order.items.map((i) => ({
            product: i.product,
            quantity: i.quantity,
            price: Number(i.price),
          })),
          createdAt: order.createdAt.toISOString(),
          updatedAt: order.updatedAt.toISOString(),
        },
      };
    },
  }),

  checkDeliveryStatus: tool({
    description:
      "Check the delivery/shipping status of an order including tracking number and estimated delivery. Use this when the user asks where their order is or about tracking.",
    parameters: z.object({
      orderId: z.string().describe("The order ID to check delivery status for"),
    }),
    execute: async ({ orderId }) => {
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        select: {
          id: true,
          status: true,
          trackingNo: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      if (!order) {
        return { found: false, message: `Order ${orderId} not found.` };
      }

      const statusMessages: Record<string, string> = {
        pending: "Your order is pending and has not been processed yet.",
        processing: "Your order is being prepared and will be shipped soon.",
        shipped:
          "Your order has been shipped and is on its way. Estimated delivery is 3-5 business days from the ship date.",
        delivered: "Your order has been delivered.",
        cancelled: "This order was cancelled.",
      };

      return {
        found: true,
        delivery: {
          orderId: order.id,
          status: order.status,
          trackingNo: order.trackingNo,
          statusMessage: statusMessages[order.status] ?? "Status unknown.",
          lastUpdated: order.updatedAt.toISOString(),
        },
      };
    },
  }),

  listUserOrders: tool({
    description:
      "List all orders for a specific user. Use this when the user asks about their orders without specifying a particular order ID.",
    parameters: z.object({
      userId: z.string().describe("The user's ID"),
    }),
    execute: async ({ userId }) => {
      const orders = await prisma.order.findMany({
        where: { userId },
        include: { items: true },
        orderBy: { createdAt: "desc" },
      });

      if (orders.length === 0) {
        return { found: false, message: "No orders found for this user." };
      }

      return {
        found: true,
        orders: orders.map((o) => ({
          id: o.id,
          status: o.status,
          totalAmount: Number(o.totalAmount),
          trackingNo: o.trackingNo,
          itemCount: o.items.length,
          items: o.items.map((i) => i.product),
          createdAt: o.createdAt.toISOString(),
        })),
      };
    },
  }),
};
