"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Hls from "hls.js";
import {
  Clock,
  Lock,
  Maximize2,
  RefreshCw,
  Volume2,
  VolumeX,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface LiveStreamPlayerProps {
  liveId: string;
  liveSlug: string;
  liveTitle: string;
  priceFormatted: string;
  userLabel?: string;
}

type PlayerPhase =
  | "initializing"
  | "playing"
  | "preview_exhausted"
  | "unauthenticated"
  | "error";

export function LiveStreamPlayer({
  liveId,
  liveSlug,
  liveTitle,
  priceFormatted,
  userLabel,
}: LiveStreamPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [phase, setPhase] = useState<PlayerPhase>("initializing");
  const [accessType, setAccessType] = useState<"PREVIEW" | "SUBSCRIPTION" | null>(
    null
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [streamData, setStreamData] = useState<{
    streamUrl: string;
    playerType: string;
    embedType?: string | null;
  } | null>(null);
  const [muted, setMuted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const stopMediaElements = useCallback(() => {
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.removeAttribute("src");
      videoRef.current.load();
    }
  }, []);

  const stopPlayback = useCallback(() => {
    stopMediaElements();
    setStreamData(null);
  }, [stopMediaElements]);

  const loadAuthorization = useCallback(async () => {
    try {
      const authRes = await fetch("/api/previews/authorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ liveId }),
      });

      if (authRes.status === 401 || authRes.status === 403) {
        const errData = await authRes.json().catch(() => null);
        if (errData?.reason === "PREVIEW_EXHAUSTED") {
          stopMediaElements();
          setStreamData(null);
          setPhase("preview_exhausted");
          return;
        }
        setPhase("unauthenticated");
        return;
      }

      if (!authRes.ok) {
        throw new Error("Não foi possível autorizar a reprodução.");
      }

      const authData = await authRes.json();
      setAccessType(authData.accessType);
      setRemainingSeconds(authData.remainingSeconds);

      const streamRes = await fetch(
        `/api/streaming/playback?token=${encodeURIComponent(
          authData.playbackToken
        )}`
      );
      if (!streamRes.ok) {
        throw new Error("Falha ao obter fonte de reprodução.");
      }

      const streamJson = await streamRes.json();
      setStreamData({
        streamUrl: streamJson.streamUrl,
        playerType: streamJson.playerType,
        embedType: streamJson.embedType,
      });
      setPhase("playing");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erro ao carregar o player."
      );
      setPhase("error");
    }
  }, [liveId, stopMediaElements]);

  const initializePlayback = useCallback(() => {
    setPhase("initializing");
    setErrorMsg(null);
    void loadAuthorization();
  }, [loadAuthorization]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadAuthorization();
    }, 0);
    return () => {
      clearTimeout(timer);
      stopMediaElements();
    };
  }, [loadAuthorization, stopMediaElements]);

  // Configura HLS.js ou vídeo nativo quando streamData estiver disponível
  useEffect(() => {
    const video = videoRef.current;
    if (!streamData || streamData.playerType === "EMBED" || !video) return;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const isHlsSource =
      streamData.playerType === "HLS" ||
      streamData.playerType === "M3U8" ||
      streamData.streamUrl.includes(".m3u8");

    if (isHlsSource && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
      });
      hls.loadSource(streamData.streamUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {});
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            hls.startLoad();
          } else {
            setErrorMsg("Conexão com a transmissão interrompida.");
            setPhase("error");
          }
        }
      });
      hlsRef.current = hls;
    } else {
      video.src = streamData.streamUrl;
      video.play().catch(() => {});
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [streamData]);

  // Contador visual da prévia de 60s sincronizado com o tempo restante do servidor
  useEffect(() => {
    if (phase !== "playing" || accessType !== "PREVIEW") return;

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          stopPlayback();
          setPhase("preview_exhausted");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, accessType, stopPlayback]);

  function toggleMute() {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setMuted(videoRef.current.muted);
  }

  function handleFullscreen() {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      containerRef.current.requestFullscreen().catch(() => {});
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#EAE7F1] bg-[#171421] text-white shadow-xl"
    >
      {phase === "playing" && streamData && (
        <>
          {streamData.playerType === "EMBED" ? (
            <iframe
              src={streamData.streamUrl}
              title={liveTitle}
              allow="autoplay; fullscreen; encrypted-media"
              allowFullScreen
              className="h-full w-full border-0"
            />
          ) : (
            <video
              ref={videoRef}
              playsInline
              controls={false}
              muted={muted}
              className="h-full w-full object-contain"
            />
          )}

          {/* Barra superior: Status & Prévia 60s */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/75 to-transparent p-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Ao Vivo
              </span>
              {accessType === "SUBSCRIPTION" && (
                <Badge tone="subscribed">Acesso Assinante</Badge>
              )}
            </div>

            {accessType === "PREVIEW" && (
              <div
                aria-live="polite"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#6D28D9]/95 px-3 py-1 text-xs font-bold text-white shadow-lg"
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Prévia gratuita: {remainingSeconds}s</span>
              </div>
            )}
          </div>

          {/* Watermark + Logo discreta no canto inferior direito */}
          <div className="pointer-events-none absolute bottom-14 right-4 z-10 flex select-none flex-col items-end gap-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo-livesfans-dark.png"
              alt="LivesFans"
              className="h-6 w-auto opacity-85 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] sm:h-7"
            />
            {userLabel && (
              <span className="text-[11px] font-medium text-white/40">
                LivesFans • {userLabel}
              </span>
            )}
          </div>

          {/* Controles do Player */}
          {streamData.playerType !== "EMBED" && (
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/80 to-transparent px-4 py-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Ativar som" : "Silenciar"}
                  className="rounded-lg p-2 text-white/90 hover:bg-white/15 cursor-pointer"
                >
                  {muted ? (
                    <VolumeX className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
              <button
                type="button"
                onClick={handleFullscreen}
                aria-label="Tela cheia"
                className="rounded-lg p-2 text-white/90 hover:bg-white/15 cursor-pointer"
              >
                <Maximize2 className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      )}

      {phase === "initializing" && (
        <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
          <Loader2
            className="h-8 w-8 animate-spin text-[#A78BFA]"
            aria-hidden="true"
          />
          <p className="text-sm text-white/80">
            Validando acesso e preparando transmissão...
          </p>
        </div>
      )}

      {phase === "preview_exhausted" && (
        <div className="flex h-full flex-col items-center justify-center gap-4 bg-[#171421]/95 p-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#8B5CF6]/20 text-[#A78BFA]">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="max-w-md space-y-1.5">
            <h2 className="font-[family-name:var(--font-poppins)] text-xl font-bold">
              Prévia gratuita de 60s encerrada
            </h2>
            <p className="text-sm text-white/75">
              Sua prévia única para esta transmissão foi concluída. Assine agora
              para continuar assistindo sem interrupções.
            </p>
          </div>
          <Link href={`/checkout?live=${encodeURIComponent(liveSlug)}`}>
            <Button size="lg">Assinar por {priceFormatted}</Button>
          </Link>
        </div>
      )}

      {phase === "unauthenticated" && (
        <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
          <Lock className="h-8 w-8 text-[#A78BFA]" aria-hidden="true" />
          <div className="max-w-md space-y-1.5">
            <h2 className="font-[family-name:var(--font-poppins)] text-xl font-bold">
              Acesso exclusivo para contas verificadas (18+)
            </h2>
            <p className="text-sm text-white/75">
              Entre ou crie sua conta 18+ para liberar sua prévia gratuita de 60
              segundos ou assinar esta live.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/login">
              <Button>Entrar</Button>
            </Link>
            <Link href="/cadastro">
              <Button variant="secondary">Criar Conta 18+</Button>
            </Link>
          </div>
        </div>
      )}

      {phase === "error" && (
        <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
          <AlertCircle className="h-8 w-8 text-red-400" aria-hidden="true" />
          <p className="text-sm text-white/80">
            {errorMsg ?? "Erro ao carregar transmissão."}
          </p>
          <Button
            variant="secondary"
            onClick={initializePlayback}
            leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
          >
            Reconectar
          </Button>
        </div>
      )}
    </div>
  );
}
