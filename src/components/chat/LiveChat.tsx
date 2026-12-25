"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Flag, Send, Smile } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FakeLiveChat } from "@/components/chat/FakeLiveChat";

interface ChatMsg {
  id: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
  };
}

const QUICK_EMOJIS = ["🔥", "💜", "👏", "😍", "✨", "🎉"];

export function LiveChat({
  liveId,
  liveSlug,
  liveTitle,
  liveDescription = "",
}: {
  liveId: string;
  liveSlug: string;
  liveTitle: string;
  liveDescription?: string;
}) {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const loadMessages = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/chat/messages?liveId=${encodeURIComponent(liveId)}`
      );
      if (res.status === 401 || res.status === 403) {
        setAuthorized(false);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as { messages: ChatMsg[] };
        setAuthorized(true);
        setMessages(data.messages);
      }
    } catch {
      // Silencia erros transitórios de rede
    }
  }, [liveId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadMessages();
    }, 0);
    const interval = setInterval(() => {
      void loadMessages();
    }, 5000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [loadMessages]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages.length]);

  async function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!input.trim() || sending) return;

    setError(null);
    setSending(true);
    try {
      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ liveId, content: input }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Não foi possível enviar a mensagem.");
        return;
      }

      setInput("");
      setMessages((prev) => [...prev, data.message]);
    } catch {
      setError("Erro de conexão ao enviar mensagem.");
    } finally {
      setSending(false);
    }
  }

  async function handleReport(targetUserId: string) {
    await fetch("/api/chat/moderate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        liveId,
        targetUserId,
        action: "REPORT",
        reason: "Denúncia enviada pelo chat",
      }),
    });
    setError("Denúncia registrada para revisão da moderação.");
  }

  if (authorized === false) {
    return (
      <FakeLiveChat
        liveTitle={liveTitle}
        liveSlug={liveSlug}
        description={liveDescription}
      />
    );
  }

  return (
    <Card className="flex h-[520px] flex-col overflow-hidden">
      <div className="border-b border-[#EAE7F1] px-4 py-3">
        <h2 className="font-[family-name:var(--font-poppins)] text-sm font-semibold text-[#171421]">
          Chat ao Vivo
        </h2>
        <p className="text-xs text-[#777386]">
          Canal privado da transmissão • Moderação ativa
        </p>
      </div>

      <>
        <div
            ref={listRef}
            className="flex-1 space-y-2.5 overflow-y-auto p-4 text-sm"
          >
            {messages.length === 0 ? (
              <p className="text-center text-xs text-[#777386]">
                Nenhuma mensagem ainda. Seja o primeiro a comentar!
              </p>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className="group flex items-start justify-between gap-2 rounded-xl bg-[#F8F7FC] px-3 py-2"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-[#6D28D9]">
                      {msg.user.name}:{" "}
                    </span>
                    <span className="break-words text-[#171421]">
                      {msg.content}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleReport(msg.user.id)}
                    aria-label="Denunciar mensagem"
                    className="opacity-0 transition-opacity group-hover:opacity-100 text-[#777386] hover:text-red-600 cursor-pointer"
                  >
                    <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))
            )}
          </div>

          {error && (
            <div className="border-t border-[#EAE7F1] bg-[#EDE9FE]/50 px-4 py-1.5 text-xs text-[#6D28D9]">
              {error}
            </div>
          )}

          {showEmojis && (
            <div className="flex gap-2 border-t border-[#EAE7F1] bg-[#F8F7FC] px-4 py-2">
              {QUICK_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setInput((prev) => `${prev}${emoji}`)}
                  className="rounded-lg p-1 text-lg hover:bg-white cursor-pointer"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-[#EAE7F1] p-3"
          >
            <button
              type="button"
              onClick={() => setShowEmojis((prev) => !prev)}
              aria-label="Inserir emoji"
              className="rounded-lg p-2 text-[#777386] hover:bg-[#F8F7FC] hover:text-[#6D28D9] cursor-pointer"
            >
              <Smile className="h-5 w-5" aria-hidden="true" />
            </button>

            <label htmlFor="chat-input" className="sr-only">
              Mensagem no chat
            </label>
            <input
              id="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
              }}
              placeholder="Escreva uma mensagem..."
              maxLength={500}
              className="min-h-10 flex-1 rounded-xl border border-[#EAE7F1] bg-[#F8F7FC] px-3 text-sm focus:border-[#8B5CF6] focus:bg-white focus:outline-none"
            />

            <Button type="submit" size="sm" isLoading={sending}>
              <Send className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>
      </>
    </Card>
  );
}
