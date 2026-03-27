import { useState } from "react";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export function useChatStream(conversationId: number | null) {
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (content: string) => {
    if (!conversationId) return;

    const tempUserMsgId = Date.now().toString();
    setMessages((prev) => [...prev, { id: tempUserMsgId, role: "user", content }]);
    
    const tempAssistantMsgId = (Date.now() + 1).toString();
    setMessages((prev) => [...prev, { id: tempAssistantMsgId, role: "assistant", content: "" }]);
    
    setIsSending(true);
    setError(null);

    try {
      const res = await fetch(`/api/openai/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (!res.ok) throw new Error("Failed to send message");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.slice(6).trim();
              if (dataStr === "[DONE]") continue;

              try {
                const data = JSON.parse(dataStr);
                if (data.content) {
                  setMessages((prev) => 
                    prev.map((m) => m.id === tempAssistantMsgId ? { ...m, content: m.content + data.content } : m)
                  );
                }
              } catch (e) {
                // Ignore parse errors on individual stream lines
              }
            }
          }
        }
      }
    } catch (err: any) {
      setError(err.message || "Failed to communicate with timeline assistant");
    } finally {
      setIsSending(false);
    }
  };

  return { sendMessage, messages, setMessages, isSending, error };
}
