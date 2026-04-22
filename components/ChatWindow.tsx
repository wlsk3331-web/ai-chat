"use client";

import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";

export type Message = {
  id?: string;
  role: "user" | "assistant";
  content: string;
};

type Props = {
  messages: Message[];
  streaming?: boolean;
};

export default function ChatWindow({ messages, streaming }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
      {messages.length === 0 && !streaming && (
        <div className="flex flex-col items-center justify-center h-full gap-2 text-gray-600 select-none">
          <span className="text-3xl">💬</span>
          <p className="text-sm">메시지를 입력해 대화를 시작하세요.</p>
        </div>
      )}
      {messages.map((msg, i) => (
        <MessageBubble key={msg.id ?? i} role={msg.role} content={msg.content} />
      ))}
      {streaming && (
        <div className="flex justify-start">
          <div className="bg-gray-800 rounded-2xl rounded-bl-sm px-4 py-2.5">
            <span className="flex gap-1 items-center h-4">
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
            </span>
          </div>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
