"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ExternalIcon, GithubIcon, LockIcon } from "./icons";
import { PreviewPlayer, type Clip, type PlayerText } from "./PreviewPlayer";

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
  site?: string;
  /** Clips for the player in the opened view (falls back to `video`). */
  clips?: Clip[];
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
  site: string;
  player: PlayerText;
  code: string;
  privateCode: string;
  of: string;
};

/** Size of every card beside the front one. */
const SIDE = 0.66;
const wrap = (v: number, n: number) => ((((v + n / 2) % n) + n) % n) - n / 2;

/**
 * The projects as a calm looping row: the one in front is big and plays its clip, the others sit
 * flat beside it, a bit smaller and dimmer, with a gap between each.
 * Spin it with the arrows, a drag or swipe, or the arrow keys; the ring leans after the mouse.
 * Tapping the card in front grows its preview into the middle of the screen (a view transition
 * where supported), with what the project does underneath and the tools beside it.
 * Cards are laid out flat (2D transforms set each frame), so clicks land on the card you see.
 */
export function ProjectRing({ items, t, rtl }: { items: RingItem[]; t: RingText; rtl: boolean }) {
  const n = items.length;
  const sign = rtl ? -1 : 1;
  const [turn, setTurn] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const active = ((turn % n) + n) % n;

  const section = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const media = useRef<(HTMLDivElement | null)[]>([]);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const drag = useRef({ x: 0, from: 0, on: false, moved: false, lastX: 0, lastT: 0, v: 0 });
  const [inView, setInView] = useState(false);

  // Everything that moves lives here and is written straight to the DOM in one rAF loop.
  const anim = useRef({ pos: 0, target: 0, mx: 0, my: 0, tx: 0, ty: 0, W: 0, d1: 0, d2: 0, frame: 0, last: 0, hold: false, reduce: false });

  const kickRef = useRef<() => void>(() => {});
  const kick = () => kickRef.current();

  // Sizes: the front card's width, the ring's radius and how high the back of the ring sits.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const a = anim.current;
    const paint = (now: number) => {
      a.frame = 0;
      // Time-based easing, so it settles just as fast at 60 or 120 Hz: about a third of a second,
      // like a native scroll snapping into place.
      const dt = Math.min(64, a.last ? now - a.last : 16.7);
      a.last = now;
      const k = a.reduce ? 1 : 1 - Math.exp(-dt / 70);
      if (!drag.current.on && !a.hold) a.pos += (a.target - a.pos) * k;
      const lean = 1 - Math.exp(-dt / 200);
      a.mx += (a.tx - a.mx) * lean;
      a.my += (a.ty - a.my) * lean;
      // A calm flat row: the front card big in the middle, its neighbours a bit smaller on each
      // side with a gap between them, nothing tilted and nothing overlapping. The rest slide in
      // from the edges as you spin, and the row loops. Every curve is smooth in r.
      const lo = -Math.floor(n / 2) - 0.5;
      cards.current.forEach((card, i) => {
        if (!card) return;
        const rel = ((((i - a.pos - lo) % n) + n) % n) + lo;
        const r = Math.abs(rel);
        const dir = Math.sign(rel);
        const e = Math.sin((Math.min(r, 1) * Math.PI) / 2);
        const front = 1 - e;
        const x = sign * dir * (a.d2 * r + (a.d1 - a.d2) * e) + a.mx * 12 * front;
        const y = a.my * 10;
        const scale = 1 - (1 - SIDE) * e;
        const ry = a.mx * 6 * front ** 2;
        const rx = -a.my * 5 * front ** 2;
        const fade = Math.min(1, (rel - lo) / 0.5, (lo + n - rel) / 0.5);
        card.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) perspective(1400px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        card.style.zIndex = String(100 - Math.round(r * 10));
        card.style.opacity = Math.max(0, fade).toFixed(3);
        card.style.visibility = fade <= 0.01 ? "hidden" : "";
        card.style.setProperty("--dim", (0.45 * e).toFixed(3));
      });
      const moving = Math.abs(a.target - a.pos) > 0.0005 || Math.abs(a.tx - a.mx) > 0.002 || Math.abs(a.ty - a.my) > 0.002;
      if (moving || drag.current.on || a.hold) a.frame = requestAnimationFrame(paint);
      else {
        a.pos = a.target;
        a.last = 0;
      }
    };
    const kick = () => {
      if (!a.frame) a.frame = requestAnimationFrame(paint);
    };
    kickRef.current = kick;
    a.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const layout = () => {
      const W = el.clientWidth;
      const small = W < 640;
      // The front card gets most of the width so the preview reads well; its neighbours peek in
      // from the edges (dimmed) to show there's more to swipe to.
      const gap = small ? 12 : 28;
      const cw = small ? W * 0.84 : Math.min(W * 0.6, 900);
      el.style.setProperty("--cw", `${cw}px`);
      const ch = cards.current[0]?.offsetHeight ?? cw * 0.7;
      el.style.setProperty("--oy", `${ch / 2 + 40}px`);
      el.style.height = `${ch + 80}px`;
      // Centre to centre: front to first neighbour, then neighbour to neighbour (same size).
      Object.assign(a, { W, d1: cw / 2 + gap + (cw * SIDE) / 2, d2: cw * SIDE + gap });
      kick();
    };
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(el);

    // A sideways trackpad swipe (or shift + wheel) moves the row under your fingers, then it snaps
    // to the nearest card once you let go. Up/down still scrolls the page.
    let idle = 0;
    const onWheel = (e: WheelEvent) => {
      const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return;
      e.preventDefault();
      a.hold = true;
      a.pos += (sign * dx) / (a.d1 || 400);
      kick();
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        a.hold = false;
        const landing = Math.round(a.pos);
        a.target = landing;
        setTurn(landing);
        kick();
      }, 90);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      clearTimeout(idle);
      ro.disconnect();
      cancelAnimationFrame(a.frame);
      a.frame = 0;
    };
  }, [n, sign]);

  useEffect(() => {
    anim.current.target = turn;
    kickRef.current();
  }, [turn]);

  const goTo = (i: number) => setTurn((v) => v + Math.round(wrap(i - active, n)));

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
    const a = anim.current;
    drag.current = { x: e.clientX, from: a.pos, on: true, moved: false, lastX: e.clientX, lastT: performance.now(), v: 0 };
    // One card step is the distance between card centres, so the row stays under your finger.
    const perStep = a.d1 || 400;
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - drag.current.x;
      if (Math.abs(dx) > 6) drag.current.moved = true;
      if (!drag.current.moved) return;
      const now = performance.now();
      drag.current.v = (ev.clientX - drag.current.lastX) / Math.max(1, now - drag.current.lastT);
      drag.current.lastX = ev.clientX;
      drag.current.lastT = now;
      a.pos = drag.current.from - (sign * dx) / perStep;
      kick();
    };
    const up = () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      drag.current.on = false;
      if (!drag.current.moved) return;
      // A flick carries the row on, like a native scroll: further the faster you throw it.
      const v = performance.now() - drag.current.lastT > 80 ? 0 : drag.current.v;
      let landing = Math.round(a.pos - (sign * v * 260) / perStep);
      const start = Math.round(drag.current.from);
      // Any real flick moves at least one card, even a short one.
      if (landing === start && Math.abs(v) > 0.25) landing = start - sign * Math.sign(v);
      landing = Math.max(start - 3, Math.min(start + 3, landing));
      setTurn(landing);
      anim.current.target = landing;
      kick();
      setTimeout(() => (drag.current.moved = false), 0);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
  };

  // The ring leans after the mouse: up moves it up, sideways turns the front card a little.
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || anim.current.reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    anim.current.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    anim.current.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    kick();
  };
  const onPointerLeave = () => {
    anim.current.tx = 0;
    anim.current.ty = 0;
    kick();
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
        ref={stage}
        className="orbit-stage relative overflow-hidden select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onKeyDown={onKeyDown}
        onDragStart={(e) => e.preventDefault()}
      >
        <div className="orbit-floor" aria-hidden />
        {items.map((p, i) => {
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
              onClick={() => {
                if (drag.current.moved) return;
                if (front) openAt(i);
                else goTo(i);
              }}
              className="orbit-card group"
              data-front={front || undefined}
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
                className={`relative aspect-video overflow-hidden bg-gradient-to-br ${p.cover}`}
              >
                {p.image && (
                  <Image
                    quality={75}
                    src={p.image}
                    alt=""
                    fill
                    draggable={false}
                    sizes="(min-width: 1024px) 720px, 80vw"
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
              <span className="orbit-dim" aria-hidden />
            </button>
          );
        })}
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
      <div className="mt-5 flex justify-center gap-2" dir="ltr">
        {items.map((it, i) => (
          <button
            key={it.slug}
            type="button"
            onClick={() => goTo(i)}
            aria-label={it.title}
            aria-current={i === active}
            className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? "w-8 bg-accent" : "w-1.5 bg-border hover:bg-muted"}`}
          />
        ))}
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

              {shown.clips?.length ? (
                <div style={{ viewTransitionName: "work-media" }}>
                  <PreviewPlayer key={shown.slug} clips={shown.clips} t={t.player} />
                </div>
              ) : (
                <div className={`relative aspect-video w-full overflow-hidden bg-gradient-to-br ${shown.cover}`} style={{ viewTransitionName: "work-media" }}>
                  {shown.image && (
                    <Image quality={90} src={shown.image} alt={shown.title} fill sizes="(min-width: 1024px) 1000px, 100vw" className="object-cover object-top" />
                  )}
                </div>
              )}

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
                      className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 font-medium text-background transition hover:brightness-110"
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
                    {shown.site && (
                      <a
                        href={shown.site}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-accent/10 px-4 py-2 text-accent transition hover:bg-accent/20"
                      >
                        <ExternalIcon className="size-3.5" /> {t.site}
                        <span className="text-accent/70" dir="ltr">
                          {new URL(shown.site).host}
                        </span>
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
