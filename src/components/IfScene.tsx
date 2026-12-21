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
 * The closing pitch, written as an if statement that builds itself as you scroll.
 * A giant `if()` fills the screen, shrinks into the first line of the code, the condition types
 * itself in, then the body lines and the else branch follow. Scroll position drives CSS variables;
 * nothing re-renders while scrolling.
 */
export function IfScene({ dict }: { dict: Dict }) {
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
      el.style.setProperty("--k", `${b.w / a.w}`);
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

        {/* The giant if() that opens the scene, flown into the code by --a. */}
        <p className="if-big pointer-events-none absolute inset-0 flex items-center justify-center font-mono font-bold" dir="ltr" aria-hidden>
          <span data-big-if className="if-big-word inline-block text-accent">
            if
          </span>
          <span className="if-big-parens text-muted/40">()</span>
        </p>
        <p className="if-scroll absolute inset-x-0 bottom-8 text-center font-mono text-xs text-muted" aria-hidden>
          {dict.scroll} ↓
        </p>

        <div className="mx-auto w-full max-w-4xl px-6">
          <h2 className="sr-only">
            {dict.label}: {dict.lines.map((l) => l.comment).join(", ")}
          </h2>
          <div className="if-code font-mono text-base leading-[2.1] sm:text-2xl" dir="ltr" aria-hidden>
            <div className="whitespace-nowrap">
              <span data-if className="if-kw inline-block font-bold text-accent">
                if
              </span>{" "}
              <span className="if-paren text-muted">(</span>
              <span className="if-cond-wrap inline-block overflow-hidden align-bottom" dir="auto">
                <span data-cond className="if-cond inline-block font-sans font-semibold text-foreground" dir="auto">
                  {dict.cond}
                </span>
              </span>
              <span className="if-caret" />
              <span className="if-paren text-muted">) </span>
              <span className="if-brace text-muted">{"{"}</span>
            </div>

            {dict.lines.map((l, i) => (
              <div key={l.code} className="if-line ps-6 sm:ps-10" style={{ "--l": `var(--l${i})` } as React.CSSProperties}>
                <span className="text-accent-2">{l.code}</span>{" "}
                <span className="if-comment block text-left text-sm leading-6 text-muted sm:inline sm:text-lg" dir="auto">
                  {"// "}
                  {l.comment}
                </span>
              </div>
            ))}

            <div className="if-else">
              <span className="text-muted">{"}"} </span>
              <span className="font-bold text-accent">else</span> <span className="text-muted">{"{"}</span>
              <div className="ps-6 sm:ps-10">
                <span className="if-strike relative text-muted">{dict.elseCode}</span>{" "}
                <span className="block text-left text-sm leading-6 text-muted/70 sm:inline sm:text-lg" dir="auto">
                  {"// "}
                  {dict.elseComment}
                </span>
              </div>
              <span className="text-muted">{"}"}</span>
            </div>
          </div>

          <div className="if-cta mt-10 flex flex-wrap gap-3">
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 font-medium text-black shadow-[0_0_40px_-8px_var(--accent)] transition hover:brightness-110"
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
