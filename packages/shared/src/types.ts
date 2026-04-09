export type { AppType } from "@liveu/api";

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code: string;
  };
}

export interface MessageInput {
  conversationId?: string;
  message: string;
  userId: string;
}

export interface MessageResponse {
  id: string;
  role: string;
  content: string;
  agentType?: string | null;
  metadata?: unknown;
  createdAt: string;
}

export interface ConversationResponse {
  id: string;
  title: string | null;
  createdAt: string;
  updatedAt: string;
  messages?: MessageResponse[];
}

export interface AgentInfo {
  type: string;
  name: string;
  description: string;
}

export interface AgentCapabilities {
  type: string;
  name: string;
  description: string;
  tools: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  }[];
}
