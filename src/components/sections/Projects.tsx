import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { earlierProjects, featuredProjects } from "@/content/projects";
import { pick } from "@/content/types";
import { Section, Tag } from "../Section";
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

      <div className="mt-16">
        <StatsStrip dict={dict} />
      </div>

      <Testimonials items={testimonials} locale={locale} title={dict.testimonials} />

      <div className="mt-20 overflow-hidden rounded-xl border border-border bg-surface">
        <p className="border-b border-border bg-surface-2/70 px-5 py-3 font-mono text-xs text-muted" dir="ltr">
          <span className="text-accent">➜</span> ~ ls archive/ <span className="text-muted/60"># {dict.earlier}</span>
        </p>
        <ul className="divide-y divide-border">
          {earlierProjects.map((p) => (
            <li key={p.slug} className="grid gap-2 px-5 py-4 sm:grid-cols-[16rem_1fr] sm:gap-6">
              <span className="font-medium">
                <span className="font-mono text-accent" dir="ltr">
                  ▸{" "}
                </span>
                {pick(p.title, locale)}
              </span>
              <div>
                <p className="text-sm text-muted">{pick(p.summary, locale)}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.stack.map((s) => (
                    <Tag key={s}>{s}</Tag>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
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
    <dl className="grid grid-cols-2 overflow-hidden rounded-xl border border-border bg-border gap-px md:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="group relative bg-surface p-5 transition hover:bg-surface-2/60 sm:p-6">
          <dt className="sr-only">{s.label}</dt>
          <dd className="font-mono text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            <span className="text-accent">{s.value}</span>
            <span className="text-muted/50">+</span>
          </dd>
          <dd className="mt-2 text-xs leading-snug text-muted sm:text-sm">{s.label}</dd>
          <span className="absolute inset-x-0 top-0 h-px scale-x-0 bg-accent transition duration-500 group-hover:scale-x-100" aria-hidden />
        </div>
      ))}
    </dl>
  );
}
