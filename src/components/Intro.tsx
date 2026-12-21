"use client";

import { useEffect, useState } from "react";

// Plays once per page load: a refresh plays it again, moving around the site does not.
let played = false;

type CSS = React.CSSProperties;

/**
 * The opening: "YA" rises first, then the rest of each word unfolds between the two letters
 * until the full name stands, while a counter runs to 100; then the letters leave upward and
 * the screen lifts like a curtain onto the site. On Arabic pages YA leaves and the Arabic name
 * rises in its place, word by word, since splitting Arabic letters would break how they join.
 * Pure CSS, so it starts before the page hydrates; a click skips it; off for reduced motion.
 */
export function Intro({ name }: { name: string }) {
  const [show, setShow] = useState(() => !played);

  useEffect(() => {
    played = true;
  }, []);

  if (!show) return null;
  const arabic = /[\u0600-\u06FF]/.test(name);
  // The Latin name drives YA in both languages.
  const latin = arabic ? ["Youssef", "Atia"] : name.split(" ");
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

      <div className="intro-stage">
        <p className={`intro-word${arabic ? " ya-only" : ""}`} dir="ltr">
          {latin.map((w, wi) => {
            const [first, ...rest] = [...w];
            return (
              <span key={wi} className="intro-w">
                <span className="intro-ch" style={{ "--i": i++, "--t": `${0.15 + wi * 0.12}s` } as CSS}>
                  {first}
                </span>
                {!arabic && (
                  <span className="intro-rest">
                    <span>
                      {rest.map((ch, ci) => (
                        <span
                          key={ci}
                          className="intro-ch"
                          style={{ "--i": i++, "--t": `${1.05 + ci * 0.045 + wi * 0.06}s` } as CSS}
                        >
                          {ch}
                        </span>
                      ))}
                    </span>
                  </span>
                )}
              </span>
            );
          })}
        </p>

        {arabic && (
          <p className="intro-ar">
            {name.split(" ").map((w, wi) => (
              <span key={wi}>
                <span className="intro-ch" style={{ "--i": wi, "--t": `${1.15 + wi * 0.12}s` } as CSS}>
                  {w}
                </span>
              </span>
            ))}
          </p>
        )}
      </div>

      <div className="intro-foot" dir="ltr">
        <span className="font-mono text-[11px] uppercase tracking-[.08em] text-muted">Loading</span>
        <span className="intro-bar" />
        <span className="intro-count" />
      </div>
    </div>
  );
}
