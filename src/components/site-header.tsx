"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { MobileNav } from "@/components/mobile-nav";
import { useI18n } from "@/components/providers";
import { CurrencySwitcher, LocaleSwitcher } from "@/components/switchers";
import { localePath, stripLocale } from "@/lib/i18n";

/**
 * House header (27 nov 2026, fashion-house reference): "☰ Menu" on the left at
 * every size, the ARAM TAJ wordmark small and centred, language · currency on
 * the right. Nothing else competes with the photograph.
 *
 * Home only: the wordmark starts monumental over the hero film and shrinks
 * into the bar over the first ~35% of a screen of scroll (--logo-p, 0 → 1).
 * The header stays clear (white type) until the Winter curtain
 * ([data-header-solid]) reaches it, then settles on white paper (--hero-p).
 * Both are pure CSS driven by two numbers, so the server render already shows
 * the big logo and nothing jumps on hydration.
 */
export function SiteHeader({ showArchive }: { showArchive: boolean }) {
  const { lang, t } = useI18n();
  const pathname = usePathname();
  const isHome = stripLocale(pathname) === "/";

  useEffect(() => {
    const root = document.documentElement;
    if (!isHome) {
      root.style.removeProperty("--hero-p");
      root.style.removeProperty("--logo-p");
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const header = document.querySelector(".site-header");
      const solidFrom = document.querySelector("[data-header-solid]");
      const hero = document.getElementById("hero");
      if (!header) return;
      const headerBottom = header.getBoundingClientRect().bottom;
      // Clear while something dark is still under the bar.
      const over = solidFrom
        ? solidFrom.getBoundingClientRect().top > headerBottom + 1
        : !!hero && hero.getBoundingClientRect().bottom > headerBottom + 1;
      root.style.setProperty("--hero-p", over ? "0" : "1");
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.35)));
      root.style.setProperty("--logo-p", p.toFixed(4));
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      root.style.removeProperty("--hero-p");
      root.style.removeProperty("--logo-p");
    };
  }, [isHome]);

  return (
    <header
      className="site-header sticky top-0 z-40"
      data-home={isHome ? "" : undefined}
      style={{ ["--hp-default" as string]: isHome ? 0 : 1 }}
    >
      <div className="container-site flex h-[var(--header-h)] items-center justify-between">
        <MobileNav showArchive={showArchive} />
        <div className="-mr-1 flex items-center gap-3 md:gap-5">
          {/* Step 2: cart button goes here. */}
          <LocaleSwitcher />
          <span className="hidden md:contents">
            <CurrencySwitcher />
          </span>
        </div>
      </div>
      <Link href={localePath(lang)} aria-label={t.nav.home} className="header-brand">
        <span className="wordmark" />
      </Link>
    </header>
  );
}
