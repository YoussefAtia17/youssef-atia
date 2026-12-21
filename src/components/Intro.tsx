"use client";

import { useEffect, useState } from "react";

// Plays once per page load: a refresh plays it again, moving around the site does not.
let played = false;

/**
 * The opening: a YA monogram draws itself line by line, the name settles in under it, then the
 * whole screen lifts away to show the site. Pure CSS, so it starts before the page hydrates;
 * a click skips it, and it is off for people who ask for reduced motion.
 */
export function Intro({ name }: { name: string }) {
  const [show, setShow] = useState(() => !played);

  useEffect(() => {
    played = true;
  }, []);

  if (!show) return null;
  return (
    <div
      className="intro"
      aria-hidden
      onClick={() => setShow(false)}
      onAnimationEnd={(e) => {
        if (e.animationName === "intro-out") setShow(false);
      }}
    >
      <div className="intro-inner">
        <svg className="intro-mark" viewBox="0 0 240 140" fill="none" strokeWidth={7} strokeLinecap="square" strokeLinejoin="miter">
          <path pathLength={1} style={{ "--d": ".15s" } as React.CSSProperties} className="stroke-accent" d="M30 20 L70 72" />
          <path pathLength={1} style={{ "--d": ".3s" } as React.CSSProperties} className="stroke-accent" d="M110 20 L70 72" />
          <path pathLength={1} style={{ "--d": ".65s" } as React.CSSProperties} className="stroke-accent" d="M70 72 L70 120" />
          <path pathLength={1} style={{ "--d": ".5s" } as React.CSSProperties} className="stroke-foreground" d="M130 120 L170 20 L210 120" />
          <path pathLength={1} style={{ "--d": "1s" } as React.CSSProperties} className="stroke-accent-2" d="M148 78 L192 78" />
        </svg>
        <span className="intro-line" />
        <p className="intro-name">{name}</p>
      </div>
    </div>
  );
}
