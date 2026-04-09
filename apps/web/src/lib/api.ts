const API_BASE = "/api";

export interface SSECallbacks {
  onMetadata: (data: {
    conversationId: string;
    agentType: string;
    confidence: number;
    reasoning: string;
  }) => void;
  onStatus: (data: { status: string; agentType: string }) => void;
  onTextDelta: (delta: string) => void;
  onDone: (data: {
    conversationId: string;
    agentType: string;
    fullText: string;
  }) => void;
  onError: (error: Error) => void;
}

export async function sendMessage(
  params: { conversationId?: string; message: string; userId: string },
  callbacks: SSECallbacks
): Promise<void> {
  const res = await fetch(`${API_BASE}/chat/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-user-id": params.userId },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: { message: "Request failed" } }));
    callbacks.onError(new Error(err.error?.message ?? `HTTP ${res.status}`));
    return;
  }

  const reader = res.body?.getReader();
  if (!reader) {
    callbacks.onError(new Error("No response stream"));
    return;
  }

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    let currentEvent = "";
    for (const line of lines) {
      if (line.startsWith("event: ")) {
        currentEvent = line.slice(7).trim();
      } else if (line.startsWith("data: ") && currentEvent) {
        try {
          const data = JSON.parse(line.slice(6));
          switch (currentEvent) {
            case "metadata":
              callbacks.onMetadata(data);
              break;
            case "status":
              callbacks.onStatus(data);
              break;
            case "text-delta":
              callbacks.onTextDelta(data.delta);
              break;
            case "done":
              callbacks.onDone(data);
              break;
          }
        } catch {
          // skip malformed JSON
        }
        currentEvent = "";
      }
    }
  }
}

export async function getConversations(userId: string) {
  const res = await fetch(`${API_BASE}/chat/conversations?userId=${userId}`);
  const json = await res.json();
  return json.data;
}

export async function getConversation(id: string) {
  const res = await fetch(`${API_BASE}/chat/conversations/${id}`);
  const json = await res.json();
  return json.data;
}

export async function deleteConversation(id: string) {
  await fetch(`${API_BASE}/chat/conversations/${id}`, { method: "DELETE" });
}

export async function getAgents() {
  const res = await fetch(`${API_BASE}/agents`);
  const json = await res.json();
  return json.data;
}
