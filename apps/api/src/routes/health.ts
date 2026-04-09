import { Hono } from "hono";

export const healthRoute = new Hono().get("/", (c) => {
  return c.json({
    success: true,
    data: {
      status: "ok",
      timestamp: new Date().toISOString(),
    },
  });
});
