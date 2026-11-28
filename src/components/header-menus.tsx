"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { HeartToggle, SearchIcon } from "@/components/bag";
import { Price } from "@/components/price";
import { useI18n } from "@/components/providers";
import { editorial } from "@/lib/editorial";
import { decadeLabel, localePath } from "@/lib/i18n";
import type { LitePiece, NavData } from "@/lib/nav-data";

/*
 * Fashion-house navigation (28 nov 2026, Jair, ysl.com reference):
 * HIGHLIGHTS and SHOP open full-width panels that unfold from the bar
 * (hover on desktop, click anywhere); the magnifier opens a search sheet over
 * the whole catalog. While any of them is open, the bar turns white
 * (html[data-mega-open]) and the big home logo settles into the bar.
 */

type MenuPanel = "highlights" | "shop";
type Panel = MenuPanel | "search" | null;

function useMegaState() {
  const [panel, setPanel] = useState<Panel>(null);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setPanel(null);
  }
  useEffect(() => {
    const root = document.documentElement;
    if (panel) root.setAttribute("data-mega-open", panel);
    else root.removeAttribute("data-mega-open");
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanel(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      root.removeAttribute("data-mega-open");
    };
  }, [panel]);
  return [panel, setPanel] as const;
}

/** Desktop bar, left: HIGHLIGHTS · SHOP · DESIGNERS, each unfolding its own text-only panel (ysl.com). */
export function MegaNav({ data }: { data: NavData }) {
  const { t } = useI18n();
  const [panel, setPanel] = useMegaState();
  const timer = useRef<number>(0);
  // A click pins the panel open (it stays until clicked again, Esc, a click
  // outside or navigating); hovering alone only previews it.
  const pinned = useRef(false);
  useEffect(() => {
    if (!panel) pinned.current = false; // closed by Esc or navigation
  }, [panel]);
  const ids = { highlights: useId(), shop: useId() };

  const hoverOpen = (p: MenuPanel) => {
    window.clearTimeout(timer.current);
    // Already open: switch at once, like a fashion-house bar; the first open waits a beat.
    timer.current = window.setTimeout(() => setPanel(p), panel && panel !== "search" ? 0 : 110);
  };
  const hoverClose = () => {
    window.clearTimeout(timer.current);
    if (pinned.current) return;
    timer.current = window.setTimeout(() => setPanel((cur) => (cur === "search" ? cur : null)), 220);
  };
  const keep = () => window.clearTimeout(timer.current);
  const close = useCallback(() => {
    pinned.current = false;
    setPanel(null);
  }, [setPanel]);
  const click = (p: MenuPanel) => {
    window.clearTimeout(timer.current);
    if (panel === p && pinned.current) {
      close();
      return;
    }
    pinned.current = true;
    setPanel(p);
  };

  // Search opens from the right-hand button (separate component); listen for it.
  useEffect(() => {
    const onSearch = () => setPanel("search");
    window.addEventListener("search:open", onSearch);
    return () => window.removeEventListener("search:open", onSearch);
  }, [setPanel]);

  const trigger = (p: MenuPanel, label: string) => (
    <button
      type="button"
      aria-expanded={panel === p}
      aria-controls={ids[p]}
      onClick={() => click(p)}
      onPointerEnter={(e) => e.pointerType === "mouse" && hoverOpen(p)}
      onPointerLeave={(e) => e.pointerType === "mouse" && hoverClose()}
      className="nav-link"
      data-active={panel === p ? "" : undefined}
      data-dim={panel && panel !== "search" && panel !== p ? "" : undefined}
    >
      {label}
    </button>
  );

  const box = (p: MenuPanel, body: React.ReactNode) => (
    <div
      id={ids[p]}
      onPointerEnter={keep}
      onPointerLeave={(e) => e.pointerType === "mouse" && hoverClose()}
      className="mega-panel mega-panel--text"
      data-open={panel === p ? "" : undefined}
      inert={panel !== p}
    >
      {body}
    </div>
  );

  return (
    <>
      <div className="hidden items-center gap-6 xl:flex">
        {trigger("highlights", t.nav.highlights)}
        {trigger("shop", t.nav.shop)}
      </div>

      {/* A light veil under the open panel: the page stays visible, as on ysl.com */}
      <div
        aria-hidden
        onClick={close}
        className={`mega-veil absolute inset-x-0 top-full h-[100dvh] transition-opacity duration-500 ${
          panel ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {box("highlights", <HighlightsPanel data={data} onNavigate={close} />)}
      {box("shop", <ShopPanel data={data} onNavigate={close} />)}
      <div className="mega-panel mega-panel--search" data-open={panel === "search" ? "" : undefined} inert={panel !== "search"}>
        {panel === "search" && <SearchPanel data={data} onClose={close} />}
      </div>
    </>
  );
}

export function SearchButton({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-label={t.search.open}
      onClick={() => window.dispatchEvent(new Event("search:open"))}
      className={`icon-btn ${className}`}
    >
      <SearchIcon className="size-[1.05rem]" />
    </button>
  );
}

/* ─── Text-only columns (ysl.com): a bold heading, then a short list of links ─── */

type ColLink = { label: string; href?: string; action?: () => void; gap?: boolean; /** keep "1960s", not "1960S" */ lower?: boolean };

function Column({ heading, links, onNavigate, i }: { heading: string; links: ColLink[]; onNavigate: () => void; i: number }) {
  return (
    <div className="mega-col mega-item" style={{ ["--i" as string]: i }}>
      <p className="mega-col__head">{heading}</p>
      <ul>
        {links.map((l, k) => (
          <li key={`${l.label}-${k}`} className={l.gap ? "mt-[1.1em]" : undefined}>
            {l.href ? (
              <Link href={l.href} onClick={onNavigate} className={`mega-col__link${l.lower ? " mega-col__link--lower" : ""}`}>
                {l.label}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onNavigate();
                  l.action?.();
                }}
                className="mega-col__link"
              >
                {l.label}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

const decadesOf = (d: string) => d.split(/\s*[–-]\s*/).filter(Boolean);

/* ─── HIGHLIGHTS ─── */

function HighlightsPanel({ data, onNavigate }: { data: NavData; onNavigate: () => void }) {
  const { lang, t } = useI18n();
  const hl = t.nav.hl;
  const joinCircle = () => window.dispatchEvent(new CustomEvent("circle:open"));
  const cols: { heading: string; links: ColLink[] }[] = [
    {
      heading: hl.winter,
      links: [
        { label: t.nav.shop, href: `${localePath(lang)}#winter` },
        { label: hl.christmas, href: `${localePath(lang)}#winter`, gap: true },
        { label: hl.explore, href: `${localePath(lang)}#highlights` },
      ],
    },
    {
      heading: hl.newIn,
      links: [
        { label: t.nav.shop, href: localePath(lang, "/shop") },
        ...data.categories.map((c, k) => ({ label: t.categories[c.key], href: localePath(lang, `/shop/${c.key}`), gap: k === 0 })),
        { label: t.nav.viewAll, href: localePath(lang, "/shop"), gap: true },
      ],
    },
    {
      heading: hl.circle,
      links: [
        { label: t.nav.join, action: joinCircle },
        { label: t.circle.xmasEyebrow, action: joinCircle, gap: true },
      ],
    },
    {
      heading: t.nav.about,
      links: [
        { label: hl.meet, href: localePath(lang, "/about") },
        { label: hl.designers, href: localePath(lang, "/designers"), gap: true },
        { label: t.nav.help, href: localePath(lang, "/help") },
      ],
    },
  ];
  return (
    <div className="mega-grid">
      {cols.map((c, i) => (
        <Column key={c.heading} heading={c.heading} links={c.links} onNavigate={onNavigate} i={i} />
      ))}
    </div>
  );
}

/* ─── SHOP: one column per category (its designers below), then decades ─── */

function ShopPanel({ data, onNavigate }: { data: NavData; onNavigate: () => void }) {
  const { lang, t } = useI18n();
  const cols = data.categories.map((c) => {
    const pool = data.pieces.filter((p) => p.category === c.key);
    const tally = new Map<string, number>();
    pool.forEach((p) => p.designer && tally.set(p.designer, (tally.get(p.designer) ?? 0) + 1));
    const names = [...tally]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 7)
      .map(([n]) => n);
    const base = localePath(lang, `/shop/${c.key}`);
    return {
      heading: t.categories[c.key],
      links: [
        { label: t.nav.shop, href: base },
        ...names.map((n, k) => ({ label: n, href: `${base}?designer=${encodeURIComponent(n)}`, gap: k === 0 })),
        { label: t.nav.viewAll, href: base, gap: true },
      ] as ColLink[],
    };
  });
  const decades = [...new Set(data.pieces.flatMap((p) => decadesOf(p.decade)))].sort();
  cols.push({
    heading: t.nav.decades,
    links: [
      ...decades.map((d) => ({ label: decadeLabel(d, lang), href: `${localePath(lang, "/shop")}?decade=${encodeURIComponent(d)}`, lower: true })),
      { label: t.nav.allPieces, href: localePath(lang, "/shop"), gap: true },
      { label: t.nav.allDesigners, href: localePath(lang, "/designers") },
    ],
  });
  return (
    <div className="mega-grid">
      {cols.map((c, i) => (
        <Column key={c.heading} heading={c.heading} links={c.links} onNavigate={onNavigate} i={i} />
      ))}
    </div>
  );
}

/* ─── SEARCH ─── */

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

function SearchPanel({ data, onClose }: { data: NavData; onClose: () => void }) {
  const { lang, t } = useI18n();
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const id = window.setTimeout(() => input.current?.focus(), 60);
    return () => window.clearTimeout(id);
  }, []);

  const index = useMemo(
    () =>
      data.pieces.map((p) => ({
        p,
        hay: norm([p.title, p.designer, t.categories[p.category], p.decade, p.sku].join(" ")),
      })),
    [data.pieces, t.categories],
  );
  const terms = norm(q).split(/\s+/).filter(Boolean);
  const results: LitePiece[] = terms.length
    ? index.filter(({ hay }) => terms.every((w) => hay.includes(w))).map(({ p }) => p)
    : [];

  return (
    <div className="container-site py-8 md:py-10">
      <div className="flex items-center gap-4 border-b border-ink pb-3">
        <SearchIcon className="size-5 shrink-0" />
        <label className="sr-only" htmlFor="site-search">
          {t.search.label}
        </label>
        <input
          ref={input}
          id="site-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.search.placeholder}
          autoComplete="off"
          className="min-w-0 flex-1 border-0 bg-transparent p-0 font-serif text-[1.5rem] text-ink placeholder:text-muted/60 focus:ring-0 focus:outline-none md:text-[2rem]"
        />
        <button type="button" onClick={onClose} className="nav-link shrink-0">
          {t.search.close}
        </button>
      </div>

      {!terms.length && (
        <>
          {/* The collection at a glance: each tile flips through its pieces like a short film */}
          <ul className="search-tiles mt-8">
            {data.categories.map((c, i) => (
              <li key={c.key} className="mega-item" style={{ ["--i" as string]: i }}>
                <Link href={localePath(lang, `/shop/${c.key}`)} onClick={onClose} className="group block">
                  <FlipTile images={c.images} offset={i} />
                  <p className="nav-link mt-3 !py-0">
                    <span className="card-title">{t.categories[c.key]}</span>
                    <span className="ml-1.5 text-muted tabular-nums">{c.count}</span>
                  </p>
                </Link>
              </li>
            ))}
            <li className="mega-item" style={{ ["--i" as string]: data.categories.length }}>
              <Link href={`${localePath(lang)}#winter`} onClick={onClose} className="group block">
                <div className="zoom-frame relative aspect-[3/4] overflow-hidden bg-onyx">
                  <Image src={editorial.winterTall.src} alt="" fill sizes="(min-width: 1024px) 15vw, 40vw" className="object-cover" />
                </div>
                <p className="nav-link mt-3 !py-0">
                  <span className="card-title">{t.nav.hl.winter}</span>
                </p>
              </Link>
            </li>
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <span className="eyebrow mr-2">{t.nav.designers}</span>
            {data.designers.slice(0, 6).map((d) => (
              <button key={d.slug} type="button" onClick={() => setQ(d.name)} className="chip">
                {d.name}
              </button>
            ))}
          </div>
        </>
      )}

      <p className="eyebrow mt-8" aria-live="polite">
        {terms.length ? t.search.results(results.length) : ""}
      </p>
      {!terms.length ? null : results.length === 0 ? (
        <p className="mt-4 text-[0.9375rem] text-muted">{t.search.none}</p>
      ) : (
        <ul className="mt-5 grid max-h-[52vh] grid-cols-2 gap-x-4 gap-y-8 overflow-y-auto pb-2 sm:grid-cols-3 lg:grid-cols-6">
          {results.slice(0, 24).map((p, i) => (
            <li key={p.handle} className="mega-item" style={{ ["--i" as string]: Math.min(i, 8) }}>
              <Link href={localePath(lang, `/pieces/${p.handle}`)} onClick={onClose} className="group block">
                <div className="zoom-frame relative aspect-[4/5] overflow-hidden bg-sand">
                  {p.image && <Image src={p.image.url} alt="" fill sizes="16vw" className="object-cover" />}
                  <HeartToggle piece={p} className="absolute top-2 right-2" />
                </div>
                <p className="eyebrow mt-3 truncate !text-[0.625rem]">
                  {[p.designer || t.categories[p.category], decadeLabel(p.decade, lang)].filter(Boolean).join(" · ")}
                </p>
                <p className="mt-1 line-clamp-2 text-[0.875rem] leading-snug">{p.title}</p>
                <Price price={p.price} className="mt-1 block text-[0.8125rem] text-ink/75" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** A category tile that cross-fades through a few of its pieces, slowly zooming, like a short loop. */
function FlipTile({ images, offset }: { images: { url: string; alt: string }[]; offset: number }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (images.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id = 0;
    const start = window.setTimeout(() => {
      id = window.setInterval(() => setI((n) => (n + 1) % images.length), 1500);
    }, offset * 220);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(id);
    };
  }, [images.length, offset]);
  return (
    <div className="zoom-frame flip-tile relative aspect-[3/4] overflow-hidden bg-sand">
      {images.map((img, n) => (
        <Image
          key={img.url}
          src={img.url}
          alt=""
          fill
          sizes="(min-width: 1024px) 15vw, 40vw"
          data-on={n === i ? "" : undefined}
          className="object-cover"
        />
      ))}
    </div>
  );
}
