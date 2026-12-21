"use client";

import { useEffect, useState } from "react";

// Plays once per page load: a refresh plays it again, moving around the site does not.
let played = false;

/**
 * The opening: the name rises letter by letter out of a mask while a counter runs to 100,
 * then the letters leave upward and the screen lifts like a curtain to show the site.
 * Pure CSS, so it starts before the page hydrates; a click skips it, and it is off for
 * people who ask for reduced motion. Arabic is split by word, since splitting letters
 * would break how Arabic joins.
 */
export function Intro({ name }: { name: string }) {
  const [show, setShow] = useState(() => !played);

  useEffect(() => {
    played = true;
  }, []);

  if (!show) return null;
  const arabic = /[\u0600-\u06FF]/.test(name);
  const words = name.split(" ");
  let i = 0;

  return (
    <div
      className="intro"
      aria-hidden
      onClick={() => setShow(false)}
      onAnimationEnd={(e) => {
        if (e.animationName === "intro-out") setShow(false);
      }}
    >
      <div className="intro-row" dir="ltr">
        <span>~/youssef-atia</span>
        <span>Software Engineer · Cairo</span>
      </div>

      <p className="intro-word">
        {words.map((w, wi) => (
          <span key={wi}>
            {(arabic ? [w] : [...w]).map((ch, ci) => (
              <span
                key={ci}
                className={`intro-ch${wi > 0 ? " dim" : ""}`}
                style={{ "--i": i++ } as React.CSSProperties}
              >
                {ch}
              </span>
            ))}
          </span>
        ))}
      </p>

      <div className="intro-foot" dir="ltr">
        <span className="font-mono text-[11px] uppercase tracking-[.08em] text-muted">Loading</span>
        <span className="intro-bar" />
        <span className="intro-count" />
      </div>
    </div>
  );
}
