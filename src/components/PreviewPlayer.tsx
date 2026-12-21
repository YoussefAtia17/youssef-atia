"use client";

import { useEffect, useRef, useState } from "react";

export type Clip = { label?: string; src: string; poster?: string };
export type PlayerText = { play: string; pause: string; seek: string };

const time = (s: number) => {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

/**
 * A muted project clip with its own controls: play / pause, a seek bar and the time.
 * With more than one clip, tabs above the video switch between them (e.g. mobile, desktop).
 * Clicking the video also toggles play.
 */
export function PreviewPlayer({ clips, t, className = "" }: { clips: Clip[]; t: PlayerText; className?: string }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [now, setNow] = useState(0);
  const [length, setLength] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const clip = clips[index];

  // A new clip starts from the top and plays.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    setNow(0);
    v.currentTime = 0;
    v.play().then(
      () => setPlaying(true),
      () => setPlaying(false),
    );
  }, [index]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  const seek = (value: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = value;
    setNow(value);
  };

  return (
    <div className={`flex flex-col ${className}`}>
      {clips.length > 1 && (
        <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-border bg-surface-2/60 p-1.5 text-xs">
          {clips.map((c, i) => (
            <button
              key={c.src}
              type="button"
              role="tab"
              aria-selected={i === index}
              onClick={() => setIndex(i)}
              className={`shrink-0 rounded-md px-3 py-1.5 font-medium transition ${
                i === index ? "bg-accent text-background" : "text-muted hover:bg-surface hover:text-foreground"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      <div className="relative aspect-video w-full overflow-hidden bg-black">
        <video
          key={clip.src}
          ref={video}
          src={clip.src}
          poster={clip.poster}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          onClick={toggle}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setNow(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setLength(e.currentTarget.duration)}
          className="absolute inset-0 size-full cursor-pointer object-cover object-top"
        />
      </div>

      <div className="flex items-center gap-3 border-t border-border bg-surface-2/60 px-3 py-2 font-mono text-[11px] text-muted" dir="ltr">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? t.pause : t.play}
          className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-background transition hover:brightness-110"
        >
          {playing ? (
            <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden>
              <rect x="3" y="2" width="3.5" height="12" rx="1" />
              <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" className="size-3.5 translate-x-px" fill="currentColor" aria-hidden>
              <path d="M4 2.5v11a1 1 0 0 0 1.5.86l9-5.5a1 1 0 0 0 0-1.72l-9-5.5A1 1 0 0 0 4 2.5Z" />
            </svg>
          )}
        </button>
        <span className="w-9 shrink-0 tabular-nums">{time(now)}</span>
        <input
          type="range"
          min={0}
          max={length || 0}
          step={0.1}
          value={Math.min(now, length || 0)}
          onChange={(e) => seek(Number(e.target.value))}
          aria-label={t.seek}
          className="h-1 w-full cursor-pointer accent-[var(--accent)]"
          style={{ accentColor: "var(--accent)" }}
        />
        <span className="w-9 shrink-0 text-end tabular-nums">{time(length)}</span>
      </div>
    </div>
  );
}
