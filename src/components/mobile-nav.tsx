"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useI18n } from "@/components/providers";
import { CurrencySwitcher, LocaleSwitcher } from "@/components/switchers";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { localePath } from "@/lib/i18n";
import { navItems, whatsappLink } from "@/lib/site";

export function MobileNav({ showArchive }: { showArchive: boolean }) {
  const { lang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const root = document.documentElement;
    document.body.style.overflow = open ? "hidden" : "";
    if (open) root.setAttribute("data-menu-open", "");
    else root.removeAttribute("data-menu-open");
    return () => {
      document.body.style.overflow = "";
      root.removeAttribute("data-menu-open");
    };
  }, [open]);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
        className="nav-link -ml-2 flex h-11 items-center gap-3 pl-2"
      >
        <span aria-hidden className="relative block h-[7px] w-5">
          <span
            className={`absolute inset-x-0 top-0 h-px bg-current transition-transform duration-500 ease-[var(--ease-lux)] ${open ? "translate-y-[3px] rotate-45" : ""}`}
          />
          <span
            className={`absolute inset-x-0 bottom-0 h-px bg-current transition-transform duration-500 ease-[var(--ease-lux)] ${open ? "-translate-y-[3px] -rotate-45" : ""}`}
          />
        </span>
        <span aria-hidden className="hidden sm:inline">
          {open ? t.nav.close : t.nav.menu}
        </span>
      </button>
      <nav
        id="mobile-menu"
        aria-label="Main"
        aria-hidden={!open}
        inert={!open}
        className={`absolute inset-x-0 top-full z-50 flex h-[calc(100dvh-var(--header-h))] flex-col overflow-y-auto border-t border-line bg-paper px-5 pt-4 pb-10 text-ink transition-[opacity,transform] duration-500 ease-[var(--ease-lux)] md:right-auto md:w-[28rem] md:border-r md:px-10 md:pt-8 ${
          open ? "opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        <ul className="border-b border-line">
          {navItems(showArchive).map((item, i) => (
            <li
              key={item.path}
              className="border-t border-line transition-[opacity,transform] duration-700 ease-[var(--ease-lux)]"
              style={{
                transitionDelay: open ? `${80 + i * 60}ms` : "0ms",
                opacity: open ? 1 : 0,
                transform: open ? "none" : "translateY(12px)",
              }}
            >
              <Link href={localePath(lang, item.path)} className="flex items-baseline gap-4 py-5 transition-opacity hover:opacity-60">
                <span className="text-[0.8125rem] font-medium tracking-[0.2em] uppercase">{t.nav[item.key]}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex items-center justify-between border-b border-line pb-4">
          <LocaleSwitcher />
          <CurrencySwitcher />
        </div>
        <div className="mt-auto pt-10">
          <p className="eyebrow">{t.nav.askAram}</p>
          <WhatsAppLink href={whatsappLink(t.whatsapp.general)} location="menu" className="btn-primary mt-4 w-full">
            {t.nav.messageWhatsApp}
          </WhatsAppLink>
        </div>
      </nav>
    </div>
  );
}
