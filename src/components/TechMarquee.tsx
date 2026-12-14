import sprite from "@/lib/tech-sprite.json";

/** Endless strip of the tools I ship with. Logos stay quiet and take their brand color on hover.
 *  The logos live in one sprite file (scripts/build-icons.mjs), so the page only carries short <use> links. */
export function TechMarquee({ label }: { label: string }) {
  const row = (hidden: boolean) => (
    <ul className="marquee-track flex shrink-0 items-center gap-3 pe-3" aria-hidden={hidden || undefined}>
      {sprite.icons.map((icon) => {
        // Black logos would vanish on the dark theme, so those keep the text color.
        const dark = parseInt(icon.hex, 16) < 0x333333;
        return (
          <li
            key={icon.slug}
            className="group/t inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-surface/70 px-4 py-2 font-mono text-xs text-muted transition hover:border-accent/40 hover:text-foreground"
            style={{ "--brand": dark ? "var(--foreground)" : `#${icon.hex}` } as React.CSSProperties}
          >
            <svg viewBox="0 0 24 24" className="size-4 fill-current transition group-hover/t:fill-[var(--brand)]" aria-hidden>
              <use href={`${sprite.url}#${icon.slug}`} />
            </svg>
            {icon.name}
          </li>
        );
      })}
    </ul>
  );

  return (
    <section aria-label={label} className="marquee relative overflow-hidden border-y border-border bg-surface-2/30 py-5" dir="ltr">
      <div className="flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
