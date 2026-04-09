import { useState, useCallback, useRef } from "react";
import { sendMessage } from "../lib/api";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  agentType?: string;
  isStreaming?: boolean;
  timestamp: Date;
}

interface AgentStatus {
  isTyping: boolean;
  agentType: string | null;
  reasoning: string | null;
  confidence: number | null;
}

export function useChat(userId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [agentStatus, setAgentStatus] = useState<AgentStatus>({
    isTyping: false,
    agentType: null,
    reasoning: null,
    confidence: null,
  });
  const [error, setError] = useState<string | null>(null);
  const msgIdCounter = useRef(0);

  const send = useCallback(
    async (content: string) => {
      if (!content.trim()) return;

      setError(null);
      const userMsgId = `msg_${++msgIdCounter.current}`;
      const assistantMsgId = `msg_${++msgIdCounter.current}`;

      const userMessage: ChatMessage = {
        id: userMsgId,
        role: "user",
        content,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);

      setAgentStatus({
        isTyping: true,
        agentType: null,
        reasoning: null,
        confidence: null,
      });

      const assistantMessage: ChatMessage = {
        id: assistantMsgId,
        role: "assistant",
        content: "",
        isStreaming: true,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);

      await sendMessage(
        { conversationId: conversationId ?? undefined, message: content, userId },
        {
          onMetadata: (data) => {
            setConversationId(data.conversationId);
            setAgentStatus({
              isTyping: true,
              agentType: data.agentType,
              reasoning: data.reasoning,
              confidence: data.confidence,
            });
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId ? { ...m, agentType: data.agentType } : m
              )
            );
          },
          onStatus: () => {
            // typing status already handled via metadata
          },
          onTextDelta: (delta) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? { ...m, content: m.content + delta }
                  : m
              )
            );
          },
          onDone: (data) => {
            setConversationId(data.conversationId);
            setAgentStatus({
              isTyping: false,
              agentType: data.agentType,
              reasoning: null,
              confidence: null,
            });
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? { ...m, isStreaming: false, content: data.fullText }
                  : m
              )
            );
          },
          onError: (err) => {
            setError(err.message);
            setAgentStatus({ isTyping: false, agentType: null, reasoning: null, confidence: null });
            setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId));
          },
        }
      );
    },
    [conversationId, userId]
  );

  const loadConversation = useCallback(
    (convId: string, existingMessages: ChatMessage[]) => {
      setConversationId(convId);
      setMessages(existingMessages);
      setError(null);
    },
    []
  );

  const startNewChat = useCallback(() => {
    setConversationId(null);
    setMessages([]);
    setError(null);
    setAgentStatus({ isTyping: false, agentType: null, reasoning: null, confidence: null });
  }, []);

  return {
    messages,
    conversationId,
    agentStatus,
    error,
    send,
    loadConversation,
    startNewChat,
  };
}
