"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type ViewerCert = { name: string; issuer: string; date?: string; image: string; url?: string };
type Labels = { close: string; next: string; prev: string; verify: string };

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Opens a certificate in a framed viewer on the page instead of a new tab.
 * The cards stay plain links to the image (so they still work without JS); this listens for clicks
 * on `a[data-cert]` and takes over. Native <dialog> gives focus handling and Esc; arrows follow
 * reading direction and touch users can swipe.
 */
export function CertificateViewer({ certs, labels, rtl }: { certs: ViewerCert[]; labels: Labels; rtl: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const count = certs.length;

  const go = useCallback((step: number) => setIndex((i) => (i === null ? i : (i + step + count) % count)), [count]);
  const close = () => dialog.current?.close();

  // Take over clicks on the certificate cards (a normal click only; ctrl/cmd-click still opens a tab).
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest<HTMLAnchorElement>("a[data-cert]");
      if (!link) return;
      e.preventDefault();
      setIndex(Number(link.dataset.cert));
      dialog.current?.showModal();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Lock page scroll while it's open.
  const isOpen = index !== null;
  useEffect(() => {
    if (!isOpen) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = "";
    };
  }, [isOpen]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    go(e.key === (rtl ? "ArrowLeft" : "ArrowRight") ? 1 : -1);
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) < 50) return;
    go((rtl ? dx > 0 : dx < 0) ? 1 : -1);
  };

  const cert = index === null ? null : certs[index];
  const arrow = "grid size-11 shrink-0 place-items-center rounded-full glass text-lg transition hover:scale-105 active:scale-95";

  return (
    <dialog
      ref={dialog}
      onClose={() => setIndex(null)}
      onClick={(e) => e.target === e.currentTarget && close()}
      onKeyDown={onKey}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={onTouchEnd}
      aria-label={cert?.name}
      className="lightbox m-0 size-full max-h-none max-w-none bg-transparent p-0 text-foreground backdrop:bg-black/85 backdrop:backdrop-blur-xl"
    >
      {cert && index !== null && (
        <div className="flex size-full flex-col items-center justify-center gap-5 px-4 py-6 sm:px-8" onClick={(e) => e.target === e.currentTarget && close()}>
          {/* Top: counter and close */}
          <div className="flex w-full max-w-5xl items-center justify-between">
            <span className="font-mono text-xs text-white/60" dir="ltr">
              {pad(index + 1)} / {pad(count)}
            </span>
            <button type="button" onClick={close} aria-label={labels.close} className="grid size-10 place-items-center rounded-full glass text-white/90 transition hover:scale-105">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          {/* The framed certificate, with arrows on either side */}
          <div className="flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center gap-3 sm:gap-6">
            <button type="button" onClick={() => go(-1)} aria-label={labels.prev} className={`${arrow} hidden sm:grid`}>
              <span className="rtl:-scale-x-100">←</span>
            </button>

            <figure className="cert-frame relative flex max-h-full min-h-0 items-center justify-center">
              <span className="photo-corners pointer-events-none absolute inset-2.5" aria-hidden />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={cert.image}
                src={cert.image}
                alt={cert.name}
                className="lightbox-img block max-h-[min(68dvh,720px)] w-auto max-w-full rounded-[3px] object-contain"
              />
            </figure>

            <button type="button" onClick={() => go(1)} aria-label={labels.next} className={`${arrow} hidden sm:grid`}>
              <span className="rtl:-scale-x-100">→</span>
            </button>
          </div>

          {/* Caption */}
          <div key={index} className="lightbox-img flex w-full max-w-3xl flex-col items-center gap-2 text-center text-white">
            <p className="text-lg font-semibold leading-snug sm:text-xl">
              <bdi>{cert.name}</bdi>
            </p>
            <p className="font-mono text-xs text-white/60">
              <bdi>{cert.issuer}</bdi>
              {cert.date && <> · {cert.date}</>}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <button type="button" onClick={() => go(-1)} aria-label={labels.prev} className={`${arrow} size-10 sm:hidden`}>
                <span className="rtl:-scale-x-100">←</span>
              </button>
              {cert.url && (
                <a href={cert.url} target="_blank" rel="noreferrer" className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-white/85">
                  {labels.verify} ↗
                </a>
              )}
              <button type="button" onClick={() => go(1)} aria-label={labels.next} className={`${arrow} size-10 sm:hidden`}>
                <span className="rtl:-scale-x-100">→</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
