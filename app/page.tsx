"use client";

import { useEffect, useRef, useState } from "react";
import { createId } from "@paralleldrive/cuid2";
import ChatWindow, { type Message } from "@/components/ChatWindow";
import ChatInput from "@/components/ChatInput";

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [streaming, setStreaming] = useState(false);
  const conversationIdRef = useRef<string>("");

  // 페이지 로드 시 conversationId 초기화 및 기존 기록 불러오기
  useEffect(() => {
    let id = sessionStorage.getItem("conversationId");
    if (!id) {
      id = createId();
      sessionStorage.setItem("conversationId", id);
    }
    conversationIdRef.current = id;

    fetch(`/api/chat?conversationId=${id}`)
      .then((res) => res.json())
      .then((data: Message[]) => setMessages(data));
  }, []);

  async function handleSend(text: string) {
    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setStreaming(true);

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        conversationId: conversationIdRef.current,
        message: text,
      }),
    });

    if (!res.ok || !res.body) {
      setStreaming(false);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let assistantMsg: Message = { role: "assistant", content: "" };
    setMessages((prev) => [...prev, assistantMsg]);

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const lines = decoder.decode(value).split("\n");
      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        const data = line.slice(6);
        if (data === "[DONE]") break;

        try {
          const { text } = JSON.parse(data) as { text: string };
          assistantMsg = { ...assistantMsg, content: assistantMsg.content + text };
          setMessages((prev) => [...prev.slice(0, -1), assistantMsg]);
        } catch {
          // 파싱 실패 무시
        }
      }
    }

    setStreaming(false);
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <header className="shrink-0 border-b border-gray-800 px-4 py-3 text-center text-sm font-medium text-gray-400">
        AI Chat
      </header>
      <ChatWindow messages={messages} streaming={streaming} />
      <ChatInput onSend={handleSend} disabled={streaming} loading={streaming} />
    </div>
  );
}
