import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { contact, whatsappUrl } from "@/content/profile";
import { WhatsAppIcon } from "../icons";
import { earlierProjects, featuredProjects } from "@/content/projects";
import { HeroName } from "../HeroName";
import { UnosynLogo } from "../UnosynLogo";

export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary["hero"] }) {
  const clients = featuredProjects.filter((p) => p.badge?.en.startsWith("Client")).length;
  const stats = [
    { value: `${featuredProjects.length + earlierProjects.length}`, label: dict.stats.projects },
    { value: String(clients), label: dict.stats.clients },
    { value: "2", label: dict.stats.countries, exact: true },
  ];

  return (
    <section className="relative isolate overflow-hidden">
      <div className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-[1440px] flex-col justify-center px-6 py-10 sm:px-10">
        <div className="rise flex flex-wrap items-center justify-between gap-4 font-mono text-xs text-muted">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-3 py-1.5 text-foreground backdrop-blur">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            {dict.status}
          </span>
          <span>
            {dict.badge.role} · {dict.badge.locationValue}
          </span>
        </div>

        <p className="rise mt-6 font-mono text-sm text-muted">
          <span dir="ltr">{"//"}</span>{" "}
          {dict.greeting}
        </p>
        <div className="mt-3">
          <HeroName name={dict.name} latin={locale === "en"} />
        </div>

        <div className="rise mt-6 grid items-end gap-8 border-t border-border pt-6 lg:grid-cols-[1fr_auto]">
          <div>
            <a
              href="https://unosyn.com/"
              target="_blank"
              rel="noreferrer"
              className="group inline-flex flex-wrap items-center gap-x-4 gap-y-3 text-2xl font-bold tracking-tight sm:text-3xl"
            >
              {dict.cofounder}
              <span className="inline-flex items-center gap-3">
                <UnosynLogo id="hero-unosyn" className="h-10 sm:h-12" />
                <span className="font-mono text-lg font-normal text-muted transition group-hover:-translate-y-0.5 group-hover:text-foreground rtl:-scale-x-100" aria-hidden>↗</span>
              </span>
            </a>
            <p className="mt-3 max-w-2xl text-lg text-foreground/85 sm:text-xl">{dict.tagline}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#projects"
                className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-background transition hover:opacity-90"
              >
                {dict.ctaProjects}
                <span className="inline-block transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1">→</span>
              </a>
              <a
                href={contact.cv}
                download
                className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-6 py-3 font-medium backdrop-blur transition hover:border-foreground/40"
              >
                <span className="font-mono" dir="ltr">↓</span> {dict.ctaCv}
              </a>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-6 py-3 font-medium backdrop-blur transition hover:border-[#25d366]/60"
                >
                  <WhatsAppIcon className="size-4 text-[#25d366]" /> {dict.whatsapp}
                </a>
              )}
            </div>
          </div>

          <dl className="flex flex-wrap gap-x-10 gap-y-6">
            {stats.map((s, i) => (
              <div key={s.label} className="border-s border-border ps-5">
                <dt className="font-mono text-[11px] text-muted">0{i + 1}</dt>
                <dd className="mt-1 font-mono text-5xl font-semibold tracking-tight">
                  {s.value}
                  {!s.exact && <span className="text-muted">+</span>}
                </dd>
                <dd className="mt-1 text-xs text-muted">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
