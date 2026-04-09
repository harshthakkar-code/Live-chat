import { useState } from "react";
import { useChat } from "./hooks/useChat";
import { useConversations } from "./hooks/useConversations";
import { ConversationList } from "./components/ConversationList";
import { ChatWindow } from "./components/ChatWindow";

const DEFAULT_USER_ID = "user_alice";

export default function App() {
  const [userId] = useState(DEFAULT_USER_ID);
  const chat = useChat(userId);
  const convos = useConversations(userId);

  const handleSelectConversation = async (id: string) => {
    const messages = await convos.load(id);
    chat.loadConversation(id, messages);
  };

  const handleDeleteConversation = async (id: string) => {
    await convos.remove(id);
    if (chat.conversationId === id) {
      chat.startNewChat();
    }
  };

  const handleNewChat = () => {
    chat.startNewChat();
  };

  const handleSend = async (message: string) => {
    await chat.send(message);
    convos.refresh();
  };

  return (
    <div className="h-screen flex">
      <ConversationList
        conversations={convos.conversations}
        loading={convos.loading}
        activeId={chat.conversationId}
        onSelect={handleSelectConversation}
        onDelete={handleDeleteConversation}
        onNew={handleNewChat}
      />
      <ChatWindow
        messages={chat.messages}
        agentStatus={chat.agentStatus}
        error={chat.error}
        onSend={handleSend}
      />
    </div>
  );
}
