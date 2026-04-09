import { MessageSquarePlus, Trash2, Loader2 } from "lucide-react";

interface Conversation {
  id: string;
  title: string | null;
  updatedAt: string;
  messages?: { content: string; role: string }[];
}

interface ConversationListProps {
  conversations: Conversation[];
  loading: boolean;
  activeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
}

export function ConversationList({
  conversations,
  loading,
  activeId,
  onSelect,
  onDelete,
  onNew,
}: ConversationListProps) {
  return (
    <div className="w-72 bg-gray-900 text-gray-100 flex flex-col h-full">
      <div className="p-4 border-b border-gray-800">
        <button
          onClick={onNew}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-medium transition-colors"
        >
          <MessageSquarePlus size={16} />
          New Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-1">
        {loading && (
          <div className="flex justify-center py-8">
            <Loader2 size={20} className="animate-spin text-gray-500" />
          </div>
        )}

        {!loading && conversations.length === 0 && (
          <p className="text-gray-500 text-sm text-center py-8">
            No conversations yet
          </p>
        )}

        {conversations.map((conv) => {
          const preview =
            conv.messages?.[0]?.content?.slice(0, 50) ?? conv.title ?? "Untitled";
          const isActive = conv.id === activeId;

          return (
            <div
              key={conv.id}
              onClick={() => onSelect(conv.id)}
              className={`group flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                isActive
                  ? "bg-gray-700"
                  : "hover:bg-gray-800"
              }`}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm truncate">
                  {preview}
                </p>
                <p className="text-[10px] text-gray-500 mt-0.5">
                  {new Date(conv.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(conv.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-all"
              >
                <Trash2 size={14} />
              </button>
            </div>
          );
        })}
      </div>

      <div className="p-4 border-t border-gray-800">
        <p className="text-[10px] text-gray-600 text-center">LiveU AI Support</p>
      </div>
    </div>
  );
}
