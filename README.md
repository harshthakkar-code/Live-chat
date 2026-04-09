# LiveU AI Customer Support System

A fullstack AI-powered customer support system featuring a multi-agent architecture with intelligent routing. Built with Hono, React, Prisma, and the Vercel AI SDK in a Turborepo monorepo.

## Architecture

### Multi-Agent System

- **Router Agent** — Classifies incoming queries by intent (support / order / billing) and delegates to the appropriate specialist agent.
- **Support Agent** — Handles general inquiries, FAQs, and troubleshooting. Tools: `queryConversationHistory`.
- **Order Agent** — Manages order status, tracking, and modifications. Tools: `fetchOrderDetails`, `checkDeliveryStatus`, `listUserOrders`.
- **Billing Agent** — Handles payments, invoices, and refunds. Tools: `getInvoiceDetails`, `checkRefundStatus`, `listUserPayments`.

### Tech Stack

| Layer     | Technology                          |
| --------- | ----------------------------------- |
| Frontend  | React 19, Vite, Tailwind CSS        |
| Backend   | Hono (Node.js)                      |
| Database  | PostgreSQL (Neon)                   |
| ORM       | Prisma                              |
| AI        | Vercel AI SDK, configurable provider |
| Monorepo  | Turborepo + npm workspaces          |

### Project Structure

```
liveu-support/
├── apps/
│   ├── api/          # Hono backend (controller-service pattern)
│   │   ├── src/
│   │   │   ├── agents/       # Multi-agent system + tools
│   │   │   ├── routes/       # API route controllers
│   │   │   ├── services/     # Business logic
│   │   │   ├── middleware/    # Error handler, rate limiter
│   │   │   └── lib/          # AI config, error classes
│   │   └── prisma/           # Schema + seed
│   └── web/          # React frontend
│       └── src/
│           ├── components/   # Chat UI components
│           ├── hooks/        # useChat, useConversations
│           └── lib/          # API client
├── packages/
│   └── shared/       # Shared types + Hono RPC type export
└── turbo.json
```

## Setup

### Prerequisites

- Node.js 18+
- npm 9+
- A PostgreSQL database (Neon, Supabase, or local)
- An AI provider API key (OpenAI, Anthropic, or Google)

### Installation

```bash
# Clone and install
cd liveu-support
npm install

# Configure environment
cp .env.example .env
# Edit .env with your DATABASE_URL and API key

# Push schema to database
npm run db:push

# Generate Prisma client
npm run db:generate

# Seed with sample data
npm run db:seed
```

### Development

```bash
npm run dev
```

This starts both the API (port 3001) and frontend (port 5173) concurrently via Turborepo.

### API Routes

```
/api
├── /chat
│   ├── POST /messages                  # Send message (SSE streaming response)
│   ├── GET /conversations?userId=...   # List user conversations
│   ├── GET /conversations/:id          # Get conversation with messages
│   └── DELETE /conversations/:id       # Delete conversation
├── /agents
│   ├── GET /                           # List available agents
│   └── GET /:type/capabilities         # Agent capabilities + tools
└── /health                             # Health check
```

### Environment Variables

| Variable                        | Required | Description              |
| ------------------------------- | -------- | ------------------------ |
| `DATABASE_URL`                  | Yes      | PostgreSQL connection    |
| `OPENAI_API_KEY`                | *        | OpenAI API key           |
| `ANTHROPIC_API_KEY`             | *        | Anthropic API key        |
| `GOOGLE_GENERATIVE_AI_API_KEY`  | *        | Google AI API key        |

\* At least one AI provider key is required.

## Features

- **Streaming SSE responses** with real-time typing indicators
- **Intent classification** with confidence scores and reasoning
- **Conversation persistence** across messages
- **Agent-specific tools** querying real database data
- **Rate limiting** (20 req/min per user)
- **Global error handling** middleware
- **Hono RPC** type export for end-to-end type safety
