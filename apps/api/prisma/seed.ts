import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Clean existing data
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const alice = await prisma.user.create({
    data: {
      id: "user_alice",
      email: "alice@example.com",
      name: "Alice Johnson",
    },
  });

  const bob = await prisma.user.create({
    data: {
      id: "user_bob",
      email: "bob@example.com",
      name: "Bob Smith",
    },
  });

  const carol = await prisma.user.create({
    data: {
      id: "user_carol",
      email: "carol@example.com",
      name: "Carol Williams",
    },
  });

  // Create orders for Alice
  await prisma.order.create({
    data: {
      id: "order_1001",
      userId: alice.id,
      status: "delivered",
      totalAmount: 149.99,
      trackingNo: "TRK-20250401-ABC",
      items: {
        create: [
          { product: "LiveU Solo Pro", quantity: 1, price: 129.99 },
          { product: "USB-C Cable", quantity: 2, price: 10.0 },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      id: "order_1002",
      userId: alice.id,
      status: "shipped",
      totalAmount: 299.0,
      trackingNo: "TRK-20250407-DEF",
      items: {
        create: [
          { product: "LiveU LU600 Encoder", quantity: 1, price: 299.0 },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      id: "order_1003",
      userId: alice.id,
      status: "processing",
      totalAmount: 59.99,
      items: {
        create: [
          { product: "LiveU Antenna Kit", quantity: 1, price: 59.99 },
        ],
      },
    },
  });

  // Orders for Bob
  await prisma.order.create({
    data: {
      id: "order_2001",
      userId: bob.id,
      status: "delivered",
      totalAmount: 499.0,
      trackingNo: "TRK-20250320-GHI",
      items: {
        create: [
          { product: "LiveU Solo HDMI", quantity: 1, price: 499.0 },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      id: "order_2002",
      userId: bob.id,
      status: "cancelled",
      totalAmount: 75.0,
      items: {
        create: [
          { product: "LiveU Mounting Bracket", quantity: 3, price: 25.0 },
        ],
      },
    },
  });

  // Orders for Carol
  await prisma.order.create({
    data: {
      id: "order_3001",
      userId: carol.id,
      status: "pending",
      totalAmount: 1299.0,
      items: {
        create: [
          { product: "LiveU LU800 Pro", quantity: 1, price: 1299.0 },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      id: "order_3002",
      userId: carol.id,
      status: "shipped",
      totalAmount: 189.98,
      trackingNo: "TRK-20250405-JKL",
      items: {
        create: [
          { product: "LiveU Battery Pack", quantity: 2, price: 79.99 },
          { product: "Carrying Case", quantity: 1, price: 30.0 },
        ],
      },
    },
  });

  // Payments
  await prisma.payment.createMany({
    data: [
      {
        id: "pay_001",
        userId: alice.id,
        amount: 149.99,
        status: "paid",
        method: "credit_card",
        invoiceNo: "INV-2025-001",
      },
      {
        id: "pay_002",
        userId: alice.id,
        amount: 299.0,
        status: "paid",
        method: "credit_card",
        invoiceNo: "INV-2025-002",
      },
      {
        id: "pay_003",
        userId: alice.id,
        amount: 59.99,
        status: "pending",
        method: "paypal",
        invoiceNo: "INV-2025-003",
      },
      {
        id: "pay_004",
        userId: bob.id,
        amount: 499.0,
        status: "paid",
        method: "bank_transfer",
        invoiceNo: "INV-2025-004",
      },
      {
        id: "pay_005",
        userId: bob.id,
        amount: 75.0,
        status: "refunded",
        method: "credit_card",
        invoiceNo: "INV-2025-005",
        refundStatus: "completed",
      },
      {
        id: "pay_006",
        userId: carol.id,
        amount: 1299.0,
        status: "pending",
        method: "credit_card",
        invoiceNo: "INV-2025-006",
      },
      {
        id: "pay_007",
        userId: carol.id,
        amount: 189.98,
        status: "paid",
        method: "paypal",
        invoiceNo: "INV-2025-007",
      },
      {
        id: "pay_008",
        userId: alice.id,
        amount: 129.99,
        status: "paid",
        method: "credit_card",
        invoiceNo: "INV-2025-008",
        refundStatus: "requested",
      },
    ],
  });

  // Sample conversations
  const conv1 = await prisma.conversation.create({
    data: {
      userId: alice.id,
      title: "Order tracking question",
      messages: {
        create: [
          {
            role: "user",
            content: "Hi, where is my order #order_1002?",
          },
          {
            role: "assistant",
            content:
              "Your order #order_1002 (LiveU LU600 Encoder) has been shipped and is on its way! The tracking number is TRK-20250407-DEF. Based on the carrier's estimate, it should arrive within 3-5 business days.",
            agentType: "order",
          },
        ],
      },
    },
  });

  await prisma.conversation.create({
    data: {
      userId: bob.id,
      title: "Refund inquiry",
      messages: {
        create: [
          {
            role: "user",
            content:
              "I cancelled order_2002. When will I get my refund?",
          },
          {
            role: "assistant",
            content:
              "I can see that your order #order_2002 was cancelled and a refund of $75.00 has been processed. The refund status shows as completed. It was originally charged to your credit card, so please allow 5-10 business days for the amount to appear back on your statement.",
            agentType: "billing",
          },
        ],
      },
    },
  });

  console.log("Database seeded successfully!");
  console.log(`  Users: ${await prisma.user.count()}`);
  console.log(`  Orders: ${await prisma.order.count()}`);
  console.log(`  Payments: ${await prisma.payment.count()}`);
  console.log(`  Conversations: ${await prisma.conversation.count()}`);
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
