"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useWishlist } from "@/components/bag";
import { useI18n } from "@/components/providers";
import { CurrencySwitcher, LocaleSwitcher } from "@/components/switchers";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { localePath } from "@/lib/i18n";
import type { NavData } from "@/lib/nav-data";
import { whatsappLink } from "@/lib/site";

/*
 * Phone / tablet menu (28 nov 2026, Jair, from a screen recording of ysl.com
 * on iPhone): the page blurs under a veil of white, the main sections stand
 * centred in bold capitals; tapping one slides to its list ("‹ HIGHLIGHTS"),
 * the house links sit small at the foot. Calm, ordered, expensive.
 */

type View = "root" | "highlights" | "shop" | "designers";

export function MobileNav({ showArchive, data }: { showArchive: boolean; data: NavData }) {
  const { lang, t } = useI18n();
  const wishlist = useWishlist();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("root");
  const pathname = usePathname();

  // Close on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setView("root");
  }

  useEffect(() => {
    const root = document.documentElement;
    document.body.style.overflow = open ? "hidden" : "";
    if (open) root.setAttribute("data-menu-open", "");
    else root.removeAttribute("data-menu-open");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      root.removeAttribute("data-menu-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = () => {
    setOpen((v) => !v);
    setView("root");
  };
  const close = () => setOpen(false);

  const lists: Record<Exclude<View, "root">, { label: string; links: { label: string; href: string }[] }> = {
    highlights: {
      label: t.nav.highlights,
      links: [
        { label: t.nav.hl.winter, href: `${localePath(lang)}#winter` },
        { label: t.nav.hl.explore, href: `${localePath(lang)}#highlights` },
        { label: t.nav.hl.newIn, href: localePath(lang, "/shop") },
        { label: t.nav.hl.meet, href: localePath(lang, "/about") },
        ...(showArchive ? [{ label: t.nav.archive, href: localePath(lang, "/archive") }] : []),
      ],
    },
    shop: {
      label: t.nav.shop,
      links: [
        { label: t.nav.allPieces, href: localePath(lang, "/shop") },
        ...data.categories.map((c) => ({ label: t.categories[c.key], href: localePath(lang, `/shop/${c.key}`) })),
        { label: t.nav.allDesigners, href: localePath(lang, "/designers") },
      ],
    },
    designers: {
      label: t.nav.designers,
      links: [
        ...data.designers.map((d) => ({ label: d.name, href: `${localePath(lang, "/designers")}#${d.slug}` })),
        { label: t.nav.allDesigners, href: localePath(lang, "/designers") },
      ],
    },
  };

  return (
    <div>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
        className="nav-link ml-2.5 flex h-11 items-center gap-3"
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

      <nav id="mobile-menu" aria-label="Main" aria-hidden={!open} inert={!open} data-open={open ? "" : undefined} className="m-menu">
        <div className="m-menu-views">
          {/* Root: the sections, centred */}
          <div className="m-view" data-active={view === "root" ? "" : undefined} inert={view !== "root"}>
            <ul className="m-main">
              {(["highlights", "shop"] as const).map((k, i) => (
                <li key={k} className="m-in" style={{ ["--i" as string]: i }}>
                  <button type="button" onClick={() => setView(k)} className="m-main-link">
                    {lists[k].label}
                  </button>
                </li>
              ))}
            </ul>

            <ul className="m-foot">
              {[
                { label: t.account.title, href: localePath(lang, "/account") },
                { label: t.nav.about, href: localePath(lang, "/about") },
                { label: t.nav.help, href: localePath(lang, "/help") },
              ].map((l, i) => (
                <li key={l.href} className="m-in" style={{ ["--i" as string]: i + 3 }}>
                  <Link href={l.href} onClick={close} className="m-foot-link">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li className="m-in" style={{ ["--i" as string]: 5 }}>
                <button
                  type="button"
                  onClick={() => {
                    close();
                    window.dispatchEvent(new CustomEvent("circle:open"));
                  }}
                  className="m-foot-link"
                >
                  {t.nav.join}
                </button>
              </li>
              <li className="m-in" style={{ ["--i" as string]: 6 }}>
                <button
                  type="button"
                  onClick={() => {
                    close();
                    wishlist.open();
                  }}
                  className="m-foot-link"
                >
                  {t.wishlist.title}
                </button>
              </li>
              <li className="m-in" style={{ ["--i" as string]: 7 }}>
                <WhatsAppLink href={whatsappLink(t.whatsapp.general)} location="menu" className="m-foot-link">
                  {t.nav.askAram}
                </WhatsAppLink>
              </li>
              <li className="m-in m-switches" style={{ ["--i" as string]: 8 }}>
                <LocaleSwitcher />
                <span aria-hidden className="opacity-30">
                  ·
                </span>
                <CurrencySwitcher />
              </li>
            </ul>
          </div>

          {/* Sub-lists: "‹ SECTION", then the list, left-aligned */}
          {(Object.keys(lists) as Exclude<View, "root">[]).map((k) => (
            <div key={k} className="m-view m-view--sub" data-active={view === k ? "" : undefined} inert={view !== k}>
              <button type="button" onClick={() => setView("root")} className="m-back">
                <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                  <path d="M15 5l-7 7 7 7" />
                </svg>
                {lists[k].label}
              </button>
              <ul className="m-sub">
                {lists[k].links.map((l, i) => (
                  <li key={l.href + l.label} className="m-in" style={{ ["--i" as string]: i }}>
                    <Link href={l.href} onClick={close} className="m-sub-link">
                      <span>{l.label}</span>
                      <svg viewBox="0 0 24 24" className="size-3.5 opacity-60" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
                        <path d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>
    </div>
  );
}
