import { useState, useRef, useEffect } from "react";
import { Send, AlertCircle } from "lucide-react";
import type { ChatMessage } from "../hooks/useChat";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";

interface ChatWindowProps {
  messages: ChatMessage[];
  agentStatus: {
    isTyping: boolean;
    agentType: string | null;
    reasoning: string | null;
    confidence: number | null;
  };
  error: string | null;
  onSend: (message: string) => void;
}

export function ChatWindow({ messages, agentStatus, error, onSend }: ChatWindowProps) {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, agentStatus.isTyping]);

  const handleSubmit = () => {
    if (!input.trim() || agentStatus.isTyping) return;
    onSend(input.trim());
    setInput("");
    if (inputRef.current) inputRef.current.style.height = "auto";
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-50 h-full">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">LiveU Support</h1>
          <p className="text-xs text-gray-500">AI-powered customer support</p>
        </div>
        {agentStatus.agentType && (
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                agentStatus.isTyping ? "bg-green-500 animate-pulse" : "bg-gray-300"
              }`}
            />
            <span className="text-xs text-gray-500">
              {agentStatus.agentType.charAt(0).toUpperCase() +
                agentStatus.agentType.slice(1)}{" "}
              Agent
            </span>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin py-4 space-y-1">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center px-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-4">
              <span className="text-white text-2xl font-bold">L</span>
            </div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Welcome to LiveU Support
            </h2>
            <p className="text-sm text-gray-500 max-w-md">
              Ask me about your orders, billing, or any support question. I'll route you to the right specialist automatically.
            </p>
            <div className="flex gap-2 mt-6 flex-wrap justify-center">
              {[
                "Where is my order?",
                "I need a refund",
                "How do I set up my device?",
              ].map((q) => (
                <button
                  key={q}
                  onClick={() => onSend(q)}
                  className="px-4 py-2 bg-white border border-gray-200 rounded-full text-sm text-gray-600 hover:bg-gray-100 hover:border-gray-300 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {agentStatus.isTyping &&
          !messages.some((m) => m.isStreaming && m.content.length > 0) && (
            <TypingIndicator
              agentType={agentStatus.agentType}
              reasoning={agentStatus.reasoning}
            />
          )}

        <div ref={bottomRef} />
      </div>

      {/* Error */}
      {error && (
        <div className="mx-4 mb-2 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2">
          <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Input */}
      <div className="p-4 bg-white border-t border-gray-200">
        <div className="flex items-end gap-2 max-w-4xl mx-auto">
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            rows={1}
            className="flex-1 resize-none rounded-xl border border-gray-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400"
          />
          <button
            onClick={handleSubmit}
            disabled={!input.trim() || agentStatus.isTyping}
            className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex-shrink-0"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
