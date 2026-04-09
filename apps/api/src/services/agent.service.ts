import { supportAgentInfo } from "../agents/support.agent.js";
import { orderAgentInfo } from "../agents/order.agent.js";
import { billingAgentInfo } from "../agents/billing.agent.js";
import { NotFoundError } from "../lib/errors.js";

const agents = [supportAgentInfo, orderAgentInfo, billingAgentInfo];

export class AgentService {
  listAgents() {
    return agents.map(({ type, name, description }) => ({
      type,
      name,
      description,
    }));
  }

  getCapabilities(agentType: string) {
    const agent = agents.find((a) => a.type === agentType);
    if (!agent) {
      throw new NotFoundError(`Agent type '${agentType}'`);
    }
    return agent;
  }
}

export const agentService = new AgentService();
