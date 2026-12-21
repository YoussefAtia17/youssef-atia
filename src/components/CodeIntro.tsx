"use client";

import { useEffect, useRef } from "react";

/** The line of code a section opens with: `pre` + `word` + `rest`, e.g. "function " + "aboutMe" + "() {". */
export type CodeLine = { pre?: string; word: string; rest: string };

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => 1 - (1 - t) ** 3;

/**
 * A section's opening, in the style of the if() scene: the section's word fills the screen as a
 * giant `word()`, then shrinks and drops into the line of code above the title as you scroll, and
 * the plain title rises in under it. The id sits where the animation ends, so nav links land on
 * the finished title.
 */
export function CodeIntro({
  id,
  index,
  title,
  subtitle,
  code,
}: {
  id: string;
  index: string;
  title: string;
  subtitle?: string;
  code: CodeLine;
}) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("ci-static");
      return;
    }
    const stage = el.querySelector<HTMLElement>("[data-stage]")!;
    const big = el.querySelector<HTMLElement>("[data-big]")!;
    const target = el.querySelector<HTMLElement>("[data-target]")!;

    const offset = (node: HTMLElement) => {
      let x = 0;
      let y = 0;
      for (let n: HTMLElement | null = node; n && n !== stage; n = n.offsetParent as HTMLElement | null) {
        x += n.offsetLeft;
        y += n.offsetTop;
      }
      return { x: x + node.offsetWidth / 2, y: y + node.offsetHeight / 2 };
    };
    const measure = () => {
      const a = offset(big);
      const b = offset(target);
      el.style.setProperty("--dx", `${b.x - a.x}px`);
      el.style.setProperty("--dy", `${b.y - a.y}px`);
      el.style.setProperty("--k", `${parseFloat(getComputedStyle(target).fontSize) / parseFloat(getComputedStyle(big).fontSize)}`);
    };

    let frame = 0;
    let on = false;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight));
      el.style.setProperty("--a", ease(span(p, 0.04, 0.55)).toFixed(4));
      el.style.setProperty("--t", ease(span(p, 0.45, 0.75)).toFixed(4));
    };
    const onScroll = () => {
      if (on && !frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on) onScroll();
    });

    measure();
    update();
    document.fonts?.ready.then(measure);
    io.observe(el);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div ref={root} className="ci relative">
      <span id={id} className="ci-anchor pointer-events-none absolute inset-x-0" aria-hidden />
      <div data-stage className="ci-stage sticky top-0 flex flex-col justify-end overflow-hidden">
        {/* An outline of the word stays behind once it has flown, so the screen isn't empty. */}
        <p
          className="ci-big ci-ghost pointer-events-none absolute inset-0 flex items-center justify-center font-mono font-bold"
          style={{ "--len": code.word.length + 2 } as React.CSSProperties}
          dir="ltr"
          aria-hidden
        >
          {code.word}()
        </p>
        <p
          className="ci-big pointer-events-none absolute inset-0 flex items-center justify-center font-mono font-bold"
          style={{ "--len": code.word.length + 2 } as React.CSSProperties}
          dir="ltr"
          aria-hidden
        >
          <span data-big className="ci-big-word inline-block text-accent">
            {code.word}
          </span>
          <span className="ci-big-parens inline-block text-muted/40">()</span>
        </p>

        <div className="mx-auto w-full max-w-6xl px-6 pb-2">
          <p className="mb-4 font-mono text-base text-muted sm:text-xl" aria-hidden>
            <span dir="ltr" className="inline-block">
              {code.pre && <span className="ci-fade text-accent-2">{code.pre}</span>}
              <span data-target className="ci-word inline-block font-bold text-accent">
                {code.word}
              </span>
              <span className="ci-fade">{code.rest}</span>
            </span>
          </p>
          <div className="ci-title">
            <div className="flex items-center gap-4">
              <span className="font-mono text-sm text-accent" dir="ltr">
                {index}.
              </span>
              <h2 className="text-4xl font-bold tracking-tight sm:text-6xl">{title}</h2>
              <span className="h-px flex-1 bg-gradient-to-r from-border to-transparent rtl:bg-gradient-to-l" aria-hidden />
            </div>
            {subtitle && <p className="mt-4 max-w-2xl text-lg text-muted">{subtitle}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
