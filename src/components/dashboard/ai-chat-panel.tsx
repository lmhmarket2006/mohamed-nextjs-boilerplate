"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createAiConversation, saveAiMessage } from "@/lib/actions/ai.actions";

export function AiChatPanel() {
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);

  async function ensureConversation() {
    if (conversationId) return conversationId;
    const conversation = await createAiConversation();
    setConversationId(conversation.id);
    return conversation.id;
  }

  async function onSend() {
    if (!prompt.trim()) return;
    setLoading(true);
    const id = await ensureConversation();
    const userMessage = prompt;
    setPrompt("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    await saveAiMessage({ conversationId: id, role: "user", content: userMessage });

    const response = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: userMessage }),
    });
    const data = (await response.json()) as { reply?: string; error?: string };
    const reply = data.reply ?? data.error ?? "خطأ";
    setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    await saveAiMessage({ conversationId: id, role: "assistant", content: reply });
    setLoading(false);
  }

  return (
    <div className="space-y-4">
      <div className="min-h-72 space-y-3 rounded-lg border p-4">
        {messages.map((message, index) => (
          <div key={index} className={message.role === "user" ? "text-right" : "text-left text-muted-foreground"}>
            <p className="text-xs font-medium">{message.role === "user" ? "أنت" : "المساعد"}</p>
            <p>{message.content}</p>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <Input value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="اسأل المساعد..." />
        <Button onClick={onSend} loading={loading}>إرسال</Button>
      </div>
    </div>
  );
}
