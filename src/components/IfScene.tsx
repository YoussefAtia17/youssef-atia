"use client";

import { useEffect, useRef } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import { whatsappUrl } from "@/content/profile";
import { WhatsAppIcon } from "./icons";

type Dict = Dictionary["cta"];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** 0 → 1 while p goes from a to b. */
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => 1 - (1 - t) ** 3;

/**
 * The closing pitch as a sentence that builds itself as you scroll, in plain words anyone can read.
 * A giant `if()` fills the screen, then shrinks into the first word of "if you work with us", the
 * rest of the sentence types itself in, then what you get, and the struck-out other option. Scroll position drives CSS variables;
 * nothing re-renders while scrolling.
 */
export function IfScene({ dict, rtl }: { dict: Dict; rtl: boolean }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const stage = el.querySelector<HTMLElement>("[data-stage]")!;
    const big = el.querySelector<HTMLElement>("[data-big-if]")!;
    const target = el.querySelector<HTMLElement>("[data-if]")!;
    const cond = el.querySelector<HTMLElement>("[data-cond]")!;

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("if-static");
      return;
    }

    // Offsets ignore transforms, so these can be measured at any point of the animation.
    const offset = (node: HTMLElement) => {
      let x = 0;
      let y = 0;
      for (let n: HTMLElement | null = node; n && n !== stage; n = n.offsetParent as HTMLElement | null) {
        x += n.offsetLeft;
        y += n.offsetTop;
      }
      return { x: x + node.offsetWidth / 2, y: y + node.offsetHeight / 2, w: node.offsetWidth };
    };
    const measure = () => {
      const a = offset(big);
      const b = offset(target);
      el.style.setProperty("--dx", `${b.x - a.x}px`);
      el.style.setProperty("--dy", `${b.y - a.y}px`);
      el.style.setProperty("--k", `${parseFloat(getComputedStyle(target).fontSize) / parseFloat(getComputedStyle(big).fontSize)}`);
      el.style.setProperty("--cw", `${cond.scrollWidth}px`);
    };

    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight));
      const set = (k: string, v: number) => el.style.setProperty(k, v.toFixed(4));
      set("--a", ease(span(p, 0.06, 0.3)));
      set("--b", span(p, 0.3, 0.42));
      for (let i = 0; i < 3; i++) set(`--l${i}`, ease(span(p, 0.44 + i * 0.09, 0.52 + i * 0.09)));
      set("--d", ease(span(p, 0.74, 0.84)));
      set("--s", span(p, 0.84, 0.9));
      const cta = ease(span(p, 0.88, 0.96));
      set("--cta", cta);
      el.toggleAttribute("data-cta", cta > 0.05);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    update();
    document.fonts?.ready.then(measure);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section ref={root} aria-label={dict.label} className="if-scene relative border-t border-border">
      <div data-stage className="if-stage sticky top-0 flex h-svh items-center overflow-hidden">
        <div className="glow absolute start-1/2 top-1/2 -z-10 size-[40rem] -translate-1/2 rtl:translate-x-1/2" aria-hidden />

        {/* An outline of the word rises behind the sentence once the word has flown, as in the section intros. */}
        <p
          className={`if-big if-ghost pointer-events-none absolute inset-0 flex items-center justify-center font-bold ${rtl ? "font-sans" : "font-mono"}`}
          dir="ltr"
          aria-hidden
        >
          {rtl ? dict.word : "if()"}
        </p>

        {/* The giant if() that opens the scene, flown into the sentence by --a. In Arabic it turns into لو as it lands. */}
        <p className="if-big pointer-events-none absolute inset-0 flex items-center justify-center font-mono font-bold" dir="ltr" aria-hidden>
          <span data-big-if className="if-big-word relative inline-block text-accent">
            <span className={rtl ? "if-big-en" : undefined}>if</span>
            {rtl && <span className="if-big-ar absolute inset-0 flex items-center justify-center font-sans">{dict.word}</span>}
          </span>
          <span className="if-big-parens text-muted/40">()</span>
        </p>
        <p className="if-scroll absolute inset-x-0 bottom-8 text-center font-mono text-xs text-muted" aria-hidden>
          {dict.scroll} ↓
        </p>

        <div className="mx-auto w-full max-w-4xl px-6">
          <h2 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
            <span data-if className={`if-kw inline-block text-accent ${rtl ? "" : "font-mono"}`}>
              {dict.word}
            </span>{" "}
            <span className="if-cond-wrap inline-block overflow-hidden whitespace-nowrap align-bottom">
              <span data-cond className="if-cond inline-block">
                {dict.cond}
              </span>
            </span>
            <span className="if-caret" aria-hidden />
          </h2>

          <ul className="mt-10 space-y-5 sm:mt-12">
            {dict.points.map((point, i) => (
              <li key={point} className="if-line flex items-start gap-4 text-lg leading-snug text-foreground/80 sm:text-2xl" style={{ "--l": `var(--l${i})` } as React.CSSProperties}>
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-accent/40 bg-accent/10 text-accent sm:mt-1 sm:size-8" aria-hidden>
                  <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path className="if-check" pathLength={1} d="M3.5 8.5l3 3 6-7" />
                  </svg>
                </span>
                <span>
                  {point.split("**").map((part, j) =>
                    j % 2 ? (
                      <span key={j} className="if-mark relative whitespace-nowrap text-foreground">
                        {part}
                      </span>
                    ) : (
                      part
                    ),
                  )}
                </span>
              </li>
            ))}
          </ul>

          <p className="if-else mt-8 text-lg text-muted sm:text-2xl">
            {dict.elseLead} <span className="if-strike relative">{dict.elseRest}</span>
          </p>

          <div className="if-cta mt-10 flex flex-wrap gap-3">
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 font-medium text-background shadow-[0_0_40px_-8px_var(--accent)] transition hover:brightness-110"
            >
              {dict.button} <span className="inline-block rtl:rotate-180">→</span>
            </a>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#25d366]/40 bg-[#25d366]/10 px-7 py-3.5 font-medium text-[#25d366] transition hover:bg-[#25d366]/20"
              >
                <WhatsAppIcon className="size-4" /> {dict.whatsapp}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
