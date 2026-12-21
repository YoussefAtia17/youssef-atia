import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { certifications, education, experience, type Certification, type TimelineItem } from "@/content/profile";
import { pick, type Localized } from "@/content/types";
import { Section, Tag, Window } from "../Section";
import { TimelineProgress } from "../TimelineProgress";
import { CertificateViewer, type ViewerCert } from "../CertificateViewer";

export function Experience({ locale, dict }: { locale: Locale; dict: Dictionary["experience"] }) {
  return (
    <Section id="experience" index="03" title={dict.title} code={{ word: "while", rest: " (learning) {" }}>
      <Window title="git log --oneline --graph" bodyClassName="p-5 sm:p-8">
        <TimelineProgress>
          <ol className="relative space-y-10 border-s border-dashed border-border ps-7">
            {experience.map((item) => (
              <TimelineEntry key={item.title.en} item={item} locale={locale} />
            ))}
          </ol>
        </TimelineProgress>
      </Window>

      <Window title="education.md" className="mt-6" bodyClassName="flex flex-wrap items-end justify-between gap-4 p-6">
        <div>
          <p className="font-mono text-xs text-accent">{dict.education}</p>
          <p className="mt-3 text-lg font-semibold">{pick(education.title, locale)}</p>
          <p className="text-sm text-muted">{pick(education.place, locale)}</p>
        </div>
        <p className="rounded-md bg-accent/10 px-2 py-1 font-mono text-xs text-accent">{pick(education.date, locale)}</p>
      </Window>

      <Certificates dict={dict} locale={locale} />
    </Section>
  );
}

function TimelineEntry({ item, locale }: { item: TimelineItem; locale: Locale }) {
  return (
    <li data-exp className="exp-item relative">
      <span className="exp-dot absolute -start-[2.15rem] top-1.5 size-3 rounded-full border-2 border-muted bg-background" />
      <p className="font-mono text-xs text-muted">{pick(item.date, locale)}</p>
      <h3 className="mt-2 text-lg font-semibold">{pick(item.title, locale)}</h3>
      <p className="text-sm text-accent">{pick(item.place, locale)}</p>
      {item.text && <p className="mt-2 max-w-2xl text-muted">{pick(item.text, locale)}</p>}
      {item.points && (
        <ul className="mt-4 max-w-3xl space-y-2.5">
          {item.points.map((pt) => {
            const text = pick(pt, locale);
            const cut = text.indexOf(":");
            return (
              <li key={pt.en} className="relative ps-5 text-sm leading-relaxed text-muted">
                <span className="absolute start-0 top-0 font-mono text-accent" aria-hidden>
                  ▸
                </span>
                <span className="font-medium text-foreground">{text.slice(0, cut + 1)}</span>
                {text.slice(cut + 1)}
              </li>
            );
          })}
        </ul>
      )}
      {item.tags && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {item.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      )}
    </li>
  );
}

/** A scrollable shelf of certificate cards: the certificate itself on top, then what it is, who issued it and when. */
function Certificates({ dict, locale }: { dict: Dictionary["experience"]; locale: Locale }) {
  // Only certificates with a picture open in the viewer; data-cert is the position in this list.
  const viewable: ViewerCert[] = [];
  const viewerIndex = certifications.map((c) => {
    if (!c.image) return undefined;
    viewable.push({ name: text(c.name, locale), issuer: text(c.issuer, locale), date: c.date && pick(c.date, locale), image: c.image, url: c.url });
    return viewable.length - 1;
  });
  return (
    <div className="mt-16">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-2xl font-bold tracking-tight">{dict.certifications}</h3>
        <span className="font-mono text-xs text-muted" dir="ltr">
          {String(certifications.length).padStart(2, "0")} files
        </span>
      </div>
      <ul className="cert-shelf -mx-6 mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4">
        {certifications.map((c, i) => (
          <CertificateCard key={c.image ?? text(c.name, locale)} cert={c} index={i} viewerIndex={viewerIndex[i]} locale={locale} />
        ))}
      </ul>
      <CertificateViewer
        certs={viewable}
        rtl={locale === "ar"}
        labels={{ close: dict.close, next: dict.nextCert, prev: dict.prevCert, verify: dict.verify }}
      />
    </div>
  );
}

/** Certificate fields are plain text or EN/AR. */
const text = (v: string | Localized, locale: Locale) => (typeof v === "string" ? v : pick(v, locale));

function CertificateCard({ cert, index, viewerIndex, locale }: { cert: Certification; index: number; viewerIndex?: number; locale: Locale }) {
  const name = text(cert.name, locale);
  const issuer = text(cert.issuer, locale);
  const body = (
    <>
      <div className="relative aspect-[1.414] overflow-hidden rounded-xl border border-border bg-surface-2">
        {cert.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cert.image} alt={name} loading="lazy" className="size-full object-contain transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          // No picture yet: a plain certificate sheet with the issuer on it.
          <div className="cert-sheet flex size-full flex-col items-center justify-center gap-2 p-6 text-center">
            <span className="font-mono text-[10px] uppercase tracking-[.3em] text-muted">Certificate</span>
            <span className="text-lg font-semibold leading-tight">{name}</span>
            <span className="mt-1 h-px w-10 bg-border" />
            <span className="font-mono text-[11px] text-muted">{issuer}</span>
          </div>
        )}
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold leading-snug"><bdi>{name}</bdi></p>
          <p className="mt-1 text-sm text-muted"><bdi>{issuer}</bdi></p>
        </div>
        <span className="font-mono text-xs text-muted/60" dir="ltr">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      {(cert.date || cert.url) && (
        <p className="mt-3 flex items-center gap-3 font-mono text-xs text-muted">
          {cert.date && <span>{pick(cert.date, locale)}</span>}
          {cert.url && <span className="text-accent">verify ↗</span>}
        </p>
      )}
    </>
  );
  const cls = "group block rounded-2xl border border-border bg-surface p-3 pb-4 transition hover:-translate-y-1 hover:border-foreground/25";
  return (
    <li className="w-[17rem] shrink-0 snap-start sm:w-[20rem]">
      {cert.url || cert.image ? (
        <a href={cert.image ?? cert.url} data-cert={viewerIndex} target="_blank" rel="noreferrer" className={`${cls} ${cert.image ? "cursor-zoom-in" : ""}`}>
          {body}
        </a>
      ) : (
        <div className={cls}>{body}</div>
      )}
    </li>
  );
}
