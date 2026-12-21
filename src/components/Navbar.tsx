import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";
import { MobileMenu } from "./MobileMenu";

type Props = { locale: Locale; nav: Dictionary["nav"] };

/** Floating liquid-glass bubbles: the name, the section links, and the two toggles, each its own piece of glass. */
export function Navbar({ locale, nav }: Props) {
  const links = [
    { href: `/${locale}#about`, label: nav.about },
    { href: `/${locale}#projects`, label: nav.projects },
    { href: `/${locale}#experience`, label: nav.experience },
    { href: `/${locale}#contact`, label: nav.contact },
  ];

  return (
    <header className="pointer-events-none sticky top-0 z-50 h-16 sm:h-[4.5rem]">
      <nav className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <a href={`/${locale}`} className="glass pointer-events-auto flex h-10 items-center gap-2.5 rounded-full ps-1.5 pe-4 font-mono text-[13px]" dir="ltr" aria-label="Youssef Atia">
          <span className="grid size-7 place-items-center rounded-full bg-foreground text-[11px] font-bold tracking-tight text-background">YA</span>
          <span className="font-semibold">
            youssef<span className="text-muted">.</span>atia<span className="text-muted">()</span>
          </span>
        </a>

        <ul className="glass pointer-events-auto hidden h-10 items-center gap-0.5 rounded-full p-1 text-[13px] md:flex">
          {links.map((l, i) => (
            <li key={l.href}>
              <a href={l.href} className="nav-bubble flex h-8 items-center gap-1.5 rounded-full px-3.5 text-muted transition-colors hover:text-foreground">
                <span className="font-mono text-[10px] opacity-60" dir="ltr">
                  0{i + 1}
                </span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="pointer-events-auto flex items-center gap-2">
          <LanguageSwitcher locale={locale} label={nav.switchLanguage} />
          <ThemeToggle label={nav.toggleTheme} />
          <MobileMenu links={links} openLabel={nav.openMenu} closeLabel={nav.closeMenu} />
        </div>
      </nav>
    </header>
  );
}
