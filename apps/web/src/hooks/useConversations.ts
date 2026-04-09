import { useState, useCallback, useEffect } from "react";
import { getConversations, getConversation, deleteConversation } from "../lib/api";
import type { ChatMessage } from "./useChat";

interface ConversationPreview {
  id: string;
  title: string | null;
  createdAt: string;
  updatedAt: string;
  messages?: { content: string; role: string; createdAt: string }[];
}

export function useConversations(userId: string) {
  const [conversations, setConversations] = useState<ConversationPreview[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getConversations(userId);
      setConversations(data ?? []);
    } catch {
      console.error("Failed to load conversations");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const load = useCallback(async (id: string): Promise<ChatMessage[]> => {
    const data = await getConversation(id);
    if (!data?.messages) return [];

    return data.messages.map(
      (m: { id: string; role: string; content: string; agentType?: string; createdAt: string }) => ({
        id: m.id,
        role: m.role as "user" | "assistant",
        content: m.content,
        agentType: m.agentType,
        timestamp: new Date(m.createdAt),
      })
    );
  }, []);

  const remove = useCallback(
    async (id: string) => {
      await deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
    },
    []
  );

  return { conversations, loading, refresh, load, remove };
}
