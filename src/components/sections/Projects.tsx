import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { earlierProjects, featuredProjects } from "@/content/projects";
import { pick } from "@/content/types";
import { Section } from "../Section";
import { ProjectRing, type RingItem, type RingText } from "../ProjectRing";
import { Testimonials } from "../Testimonials";
import { testimonials } from "@/content/testimonials";

type Dict = Dictionary["projects"];

export function Projects({ locale, dict }: { locale: Locale; dict: Dict }) {
  const items: RingItem[] = featuredProjects.map((p) => ({
    slug: p.slug,
    title: pick(p.title, locale),
    summary: pick(p.summary, locale),
    context: pick(p.details.context, locale),
    stack: p.stack,
    kinds: p.kinds.map((k) => dict.filters[k]),
    badge: p.badge && pick(p.badge, locale),
    image: p.image,
    video: p.video,
    cover: p.cover,
    live: p.live,
    github: p.github,
    privateCode: p.privateCode,
    href: `/${locale}/projects/${p.slug}`,
  }));
  const t: RingText = {
    prev: dict.prev,
    next: dict.nextProject,
    hint: dict.ringHint,
    open: dict.open,
    close: dict.close,
    description: dict.description,
    stack: dict.stack,
    caseStudy: dict.caseStudy,
    live: dict.live,
    code: dict.code,
    privateCode: dict.privateCode,
    of: dict.of,
  };

  return (
    <Section id="projects" index="02" title={dict.title} subtitle={dict.subtitle} code={{ pre: "const ", word: "myWork", rest: " = [" }} close="];">
      <ProjectRing items={items} t={t} rtl={locale === "ar"} />
      <p className="mt-4 text-center text-xs text-muted sm:hidden">{dict.ringHint}</p>

      <div className="mt-24">
        <StatsStrip dict={dict} />
      </div>

      <Testimonials items={testimonials} locale={locale} title={dict.testimonials} />

      <div className="mt-28">
        <p className="font-mono text-sm text-muted">
          <span className="text-accent" dir="ltr">
            {"// "}
          </span>
          {dict.earlier}
        </p>
        <ol className="mt-6 border-t border-border/70">
          {earlierProjects.map((p, i) => (
            <li
              key={p.slug}
              className="group relative grid gap-3 border-b border-border/70 py-7 transition-colors hover:bg-surface/40 sm:grid-cols-[3.5rem_18rem_1fr] sm:gap-6 sm:px-2"
            >
              <span className="absolute inset-y-0 start-0 w-px origin-top scale-y-0 bg-accent transition-transform duration-500 group-hover:scale-y-100" aria-hidden />
              <span className="font-mono text-sm text-muted/50 transition-colors group-hover:text-accent" dir="ltr">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{pick(p.title, locale)}</h3>
              <div>
                <p className="text-muted">{pick(p.summary, locale)}</p>
                <p className="mt-3 font-mono text-xs text-accent/80" dir="ltr">
                  {p.stack.map((s) => `--${s.toLowerCase().replace(/[^a-z0-9.+#]+/g, "-")}`).join("  ")}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}

/** Quick proof points above the grid, all derived from the project data so they never drift. */
function StatsStrip({ dict }: { dict: Dict }) {
  const tech = new Set(featuredProjects.flatMap((p) => p.stack)).size;
  const stats = [
    {
      value: featuredProjects.filter((p) => p.live).length,
      label: dict.stats.demos,
    },
    {
      value: featuredProjects.filter((p) => p.kinds.includes("client")).length,
      label: dict.stats.clients,
    },
    { value: 3, label: dict.stats.platforms },
    { value: tech, label: dict.stats.tech },
  ];
  return (
    <dl className="grid grid-cols-2 gap-y-12 md:grid-cols-4">
      {stats.map((s, i) => (
        <div key={s.label} className="group relative border-s border-border ps-5 sm:ps-7">
          <span className="absolute inset-y-0 -start-px w-px origin-top scale-y-0 bg-accent transition-transform duration-500 group-hover:scale-y-100" aria-hidden />
          <dt className="sr-only">{s.label}</dt>
          <dd className="font-mono text-xs text-muted/50" dir="ltr" aria-hidden>
            {String(i + 1).padStart(2, "0")}
          </dd>
          <dd className="mt-3 font-mono text-5xl font-bold tracking-tighter sm:text-7xl">
            <span className="text-foreground transition-colors group-hover:text-accent">{s.value}</span>
            <span className="text-accent">+</span>
          </dd>
          <dd className="mt-3 max-w-[14rem] text-sm leading-snug text-muted sm:text-base">{s.label}</dd>
        </div>
      ))}
    </dl>
  );
}
