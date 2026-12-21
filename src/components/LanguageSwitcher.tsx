"use client";

import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";

export function LanguageSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname();
  const target: Locale = locale === "en" ? "ar" : "en";
  const rest = pathname.split("/").slice(2).join("/");
  const href = `/${target}${rest ? `/${rest}` : ""}`;

  // Plain <a>: switching locale swaps the root layout (lang/dir/fonts), so do a full load.
  return (
    <a
      href={href}
      lang={target}
      className="glass flex h-10 items-center rounded-full px-4 text-[13px] font-medium transition hover:brightness-125"
    >
      {label}
    </a>
  );
}
