"use client";

import { useEffect, useRef } from "react";

/**
 * The name, huge, one word per line, with the letters filled by drifting code. A soft light
 * follows the mouse inside the letters, and scrolling away slides the two lines apart.
 * All the motion is CSS variables written once per frame, so React never re-renders.
 */
export function HeroName({ name, latin }: { name: string; latin: boolean }) {
  const root = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const lines = Array.from(el.querySelectorAll<HTMLElement>(".hn-line"));
    let frame = 0;
    let mouse: { x: number; y: number } | null = null;
    let onScreen = true;

    const paint = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height * 2.2)));
      el.style.setProperty("--p", p.toFixed(3));
      for (const line of lines) {
        if (!mouse) {
          line.style.setProperty("--mx", "-999px");
          continue;
        }
        const r = line.getBoundingClientRect();
        line.style.setProperty("--mx", `${(mouse.x - r.left).toFixed(0)}px`);
        line.style.setProperty("--my", `${(mouse.y - r.top).toFixed(0)}px`);
      }
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !onScreen) return;
      mouse = { x: e.clientX, y: e.clientY };
      kick();
    };
    const leave = () => {
      mouse = null;
      kick();
    };

    // Off screen: stop the drifting code and ignore the mouse, so the rest of the page pays nothing.
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      el.toggleAttribute("data-off", !onScreen);
    });
    io.observe(el);

    paint();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  const words = name.split(" ");
  const first = words[0];
  const rest = words.slice(1).join(" ");

  return (
    <h1 ref={root} className="hn" aria-label={name}>
      <span className={`hn-line ${latin ? "uppercase" : ""}`} aria-hidden>
        {first}
      </span>
      <span className={`hn-line ${latin ? "uppercase" : ""}`} aria-hidden>
        {rest}
        <span className="hn-cursor" />
      </span>
    </h1>
  );
}
