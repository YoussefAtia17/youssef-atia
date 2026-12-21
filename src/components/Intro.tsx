"use client";

import { useEffect, useRef, useState } from "react";

// Plays once per page load: a refresh plays it again, moving around the site does not.
let played = false;

type CSS = React.CSSProperties;

/**
 * The opening: "YA" rises first, then the rest of each word unfolds between the two letters
 * until the full name stands, while a counter runs to 100. Then nothing moves away: the screen
 * clears to the site and each word of the name glides and scales straight onto the same word
 * of the big hero name behind it, cross-fading into it, so the two read as one name landing.
 * On Arabic pages YA leaves and the Arabic name rises in its place, word by word, since
 * splitting Arabic letters would break how they join. The build-up is pure CSS, so it starts
 * before the page hydrates; a click skips it; off for reduced motion.
 */
const LAND_AT = 2350;
const LAND_MS = 950;
const EASE = "cubic-bezier(.65, 0, .25, 1)";
export function Intro({ name }: { name: string }) {
  const [show, setShow] = useState(() => !played);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    played = true;
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!show || !el) return;
    const done: Animation[] = [];
    const timer = setTimeout(() => {
      const words = [...el.querySelectorAll<HTMLElement>(el.querySelector(".intro-ar") ? ".intro-ar > span" : ".intro-w")];
      const lines = [...document.querySelectorAll<HTMLElement>(".hn-line")];
      const opts = { duration: LAND_MS, easing: EASE, fill: "forwards" as const };

      // The screen clears to the site underneath while the name is still flying.
      done.push(el.animate([{ backgroundColor: getComputedStyle(el).backgroundColor }, { backgroundColor: "transparent" }], { ...opts, duration: LAND_MS * 0.7 }));

      if (lines.length >= words.length && scrollY < innerHeight / 2) {
        words.forEach((w, i) => {
          const a = w.getBoundingClientRect();
          const b = lines[i].getBoundingClientRect();
          const s = parseFloat(getComputedStyle(lines[i]).fontSize) / parseFloat(getComputedStyle(w).fontSize);
          const dx = b.left + b.width / 2 - (a.left + a.width / 2);
          const dy = b.top + b.height / 2 - (a.top + a.height / 2);
          done.push(
            w.animate(
              [
                { transform: "none", opacity: 1 },
                { opacity: 1, offset: 0.55 },
                { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0 },
              ],
              opts,
            ),
          );
          done.push(lines[i].animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], opts));
        });
      } else {
        // Scrolled away or no hero on this page: just fade the name out with the screen.
        words.forEach((w) => done.push(w.animate([{ opacity: 1 }, { opacity: 0 }], opts)));
      }
      done.at(-1)?.finished.then(() => setShow(false), () => {});
    }, LAND_AT);
    return () => {
      clearTimeout(timer);
      // The hero's own opacity takes over once the intro is gone.
      requestAnimationFrame(() => done.forEach((a) => a.cancel()));
    };
  }, [show]);

  if (!show) return null;
  const arabic = /[\u0600-\u06FF]/.test(name);
  // The Latin name drives YA in both languages.
  const latin = arabic ? ["Youssef", "Atia"] : name.split(" ");
  let i = 0;

  return (
    <div
      ref={root}
      className="intro"
      aria-hidden
      onClick={() => setShow(false)}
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
