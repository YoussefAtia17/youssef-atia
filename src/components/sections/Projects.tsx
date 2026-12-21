import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { featuredProjects } from "@/content/projects";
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
    site: p.site,
    clips: p.previews
      ? p.previews.map((c) => ({ label: pick(c.label, locale), src: c.src, poster: c.poster }))
      : p.video
        ? [{ src: p.video, poster: p.image }]
        : undefined,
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
    site: dict.site,
    player: dict.player,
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
