"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Lock, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface VirtualParticipant {
  name: string;
  badge: string;
  badgeColor: string;
  avatarBg: string;
}

interface ChatItem {
  id: string;
  author: string;
  badge?: string;
  badgeColor?: string;
  avatarBg: string;
  text: string;
  gifUrl?: string;
  isVirtual: boolean;
  isHighlighted?: boolean;
  isGift?: boolean;
}

interface DemoGift {
  id: string;
  name: string;
  emoji: string;
  coins: number;
}

interface DemoGif {
  id: string;
  title: string;
  url: string;
}

const VIRTUAL_PARTICIPANTS: VirtualParticipant[] = [
  { name: "BellofansBot", badge: "BOT", badgeColor: "bg-cyan-500/20 text-cyan-300", avatarBg: "bg-cyan-600" },
  { name: "LucasVIP", badge: "VIP", badgeColor: "bg-purple-500/25 text-purple-300", avatarBg: "bg-purple-600" },
  { name: "Rafael_SP", badge: "FÃ", badgeColor: "bg-pink-500/25 text-pink-300", avatarBg: "bg-pink-600" },
  { name: "BrunoLux", badge: "TOP", badgeColor: "bg-amber-500/25 text-amber-300", avatarBg: "bg-amber-600" },
  { name: "Thiago_RJ", badge: "VIP", badgeColor: "bg-indigo-500/25 text-indigo-300", avatarBg: "bg-indigo-600" },
  { name: "MatheusNight", badge: "FÃ", badgeColor: "bg-rose-500/25 text-rose-300", avatarBg: "bg-rose-600" },
];

const DEMO_GIFTS: DemoGift[] = [
  { id: "heart", name: "Coração", emoji: "❤️", coins: 100 },
  { id: "rose", name: "Rosa", emoji: "🌹", coins: 200 },
  { id: "star", name: "Estrela", emoji: "⭐", coins: 500 },
  { id: "rocket", name: "Foguete", emoji: "🚀", coins: 1000 },
  { id: "diamond", name: "Diamante", emoji: "💎", coins: 2500 },
];

const DEMO_GIFS: DemoGif[] = [
  { id: "gif-fire", title: "Fogo & Energia", url: "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif" },
  { id: "gif-clap", title: "Aplausos", url: "https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif" },
  { id: "gif-heart", title: "Corações", url: "https://media.giphy.com/media/26BRv0ThflsHCqDrG/giphy.gif" },
  { id: "gif-party", title: "Festa VIP", url: "https://media.giphy.com/media/l0MYAs5E2oIDCq9So/giphy.gif" },
  { id: "gif-wow", title: "Uau!", url: "https://media.giphy.com/media/udmx3pgdiD7tm/giphy.gif" },
  { id: "gif-love", title: "Apaixonado", url: "https://media.giphy.com/media/3oEjHV0z8S7WM4MwnK/giphy.gif" },
  { id: "gif-crown", title: "Realeza", url: "https://media.giphy.com/media/Lf5ijIR8zjzri/giphy.gif" },
  { id: "gif-champagne", title: "Brinde", url: "https://media.giphy.com/media/BPJmthQ3YRwD6QqcVD/giphy.gif" },
];

export function buildContextualFlirtPhrases(
  creatorName: string,
  title = "",
  description = ""
): string[] {
  const ctx = `${title} ${description}`.toLowerCase();

  const base = [
    `${creatorName}, esse seu olhar na câmera deixa qualquer um sem fôlego 😏🔥`,
    `Se beleza desse multa, você já tinha me falido hoje 😍💜`,
    `Não sei o que hipnotiza mais: esse sorriso ou o jeito que você se move ✨`,
    `Vim só dar uma espiada de 1 minuto e já não consigo tirar os olhos de você 🔥`,
    `Esse clima intimista da sua live está irresistível hoje 🥂💜`,
    `Você tem um charme natural que prende a atenção de um jeito único 😍`,
    `Quem está no chat hoje sabe que essa sala é a mais quente da noite 🔥💎`,
    `Cada movimento seu na tela deixa a imaginação trabalhando dobrado 😏🌹`,
  ];

  if (ctx.includes("dance") || ctx.includes("music") || ctx.includes("twerk") || ctx.includes("danç")) {
    base.unshift(
      `Esse ritmo e esse rebolado estão hipnotizantes, ${creatorName} 🔥😍`,
      `Dançando desse jeito você faz a temperatura da sala subir na hora 😏✨`
    );
  }
  if (ctx.includes("eye") || ctx.includes("teas") || ctx.includes("talk") || ctx.includes("convers")) {
    base.unshift(
      `Esse jeitinho provocante falando perto da câmera é covardia, ${creatorName} 😏💜`,
      `Adoro quando você provoca olhando direto para a lente 👀🔥`
    );
  }
  if (ctx.includes("shower") || ctx.includes("bath") || ctx.includes("bed") || ctx.includes("lingerie")) {
    base.unshift(
      `Esse visual de hoje está um espetáculo à parte, ${creatorName} 🌹🔥`,
      `Difícil manter a concentração com você tão à vontade assim 😍💎`
    );
  }

  return base;
}

export function FakeLiveChat({
  creatorName,
  liveTitle = "",
  liveSlug,
  description = "",
  onlineCount = 342,
}: {
  creatorName?: string;
  liveTitle?: string;
  liveSlug?: string;
  description?: string;
  onlineCount?: number;
}) {
  const displayCreator = creatorName || liveTitle || "VIP";
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const phraseIdxRef = useRef(0);
  const msgSeqRef = useRef(1);

  const contextualPhrases = useMemo(
    () => buildContextualFlirtPhrases(displayCreator, liveTitle, description),
    [displayCreator, liveTitle, description]
  );

  const [messages, setMessages] = useState<ChatItem[]>(() => [
    {
      id: "welcome-1",
      author: "BellofansBot",
      badge: "BOT",
      badgeColor: "bg-cyan-500/20 text-cyan-300",
      avatarBg: "bg-cyan-600",
      text: `Bem-vindo à sala de ${displayCreator}! Cadastre-se ou entre na sua conta para participar do chat ao vivo.`,
      isVirtual: true,
      isHighlighted: true,
    },
    {
      id: "welcome-2",
      author: "LucasVIP",
      badge: "VIP",
      badgeColor: "bg-purple-500/25 text-purple-300",
      avatarBg: "bg-purple-600",
      text: `${displayCreator}, cheguei agora e já fiquei hipnotizado com esse sorriso 😏🔥`,
      isVirtual: true,
    },
  ]);

  useEffect(() => {
    let timeoutId: number | null = null;
    let cancelled = false;

    const scheduleNext = () => {
      const delay = 2800 + Math.floor(Math.random() * 3800);
      timeoutId = window.setTimeout(() => {
        if (cancelled) return;

        const participant =
          VIRTUAL_PARTICIPANTS[
            Math.floor(Math.random() * VIRTUAL_PARTICIPANTS.length)
          ];
        const seq = ++msgSeqRef.current;
        const roll = Math.random();

        let nextMsg: ChatItem;
        if (roll < 0.14) {
          const gift =
            DEMO_GIFTS[Math.floor(Math.random() * Math.min(5, DEMO_GIFTS.length))];
          nextMsg = {
            id: `sim-${seq}`,
            author: participant.name,
            badge: participant.badge,
            badgeColor: participant.badgeColor,
            avatarBg: participant.avatarBg,
            text: `enviou ${gift.emoji} ${gift.name} (${gift.coins.toLocaleString("pt-BR")} moedas demo)`,
            isVirtual: true,
            isHighlighted: true,
            isGift: true,
          };
        } else if (roll < 0.22) {
          const gif = DEMO_GIFS[Math.floor(Math.random() * DEMO_GIFS.length)];
          nextMsg = {
            id: `sim-${seq}`,
            author: participant.name,
            badge: participant.badge,
            badgeColor: participant.badgeColor,
            avatarBg: participant.avatarBg,
            text: gif.title,
            gifUrl: gif.url,
            isVirtual: true,
          };
        } else {
          const phrase =
            contextualPhrases[phraseIdxRef.current % contextualPhrases.length];
          phraseIdxRef.current += 1;
          nextMsg = {
            id: `sim-${seq}`,
            author: participant.name,
            badge: participant.badge,
            badgeColor: participant.badgeColor,
            avatarBg: participant.avatarBg,
            text: phrase,
            isVirtual: true,
          };
        }

        setMessages((prev) => [...prev.slice(-45), nextMsg]);
        scheduleNext();
      }, delay);
    };

    scheduleNext();
    return () => {
      cancelled = true;
      if (timeoutId !== null) window.clearTimeout(timeoutId);
    };
  }, [contextualPhrases]);

  useEffect(() => {
    const el = chatContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distanceFromBottom < 140) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length]);

  return (
    <aside className="flex h-[540px] w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0e1017] lg:h-[600px]">
      <div className="space-y-2.5 border-b border-white/10 bg-[#12151f] px-4 py-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-white">
            CHAT AO VIVO
          </h2>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            {onlineCount.toLocaleString("pt-BR")} online
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {VIRTUAL_PARTICIPANTS.map((p) => (
            <div
              key={p.name}
              className="flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-zinc-300"
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white ${p.avatarBg}`}
              >
                {p.name[0]}
              </span>
              <span className="max-w-[70px] truncate">{p.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div
        ref={chatContainerRef}
        className="flex-1 space-y-2 overflow-y-auto px-3.5 py-3"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-xl px-3 py-2 text-xs ${
              msg.isGift
                ? "border border-amber-400/40 bg-gradient-to-r from-amber-500/15 to-purple-600/15"
                : msg.isHighlighted
                  ? "border border-purple-500/35 bg-purple-950/35"
                  : "bg-white/[0.04]"
            }`}
          >
            <div className="flex items-start gap-2">
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${msg.avatarBg}`}
              >
                {msg.author[0]}
              </span>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-white">{msg.author}</span>
                  {msg.badge && (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${msg.badgeColor}`}
                    >
                      {msg.badge}
                    </span>
                  )}
                </div>
                <p className="break-words text-zinc-200">{msg.text}</p>
                {msg.gifUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={msg.gifUrl}
                    alt={msg.text}
                    loading="lazy"
                    className="mt-1 max-h-28 w-auto rounded-lg border border-white/10 object-cover"
                  />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10 bg-[#12151f] p-3">
        <Link
          href={
            liveSlug
              ? `/checkout?live=${encodeURIComponent(liveSlug)}`
              : "/cadastro"
          }
        >
          <Button
            size="sm"
            className="w-full"
            leftIcon={<Lock className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            {liveSlug
              ? "Assinar para participar do chat"
              : "Entrar / Criar Conta 18+ para comentar"}
          </Button>
        </Link>
      </div>
    </aside>
  );
}
