"use client";

import { useState } from "react";
import { CloseIcon, MenuIcon } from "./icons";

type Props = { links: { href: string; label: string }[]; openLabel: string; closeLabel: string };

export function MobileMenu({ links, openLabel, closeLabel }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? closeLabel : openLabel}
        className="glass grid size-10 place-items-center rounded-full transition hover:brightness-125"
      >
        {open ? <CloseIcon className="size-4" /> : <MenuIcon className="size-4" />}
      </button>
      {open && (
        <ul
          id="mobile-menu"
          className="glass absolute inset-x-4 top-[4.25rem] rounded-3xl px-6 py-3"
        >
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className="block border-b border-border/50 py-3 text-lg last:border-0">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
