"use client";

import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { Maximize2, Users, Volume2, VolumeX, SkipForward } from "lucide-react";
import type { NormalizedExternalLive } from "@/modules/external-lives/service";
import { VerifiedBadge } from "@/components/ui/VerifiedBadge";

interface ExternalHlsPlayerProps {
  live: NormalizedExternalLive;
  onStreamError: (failedId: string) => void;
}

export function ExternalHlsPlayer({
  live,
  onStreamError,
}: ExternalHlsPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [muted, setMuted] = useState(true);
  const [isBuffering, setIsBuffering] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let hls: Hls | null = null;
    let errored = false;

    const handleFatal = () => {
      if (errored) return;
      errored = true;
      onStreamError(live.id);
    };

    if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
      });
      hls.loadSource(live.streamUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setIsBuffering(false);
        video.play().catch(() => {});
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          handleFatal();
        }
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = live.streamUrl;
      video.onloadedmetadata = () => {
        setIsBuffering(false);
        video.play().catch(() => {});
      };
      video.onerror = handleFatal;
    } else {
      handleFatal();
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, [live.id, live.streamUrl, onStreamError]);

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
      className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[#EAE7F1] bg-[#0e1017] shadow-xl"
    >
      <video
        ref={videoRef}
        playsInline
        muted={muted}
        poster={live.coverUrl}
        onPlaying={() => setIsBuffering(false)}
        className="h-full w-full object-contain"
      />

      {/* Barra superior: AO VIVO + Criadora + Espectadores */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent p-4 text-white">
        <div className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={live.avatarUrl}
            alt={live.creatorName}
            className="h-8 w-8 rounded-full border border-white/25 object-cover"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                AO VIVO
              </span>
              <span className="text-sm font-semibold">{live.creatorName}</span>
              <VerifiedBadge size="sm" />
            </div>
            {live.description && (
              <p className="line-clamp-1 max-w-md text-xs text-white/75">
                {live.description}
              </p>
            )}
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-xs font-medium">
          <Users className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          {live.viewersCount.toLocaleString("pt-BR")}
        </span>
      </div>

      {isBuffering && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#8B5CF6] border-t-transparent" />
        </div>
      )}

      {/* Logo discreta no canto inferior direito do player */}
      <div className="pointer-events-none absolute bottom-14 right-4 z-10 select-none">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/logo-livesfans-dark.png"
          alt="LivesFans"
          className="h-6 w-auto opacity-85 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] sm:h-7"
        />
      </div>

      {/* Controles inferiores */}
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
          <button
            type="button"
            onClick={() => onStreamError(live.id)}
            aria-label="Próxima transmissão"
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-white/90 hover:bg-white/15 cursor-pointer"
          >
            <SkipForward className="h-4 w-4" aria-hidden="true" />
            <span>Próxima live</span>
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
    </div>
  );
}
