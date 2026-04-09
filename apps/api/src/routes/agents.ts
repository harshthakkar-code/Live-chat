import { Hono } from "hono";
import { agentService } from "../services/agent.service.js";

export const agentsRoute = new Hono()
  .get("/", (c) => {
    const agents = agentService.listAgents();
    return c.json({ success: true, data: agents });
  })
  .get("/:type/capabilities", (c) => {
    const type = c.req.param("type");
    const capabilities = agentService.getCapabilities(type);
    return c.json({ success: true, data: capabilities });
  });
