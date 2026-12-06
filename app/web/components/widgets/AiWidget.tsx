"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { apiGet, apiPost, type Quote } from "../../lib/api";
import { useTerminal } from "../../store/terminal";
import Icon from "../Icon";
import type { ServiceStatus } from "../../lib/status";

type Msg = { role: "user" | "assistant"; content: string };

export default function AiWidget() {
  const activeSymbol = useTerminal((s) => s.activeSymbol);
  const openSettings = useTerminal((s) => s.setSettingsOpen);
  const { data: status } = useQuery({ queryKey: ["status"], queryFn: () => apiGet<ServiceStatus>("/api/status"), refetchInterval: 30_000 });
  const configured = status?.capabilities?.ai?.configured ?? status?.ai ?? false;
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const chat = useMutation({
    mutationFn: async (userText: string) => {
      let context: unknown = null;
      try {
        context = { activeSymbol, quote: (await apiGet<Quote[]>(`/api/quotes?symbols=${encodeURIComponent(activeSymbol)}`))[0] };
      } catch {
        // context is best-effort
      }
      const next = [...messages, { role: "user" as const, content: userText }];
      const res = await apiPost<{ text: string }>("/api/ai/chat", { messages: next, context });
      return { next, reply: res.text };
    },
    onSuccess: ({ next, reply }) => {
      setMessages([...next, { role: "assistant", content: reply }]);
      setTimeout(() => scrollRef.current?.scrollTo({ top: 1e9 }), 50);
    },
  });

  const send = () => {
    const text = input.trim();
    if (!text || chat.isPending || !configured) return;
    setMessages((m) => [...m, { role: "user", content: text }]);
    setInput("");
    chat.mutate(text);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-2 border-b border-[var(--border)] dim text-[10px]">{configured ? "Provider configured. Requests use your server’s AI account; responses require review." : "Configure an AI key and model on the server to enable research questions."} <button className="amber" onClick={() => openSettings(true)}>Connection settings</button></div>
      <div ref={scrollRef} className="flex-1 overflow-auto ai-conversation min-h-0">
        {messages.length === 0 && (
          <div className="ai-empty"><Icon name="sparkles" size={30}/><h3>A second perspective.</h3><p>Explore {activeSymbol}, unpack a headline, or make sense of a market move. Your current quote adds context.</p><div className="ai-starters">{["Explain the latest quote", "What evidence is missing?"].map(text => <button key={text} onClick={() => setInput(text)} disabled={!configured}>{text}</button>)}</div></div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`ai-message ${m.role}`}>
            <div className="ai-message-label">{m.role === "user" ? "YOU" : "J&J ASSISTANT"}</div>
            <span className="whitespace-pre-wrap">{m.content}</span>
          </div>
        ))}
        {chat.isPending && <div className="ai-pending" role="status"><i/><i/><i/><span>Considering the evidence…</span></div>}
        {chat.error && <div className="down">{(chat.error as Error).message}</div>}
      </div>
      <div className="ai-composer shrink-0">
        <input
          className="flex-1 min-w-0"
          aria-label="Research assistant question"
          disabled={!configured || chat.isPending}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder={`Ask about ${activeSymbol}…`}
        />
        <button className="term-btn" onClick={send} disabled={!configured || chat.isPending || !input.trim()}>Send</button>
      </div>
    </div>
  );
}
