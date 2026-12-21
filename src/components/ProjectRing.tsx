"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ExternalIcon, GithubIcon, LockIcon } from "./icons";

export type RingItem = {
  slug: string;
  title: string;
  summary: string;
  context: string;
  stack: string[];
  kinds: string[];
  badge?: string;
  image?: string;
  video?: string;
  cover: string;
  live?: string;
  github?: string;
  privateCode?: boolean;
  href: string;
};

export type RingText = {
  prev: string;
  next: string;
  hint: string;
  open: string;
  close: string;
  description: string;
  stack: string;
  caseStudy: string;
  live: string;
  code: string;
  privateCode: string;
  of: string;
};

const DRAG_DEG_PER_PX = 0.22;
const fade = [1, 0.7, 0.3, 0.06, 0];

/**
 * The projects as a 3D ring of cards. Spin it with the arrows, a drag or swipe, or the arrow keys.
 * Tapping the card in front grows its preview into the middle of the screen (a view transition
 * where supported), with what the project does underneath and the tools beside it.
 */
export function ProjectRing({ items, t, rtl }: { items: RingItem[]; t: RingText; rtl: boolean }) {
  const n = items.length;
  const step = 360 / n;
  const sign = rtl ? -1 : 1;
  const [turn, setTurn] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const active = ((turn % n) + n) % n;

  const section = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const media = useRef<(HTMLDivElement | null)[]>([]);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const drag = useRef({ x: 0, on: false, moved: false });
  const [inView, setInView] = useState(false);

  const goTo = (i: number) => {
    const half = Math.floor(n / 2);
    const d = ((((i - active) % n) + n + half) % n) - half;
    setTurn((v) => v + d);
  };

  /** Runs a state change as a view transition when the browser can, so the preview morphs. */
  const morph = useCallback((update: () => void) => {
    const html = document.documentElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) {
      update();
      return Promise.resolve();
    }
    html.classList.add("vt-work");
    const vt = document.startViewTransition(() => flushSync(update));
    return vt.finished.finally(() => html.classList.remove("vt-work"));
  }, []);

  const openAt = (i: number) => {
    const m = media.current[i];
    if (m) m.style.viewTransitionName = "work-media";
    morph(() => {
      if (m) m.style.viewTransitionName = "";
      setOpen(i);
    });
  };

  const close = useCallback(() => {
    if (open === null) return;
    const i = open;
    const m = media.current[i];
    morph(() => {
      setOpen(null);
      if (m) m.style.viewTransitionName = "work-media";
    }).then(() => {
      if (m) m.style.viewTransitionName = "";
      cards.current[i]?.focus({ preventScroll: true });
    });
  }, [open, morph]);

  // Escape closes, the page behind stops scrolling, focus goes into the dialog.
  useEffect(() => {
    if (open === null) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    closeBtn.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prev;
      removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Only the card in front plays its clip, and only while the ring is on screen.
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    media.current.forEach((m, i) => {
      const v = m?.querySelector("video");
      if (!v) return;
      if (i === active && inView && open === null && !reduce && !saveData) {
        v.play()
          .then(() => v.setAttribute("data-playing", ""))
          .catch(() => {});
      } else {
        v.pause();
      }
    });
  }, [active, inView, open]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, on: true, moved: false };
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - drag.current.x;
      if (Math.abs(dx) > 6 && !drag.current.moved) {
        drag.current.moved = true;
        ring.current?.setAttribute("data-dragging", "");
      }
      if (drag.current.moved) ring.current?.style.setProperty("--drag", `${dx * DRAG_DEG_PER_PX}deg`);
    };
    const up = (ev: PointerEvent) => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      const el = ring.current;
      if (!drag.current.moved || !el) return;
      const deg = (ev.clientX - drag.current.x) * DRAG_DEG_PER_PX;
      let steps = Math.round((-sign * deg) / step);
      if (steps === 0 && Math.abs(deg) > 8) steps = deg > 0 ? -sign : sign;
      el.removeAttribute("data-dragging");
      el.style.setProperty("--drag", "0deg");
      setTurn((v) => v + steps);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
  };

  /** Finds the card under the pointer from its on-screen box, front card first, then its neighbours. */
  const onStageClick = (e: React.MouseEvent) => {
    if (drag.current.moved || e.detail === 0) return;
    const order = [0, 1, -1, 2, -2].map((d) => (((active + d) % n) + n) % n);
    for (const i of order) {
      const r = cards.current[i]?.getBoundingClientRect();
      if (r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        if (i === active) openAt(i);
        else goTo(i);
        return;
      }
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") setTurn((v) => v + sign);
    else if (e.key === "ArrowLeft") setTurn((v) => v - sign);
    else return;
    e.preventDefault();
  };

  // Keep focus on the card that comes to the front when the keyboard spins the ring.
  useEffect(() => {
    if (cards.current.some((c) => c === document.activeElement)) cards.current[active]?.focus({ preventScroll: true });
  }, [active]);

  const current = items[active];
  const shown = open === null ? null : items[open];

  return (
    <div ref={section}>
      <div className="mb-6 flex items-center justify-between gap-4 font-mono text-xs text-muted">
        <span dir="ltr">
          <span className="text-accent">{String(active + 1).padStart(2, "0")}</span> / {String(n).padStart(2, "0")}
        </span>
        <span className="hidden text-end sm:block">{t.hint}</span>
      </div>

      <div
        className="orbit-stage relative -mx-6 overflow-hidden select-none"
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        onDragStart={(e) => e.preventDefault()}
        onClick={onStageClick}
        style={{ "--n": n } as React.CSSProperties}
      >
        <div className="orbit-floor" aria-hidden />
        <div
          ref={ring}
          className="orbit"
          style={{ "--rot": `${-sign * turn * step}deg` } as React.CSSProperties}
        >
          {items.map((p, i) => {
            const dist = Math.min(Math.abs(i - active), n - Math.abs(i - active));
            const front = i === active;
            return (
              <button
                key={p.slug}
                ref={(el) => {
                  cards.current[i] = el;
                }}
                type="button"
                tabIndex={front ? 0 : -1}
                aria-label={front ? `${t.open}: ${p.title}` : p.title}
                aria-hidden={dist > 2 || undefined}
                onClick={(e) => {
                  // Pointer clicks are routed by the stage (3D hit testing is unreliable); this handles the keyboard.
                  if (e.detail !== 0) return;
                  if (front) openAt(i);
                  else goTo(i);
                }}
                className="orbit-card group"
                data-front={front || undefined}
                style={
                  {
                    "--i": sign * i,
                    opacity: fade[Math.min(dist, fade.length - 1)],
                    pointerEvents: dist > 2 ? "none" : undefined,
                  } as React.CSSProperties
                }
              >
                <span className="flex h-8 items-center gap-1.5 border-b border-border bg-surface-2/80 px-3" dir="ltr">
                  <span className="size-2 rounded-full bg-[#ff5f57]" />
                  <span className="size-2 rounded-full bg-[#febc2e]" />
                  <span className="size-2 rounded-full bg-[#28c840]" />
                  <span className="ms-2 truncate font-mono text-[10px] text-muted">{p.slug}.app</span>
                </span>
                <div
                  ref={(el) => {
                    media.current[i] = el;
                  }}
                  className={`relative aspect-[16/10] overflow-hidden bg-gradient-to-br ${p.cover}`}
                >
                  {p.image && (
                    <Image
                      quality={75}
                      src={p.image}
                      alt=""
                      fill
                      draggable={false}
                      sizes="(min-width: 640px) 420px, 70vw"
                      className="object-cover object-top"
                    />
                  )}
                  {p.video && (
                    <video
                      src={p.video}
                      muted
                      loop
                      playsInline
                      preload="none"
                      aria-hidden
                      tabIndex={-1}
                      className="absolute inset-0 size-full object-cover object-top opacity-0 transition-opacity duration-700 data-[playing]:opacity-100"
                    />
                  )}
                </div>
                <span className="flex items-center justify-between gap-3 px-4 py-3 text-start">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold sm:text-base">{p.title}</span>
                    <span className="mt-0.5 flex gap-2 font-mono text-[10px] text-accent" dir="ltr">
                      {p.kinds.map((k) => (
                        <span key={k}>--{k}</span>
                      ))}
                    </span>
                  </span>
                  <span className="orbit-open grid size-8 shrink-0 place-items-center rounded-full border border-accent/40 text-accent" aria-hidden>
                    <span className="text-lg leading-none">+</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => setTurn((v) => v - 1)}
          aria-label={t.prev}
          className="grid size-11 place-items-center rounded-full border border-border bg-surface text-lg transition hover:border-accent/50 hover:text-accent"
        >
          <span className="inline-block rtl:rotate-180">←</span>
        </button>
        <p className="w-60 text-center text-sm sm:w-80" aria-live="polite">
          <span className="block truncate font-semibold">{current.title}</span>
          {current.badge && <span className="block truncate text-xs text-muted">{current.badge}</span>}
        </p>
        <button
          type="button"
          onClick={() => setTurn((v) => v + 1)}
          aria-label={t.next}
          className="grid size-11 place-items-center rounded-full border border-border bg-surface text-lg transition hover:border-accent/50 hover:text-accent"
        >
          <span className="inline-block rtl:rotate-180">→</span>
        </button>
      </div>

      {shown && (
        <div className="work-backdrop fixed inset-0 z-[60] overflow-y-auto bg-background/80 backdrop-blur-md" onClick={close}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="work-title"
            className="mx-auto my-4 max-w-5xl px-3 sm:my-10 sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl shadow-black/40">
              <div className="flex h-11 items-center gap-2 border-b border-border bg-surface-2/80 px-4" dir="ltr">
                <span className="size-2.5 rounded-full bg-[#ff5f57]" />
                <span className="size-2.5 rounded-full bg-[#febc2e]" />
                <span className="size-2.5 rounded-full bg-[#28c840]" />
                <span className="ms-3 truncate font-mono text-xs text-muted">{shown.slug}.app</span>
                <button
                  ref={closeBtn}
                  type="button"
                  onClick={close}
                  aria-label={t.close}
                  className="ms-auto grid size-8 place-items-center rounded-full border border-border text-muted transition hover:border-accent/50 hover:text-foreground"
                >
                  ✕
                </button>
              </div>

              <div className={`relative aspect-[16/10] max-h-[62vh] w-full overflow-hidden bg-gradient-to-br sm:aspect-[16/9] ${shown.cover}`} style={{ viewTransitionName: "work-media" }}>
                {shown.image && (
                  <Image quality={90} src={shown.image} alt={shown.title} fill sizes="(min-width: 1024px) 1000px, 100vw" className="object-cover object-top" />
                )}
                {shown.video && (
                  <video
                    src={shown.video}
                    muted
                    loop
                    playsInline
                    autoPlay
                    aria-hidden
                    tabIndex={-1}
                    className="absolute inset-0 size-full object-cover object-top"
                  />
                )}
              </div>

              <div className="work-body grid gap-8 p-5 sm:p-8 md:grid-cols-[1.6fr_1fr]">
                <div>
                  <p className="flex flex-wrap gap-x-3 font-mono text-xs text-accent" dir="ltr">
                    {shown.kinds.map((k) => (
                      <span key={k}>--{k}</span>
                    ))}
                    {shown.badge && (
                      <span className="text-muted" dir="auto">
                        {"// "}
                        {shown.badge}
                      </span>
                    )}
                  </p>
                  <h3 id="work-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                    {shown.title}
                  </h3>
                  <p className="mt-6 font-mono text-xs text-accent-2">
                    {"// "}
                    {t.description}
                  </p>
                  <p className="mt-2 leading-relaxed">{shown.summary}</p>
                  <p className="mt-3 leading-relaxed text-muted">{shown.context}</p>

                  <div className="mt-8 flex flex-wrap gap-2 font-mono text-xs">
                    <Link
                      href={shown.href}
                      className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 font-medium text-black transition hover:brightness-110"
                    >
                      {t.caseStudy} <span className="inline-block rtl:rotate-180">→</span>
                    </Link>
                    {shown.live && (
                      <a
                        href={shown.live}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-accent/10 px-4 py-2 text-accent transition hover:bg-accent/20"
                      >
                        <ExternalIcon className="size-3.5" /> {t.live}
                      </a>
                    )}
                    {shown.github && (
                      <a
                        href={shown.github}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 transition hover:border-accent/50"
                      >
                        <GithubIcon className="size-3.5" /> {t.code}
                      </a>
                    )}
                    {shown.privateCode && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-muted">
                        <LockIcon className="size-3.5" /> {t.privateCode}
                      </span>
                    )}
                  </div>
                </div>

                <aside className="work-tools self-start rounded-xl border border-border bg-surface-2/40 p-5 font-mono text-sm" dir="ltr">
                  <p className="text-xs text-muted">
                    <span className="text-accent-2">&quot;stack&quot;</span>: [{" "}
                    <span className="font-sans" dir="auto">
                      {"// "}
                      {t.stack}
                    </span>
                  </p>
                  <ul className="mt-2 space-y-1.5 ps-4">
                    {shown.stack.map((s, i) => (
                      <li key={s} className="work-tool" style={{ animationDelay: `${200 + i * 60}ms` }}>
                        <span className="text-accent">&quot;{s}&quot;</span>
                        <span className="text-muted">{i < shown.stack.length - 1 ? "," : ""}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-muted">]</p>
                </aside>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
