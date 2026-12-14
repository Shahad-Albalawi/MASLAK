"use client";

import { useEffect, useRef } from "react";

// Minimal typing for the parts of the YouTube IFrame API we use.
interface YTPlayer { destroy(): void }
interface YTNamespace {
  Player: new (el: HTMLElement, opts: {
    videoId: string;
    host?: string;
    playerVars?: Record<string, string | number>;
    events?: { onStateChange?: (e: { data: number }) => void };
  }) => YTPlayer;
}
declare global {
  interface Window { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void }
}

let apiPromise: Promise<YTNamespace> | null = null;
function loadApi() {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    if (window.YT?.Player) return resolve(window.YT);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(window.YT!); };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(s);
  });
  return apiPromise;
}

/** Embedded YouTube video that reports when it has been watched to the end. */
export function YouTubePlayer({ videoId, title, onEnded }: { videoId: string; title: string; onEnded?: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const ended = useRef(onEnded);
  useEffect(() => { ended.current = onEnded; }, [onEnded]);

  useEffect(() => {
    let player: YTPlayer | null = null;
    let cancelled = false;
    const mount = document.createElement("div");
    host.current?.appendChild(mount);
    loadApi().then((YT) => {
      if (cancelled) return;
      player = new YT.Player(mount, {
        videoId,
        host: "https://www.youtube-nocookie.com",
        playerVars: { rel: 0, modestbranding: 1, hl: "ar" },
        events: { onStateChange: (e) => { if (e.data === 0) ended.current?.(); } },
      });
    });
    return () => { cancelled = true; player?.destroy(); mount.remove(); };
  }, [videoId]);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-card bg-[#0a0e23] [&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:size-full" aria-label={title}>
      <div ref={host} className="absolute inset-0" />
    </div>
  );
}
