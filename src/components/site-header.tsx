"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { AccountButton } from "@/components/account/account-button";
import { AccountSync } from "@/components/account/account-sync";
import { BagButton, WishlistButton } from "@/components/bag";
import { MegaNav, SearchButton } from "@/components/header-menus";
import { MobileNav } from "@/components/mobile-nav";
import { useI18n } from "@/components/providers";
import { CurrencySwitcher, LocaleSwitcher } from "@/components/switchers";
import { localePath, stripLocale } from "@/lib/i18n";
import type { NavData } from "@/lib/nav-data";

/**
 * House header (27 nov 2026, fashion-house reference): "☰ Menu" on the left at
 * every size, the ARAM TAJ wordmark small and centred, language · currency on
 * the right. Nothing else competes with the photograph.
 *
 * Home only: the wordmark starts monumental over the hero film and shrinks
 * into the bar over the first ~35% of a screen of scroll (--logo-p, 0 → 1).
 * The header stays clear (white type) over the film and the Winter curtain,
 * and only settles on white paper (--hero-p) when the first paper section
 * ([data-header-solid], the Winter pieces) reaches it.
 * Both are pure CSS driven by two numbers, so the server render already shows
 * the big logo and nothing jumps on hydration.
 */
/** Only the first home render of a page load resets the scroll (not in-app back/forward). */
let homeOpenedOnce = false;
/** Set by a click on the logo: the home must open on the hero film, at the very top. */
let heroFromLogo = false;

const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" });

export function SiteHeader({ showArchive, navData }: { showArchive: boolean; navData: NavData }) {
  const { lang, t } = useI18n();
  const pathname = usePathname();
  const isHome = stripLocale(pathname) === "/";

  // Scrolling down clears the bar to the logo alone; scrolling up brings the sides
  // back (Jair, 28 nov 2026). On the home it starts once the logo has reached the bar.
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!header) return;
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const dy = y - lastY;
      if (Math.abs(dy) < 6) return;
      lastY = y;
      const root = document.documentElement;
      const busy = root.hasAttribute("data-mega-open") || root.hasAttribute("data-menu-open");
      const from = isHome ? window.innerHeight * 0.45 : 120;
      if (dy > 0 && y > from && !busy) header.setAttribute("data-quiet", "");
      else if (dy < 0 || y <= from) header.removeAttribute("data-quiet");
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      header.removeAttribute("data-quiet");
    };
  }, [isHome]);

  useEffect(() => {
    const root = document.documentElement;
    if (!isHome) {
      root.style.removeProperty("--hero-p");
      root.style.removeProperty("--logo-p");
      return;
    }
    // A fresh visit or reload of the home always opens on the hero film (white
    // logo over the video), not wherever the browser restored the scroll to.
    if (!homeOpenedOnce || heroFromLogo) {
      homeOpenedOnce = true;
      heroFromLogo = false;
      if (!window.location.hash) {
        try {
          window.history.scrollRestoration = "manual";
        } catch {}
        toTop();
      }
    }
    let frame = 0;
    let lastHero = "";
    let lastP = "";
    const update = () => {
      frame = 0;
      const header = document.querySelector(".site-header");
      const brand = header?.querySelector<HTMLElement>(".header-brand");
      const mark = brand?.querySelector<HTMLElement>(".wordmark");
      const solidFrom = document.querySelector("[data-header-solid]");
      const hero = document.getElementById("hero");
      if (!header || !brand || !mark) return;
      const headerBottom = header.getBoundingClientRect().bottom;
      // Clear while something dark is still under the bar.
      const over = solidFrom
        ? solidFrom.getBoundingClientRect().top > headerBottom + 1
        : !!hero && hero.getBoundingClientRect().bottom > headerBottom + 1;
      const heroV = over ? "0" : "1";
      if (heroV !== lastHero) {
        lastHero = heroV;
        root.style.setProperty("--hero-p", heroV);
      }
      // The logo shrinks by scale only (GPU, no relayout), and its numbers live
      // on the logo itself, never on <html>: changing a variable on the root
      // restyled the whole page on every frame and made phones stutter.
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.35)));
      const pv = p.toFixed(3);
      if (pv === lastP) return;
      lastP = pv;
      const big = mark.offsetWidth || 1; // laid out at the large size (--logo-b)
      const rem = parseFloat(getComputedStyle(root).fontSize) || 16;
      const small = rem * (window.innerWidth >= 768 ? 12.5 : 10); // --logo-s
      const kMin = Math.min(1, small / big);
      brand.style.setProperty("--logo-p", pv);
      brand.style.setProperty("--logo-k", (kMin + (1 - kMin) * (1 - p)).toFixed(4));
      brand.style.setProperty("--logo-k-min", kMin.toFixed(4));
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      lastP = "";
      request();
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", onResize);
      root.style.removeProperty("--hero-p");
      const brand = document.querySelector<HTMLElement>(".site-header .header-brand");
      brand?.style.removeProperty("--logo-p");
      brand?.style.removeProperty("--logo-k");
      brand?.style.removeProperty("--logo-k-min");
    };
  }, [isHome]);

  return (
    <header
      className="site-header sticky top-0 z-40"
      data-home={isHome ? "" : undefined}
      style={{ ["--hp-default" as string]: isHome ? 0 : 1 }}
    >
      <div className="container-site flex h-[var(--header-h)] items-center justify-between">
        {/* Fashion-house bar (28 nov 2026, Jair, ysl.com): HIGHLIGHTS · SHOP · DESIGNERS on
            the left (each unfolds a text-only panel), ABOUT ARAM · HELP · JOIN · search ·
            wishlist · bag on the right, small tight uppercase. Phones: ☰ search | logo |
            wishlist bag; language, currency and contact live in the ☰ panel. */}
        <div className="header-side -ml-2 flex items-center gap-1 xl:ml-0 xl:gap-6">
          {/* ☰ Menu below 1280 px (it carries language and currency); from xl the bar itself is the menu (ysl.com). Breakpoints chosen so nothing ever touches the centred logo. */}
          <span className="xl:hidden">
            <MobileNav showArchive={showArchive} data={navData} />
          </span>
          <span className="xl:hidden">
            <SearchButton />
          </span>
          <MegaNav data={navData} />
          {/* Language · currency sit on the quiet left side, so the right keeps air around the logo */}
          <span className="header-switch hidden items-center gap-4 xl:ml-6 xl:flex">
            <LocaleSwitcher />
            <CurrencySwitcher />
          </span>
        </div>
        <div className="header-side -mr-2 flex items-center gap-1 xl:gap-3">
          <Link href={localePath(lang, "/about")} className="nav-link hidden xl:mr-3 min-[1800px]:inline-flex">
            {t.nav.about}
          </Link>
          <Link href={localePath(lang, "/help")} className="nav-link hidden xl:mr-3 min-[1800px]:inline-flex">
            {t.nav.help}
          </Link>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("circle:open"))}
            className="nav-link hidden xl:mr-3 xl:inline-flex"
          >
            {t.nav.join}
          </button>
          <span className="hidden xl:contents">
            <SearchButton />
          </span>
          {/* Desktop only (phones reach it from the ☰ menu); `.icon-btn` would beat `hidden`. */}
          <span className="hidden xl:contents">
            <AccountButton />
          </span>
          <WishlistButton />
          {/* Step 2: the same bag becomes the Shopify cart (bag.tsx). */}
          <BagButton />
          <AccountSync pieces={navData.pieces} />
        </div>
      </div>
      <Link
        href={localePath(lang)}
        aria-label={t.nav.home}
        className="header-brand"
        onClick={(e) => {
          // The logo always lands on the hero film, at the top, playing (Jair, 28 nov 2026).
          if (isHome && !window.location.hash) {
            e.preventDefault();
            toTop();
            window.dispatchEvent(new Event("hero:play"));
          } else {
            heroFromLogo = true;
          }
        }}
      >
        <span className="wordmark" />
        {isHome && (
          <span aria-hidden className="header-tagline">
            Vintage Bijoux
          </span>
        )}
      </Link>
    </header>
  );
}
