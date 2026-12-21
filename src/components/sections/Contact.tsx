import type { Dictionary } from "@/i18n/dictionaries";
import { contact, whatsappUrl } from "@/content/profile";
import { ContactForm } from "../ContactForm";
import { CodeIntro } from "../CodeIntro";
import { CodeClose, Window } from "../Section";
import { DownloadIcon, GithubIcon, MailIcon, WhatsAppIcon } from "../icons";

export function Contact({ dict }: { dict: Dictionary["contact"] }) {
  return (
    <section className="relative isolate overflow-x-clip pb-20 sm:pb-28">
      <div className="glow absolute -bottom-40 start-1/2 -z-10 size-[36rem] -translate-x-1/2 rtl:translate-x-1/2" aria-hidden />
      <CodeIntro id="contact" index="04" title={dict.title} subtitle={dict.text} code={{ pre: "try { ", word: "sendMessage", rest: "(); }" }} />
      <div className="mx-auto mt-12 grid max-w-6xl gap-12 px-6 lg:grid-cols-[1fr_1.3fr] lg:items-start">
        <div>
          <p className="font-mono text-sm text-muted">
            <span className="text-accent" dir="ltr">{"//"}</span>{" "}
            {dict.form.or}
          </p>
          <ul className="mt-6 border-t border-border/70">
            {[
              whatsappUrl && { href: whatsappUrl, icon: <WhatsAppIcon className="size-5 text-[#25d366]" />, label: dict.whatsapp, ext: true },
              { href: `mailto:${contact.email}`, icon: <MailIcon className="size-5 text-accent" />, label: <span dir="ltr">{contact.email}</span> },
              { href: contact.github, icon: <GithubIcon className="size-5 text-accent" />, label: <span dir="ltr">github.com/YoussefAtia17</span>, ext: true },
              { href: contact.cv, icon: <DownloadIcon className="size-5 text-accent" />, label: <span className="inline-flex items-center gap-2.5">{dict.cv}<span className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted" dir="ltr">PDF</span></span>, download: true },
            ]
              .filter((l) => !!l)
              .map((l, i) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    {...(l.ext ? { target: "_blank", rel: "noreferrer" } : {})}
                    {...(l.download ? { download: true } : {})}
                    className="group relative flex items-center gap-4 border-b border-border/70 py-5 text-lg font-medium transition-colors hover:bg-surface/40 sm:px-2"
                  >
                    <span className="absolute inset-y-0 start-0 w-px origin-top scale-y-0 bg-accent transition-transform duration-500 group-hover:scale-y-100" aria-hidden />
                    <span className="font-mono text-sm text-muted/50 transition-colors group-hover:text-accent" dir="ltr">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {l.icon}
                    <span className="min-w-0 flex-1 truncate">{l.label}</span>
                    <span className="text-muted transition group-hover:translate-x-1 group-hover:text-accent rtl:-scale-x-100 rtl:group-hover:-translate-x-1" aria-hidden>
                      ↗
                    </span>
                  </a>
                </li>
              ))}
          </ul>
        </div>

        <Window title="./contact.sh" className="relative">
          <ContactForm t={dict.form} />
        </Window>
      </div>
      <div className="mx-auto max-w-6xl px-6">
        <CodeClose />
      </div>
    </section>
  );
}
