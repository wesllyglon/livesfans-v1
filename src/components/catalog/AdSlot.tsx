"use client";

import { useEffect, useState } from "react";

interface AdItem {
  id: string;
  title: string;
  mediaUrl: string;
  mediaType: "IMAGE" | "VIDEO";
  targetUrl: string;
}

export function AdSlot({ position }: { position: string }) {
  const [ad, setAd] = useState<AdItem | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/advertisements?position=${encodeURIComponent(position)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.ads?.length) return;
        const chosen = data.ads[0] as AdItem;
        setAd(chosen);
        void fetch("/api/advertisements", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            advertisementId: chosen.id,
            event: "impression",
          }),
        });
      })
      .catch(() => null);

    return () => {
      active = false;
    };
  }, [position]);

  if (!ad) return null;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#EAE7F1] bg-white shadow-sm">
      <a
        href={ad.targetUrl}
        target="_blank"
        rel="noopener noreferrer sponsored"
        onClick={() => {
          void fetch("/api/advertisements", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              advertisementId: ad.id,
              event: "click",
            }),
          });
        }}
        className="block relative"
      >
        <span className="absolute right-2 top-2 rounded bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white">
          Publicidade
        </span>
        {ad.mediaType === "VIDEO" ? (
          <video
            src={ad.mediaUrl}
            autoPlay
            muted
            loop
            playsInline
            className="max-h-44 w-full object-cover"
          />
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={ad.mediaUrl}
            alt={ad.title}
            loading="lazy"
            className="max-h-44 w-full object-cover"
          />
        )}
      </a>
    </div>
  );
}
