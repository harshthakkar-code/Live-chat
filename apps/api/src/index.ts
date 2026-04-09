import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { errorHandler } from "./middleware/error-handler.js";
import { chatRoute } from "./routes/chat.js";
import { agentsRoute } from "./routes/agents.js";
import { healthRoute } from "./routes/health.js";

const app = new Hono()
  .use("*", logger())
  .use(
    "*",
    cors({
      origin: ["http://localhost:5173", "http://localhost:3000"],
      allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowHeaders: ["Content-Type", "x-user-id"],
    })
  )
  .onError(errorHandler);

const routes = app
  .route("/api/health", healthRoute)
  .route("/api/agents", agentsRoute)
  .route("/api/chat", chatRoute);

export type AppType = typeof routes;

const port = Number(process.env.PORT) || 3001;

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`LiveU Support API running on http://localhost:${info.port}`);
});
