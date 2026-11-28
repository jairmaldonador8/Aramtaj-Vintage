"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "@/components/providers";
import type { Category, EarringType } from "@/lib/catalog/types";
import { decadeLabel, localePath } from "@/lib/i18n";

/*
 * Shop bar (28 nov 2026, Jair, fashion-house listing reference): sticky under
 * the header. Categories on the left; Filters (a side panel), Sort and the
 * 3 / 4 per row view on the right. Everything is URL-driven, so a filtered
 * listing can be shared and is rendered on the server.
 */

export type ShopActive = { designer?: string; decade?: string; type?: string; sort?: string };

function hrefWith(base: string, active: ShopActive, patch: Partial<ShopActive>) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...active, ...patch })) if (v) params.set(k, v);
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

/* The grid density lives on <html data-shop-cols>, remembered per browser. */
const COLS_KEY = "at_shop_cols";
const COLS_EVENT = "shop:cols";
function readCols(): "3" | "4" {
  try {
    return localStorage.getItem(COLS_KEY) === "3" ? "3" : "4";
  } catch {
    return "4";
  }
}
function subscribeCols(cb: () => void) {
  window.addEventListener(COLS_EVENT, cb);
  return () => window.removeEventListener(COLS_EVENT, cb);
}

export function ShopBar({
  base,
  current,
  categories,
  active,
  designers,
  decades,
  earringTypes,
  count,
}: {
  base: string;
  current?: Category;
  categories: Category[];
  active: ShopActive;
  designers: string[];
  decades: string[];
  earringTypes: EarringType[];
  count: number;
}) {
  const { lang, t } = useI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [panel, setPanel] = useState(false);
  const cols = useSyncExternalStore(subscribeCols, readCols, () => "4");
  const sortId = useId();
  const cats = useRef<HTMLElement>(null);

  // Phones: the categories slide sideways; the fades and the "›" hint show only
  // where there is more to see, so the last one is never half-hidden.
  useEffect(() => {
    const el = cats.current;
    if (!el) return;
    const sync = () => {
      const max = el.scrollWidth - el.clientWidth;
      el.toggleAttribute("data-more-left", el.scrollLeft > 4);
      el.toggleAttribute("data-more-right", el.scrollLeft < max - 4);
    };
    sync();
    // Bring the current category into view (sideways only; the page itself never moves).
    const cur = el.querySelector<HTMLElement>('[aria-current="page"]');
    if (cur) el.scrollLeft = Math.max(0, cur.offsetLeft - (el.clientWidth - cur.offsetWidth) / 2);
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      el.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [current]);

  useEffect(() => {
    document.documentElement.setAttribute("data-shop-cols", cols);
    return () => document.documentElement.removeAttribute("data-shop-cols");
  }, [cols]);

  const setCols = (c: "3" | "4") => {
    try {
      localStorage.setItem(COLS_KEY, c);
    } catch {}
    window.dispatchEvent(new Event(COLS_EVENT));
  };
  const go = (patch: Partial<ShopActive>) =>
    startTransition(() => router.push(hrefWith(base, active, patch), { scroll: false }));

  const nFilters = [active.designer, active.decade, active.type].filter(Boolean).length;
  const link = (active: boolean) => `shop-cat ${active ? "is-active" : ""}`;

  return (
    <div className={`shop-bar sticky top-[var(--header-h)] z-30 border-y border-line ${pending ? "is-pending" : ""}`}>
      <div className="container-site flex h-12 items-center justify-between gap-6 md:h-14">
        <div className="shop-cats-wrap relative min-w-0 flex-1">
        <nav ref={cats} aria-label={t.shop.categories} className="shop-cats -ml-1 flex min-w-0 items-center gap-5 overflow-x-auto md:gap-7">
          <Link href={localePath(lang, "/shop")} className={link(!current)} aria-current={!current ? "page" : undefined}>
            {t.shop.allTab}
          </Link>
          {categories.map((c) => (
            <Link
              key={c}
              href={localePath(lang, `/shop/${c}`)}
              className={link(current === c)}
              aria-current={current === c ? "page" : undefined}
            >
              {t.categories[c]}
            </Link>
          ))}
        </nav>
          <span aria-hidden className="shop-cats-hint">
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.4">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </span>
        </div>

        <div className="shop-bar-tools flex shrink-0 items-center gap-4 md:gap-7">
          <button type="button" onClick={() => setPanel(true)} className="shop-cat" aria-haspopup="dialog">
            {t.shop.filters}
            {nFilters > 0 && <span className="ml-1 tabular-nums">({nFilters})</span>}
          </button>
          <label htmlFor={sortId} className="sr-only">
            {t.shop.sort}
          </label>
          <span className="relative hidden md:inline-flex">
            <select
              id={sortId}
              value={active.sort ?? ""}
              onChange={(e) => go({ sort: e.target.value || undefined })}
              className="shop-sort"
            >
              <option value="">{t.shop.sort}</option>
              <option value="price-asc">{t.shop.sortOptions.priceAsc}</option>
              <option value="price-desc">{t.shop.sortOptions.priceDesc}</option>
            </select>
          </span>
          <div role="group" aria-label={t.shop.view} className="hidden items-center gap-1.5 md:flex">
            {(["3", "4"] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCols(c)}
                aria-pressed={cols === c}
                aria-label={t.shop.viewCols(Number(c))}
                className="shop-view"
              >
                <span aria-hidden className={`grid gap-[2px] ${c === "3" ? "grid-cols-3" : "grid-cols-4"}`}>
                  {Array.from({ length: Number(c) }).map((_, i) => (
                    <span key={i} className="block h-3 w-[3px] bg-current" />
                  ))}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {panel && (
        <FilterPanel
          onClose={() => setPanel(false)}
          active={active}
          designers={designers}
          decades={decades}
          earringTypes={earringTypes}
          count={count}
          go={go}
          clear={() => go({ designer: undefined, decade: undefined, type: undefined })}
          labelDecade={(d) => decadeLabel(d, lang)}
        />
      )}
    </div>
  );
}

function FilterPanel({
  onClose,
  active,
  designers,
  decades,
  earringTypes,
  count,
  go,
  clear,
  labelDecade,
}: {
  onClose: () => void;
  active: ShopActive;
  designers: string[];
  decades: string[];
  earringTypes: EarringType[];
  count: number;
  go: (patch: Partial<ShopActive>) => void;
  clear: () => void;
  labelDecade: (d: string) => string;
}) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(false);
  const uid = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const opener = document.activeElement as HTMLElement | null;
    d.showModal();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => setShown(true));
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.style.overflow = prev;
      if (d.open) d.close();
      opener?.focus?.();
    };
  }, []);
  const close = () => {
    setShown(false);
    window.setTimeout(onClose, 320);
  };

  const group = (key: "designer" | "decade" | "type", label: string, options: { value: string; label: string }[]) =>
    options.length < 2 ? null : (
      <fieldset className="border-b border-line py-6">
        <legend className="eyebrow float-left mb-4 w-full">{label}</legend>
        <ul className="clear-both space-y-1">
          {options.map((o) => {
            const on = active[key] === o.value;
            return (
              <li key={o.value}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => go({ [key]: on ? undefined : o.value })}
                  className={`filter-opt ${on ? "is-on" : ""}`}
                >
                  {o.label}
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>
    );

  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby={`${uid}-t`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      data-shown={shown}
      className="inquiry-sheet fixed m-0 flex max-h-[94dvh] w-full max-w-none flex-col overflow-hidden bg-cream p-0 text-ink backdrop:bg-onyx/45 md:inset-y-0 md:right-0 md:left-auto md:h-dvh md:max-h-none md:w-[420px]"
    >
      <div className="flex items-center justify-between border-b border-line px-6 pt-5 pb-4 md:px-9 md:pt-7">
        <h2 id={`${uid}-t`} className="nav-link !py-0">
          {t.shop.filters}
        </h2>
        <button type="button" onClick={close} aria-label={t.shop.close} className="-mr-3 inline-flex size-11 items-center justify-center">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden>
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-6 md:px-9">
        {/* Sort lives here on phones */}
        <fieldset className="border-b border-line py-6 md:hidden">
          <legend className="eyebrow float-left mb-4 w-full">{t.shop.sort}</legend>
          <ul className="clear-both space-y-1">
            {(
              [
                ["", t.shop.sortOptions.recommended],
                ["price-asc", t.shop.sortOptions.priceAsc],
                ["price-desc", t.shop.sortOptions.priceDesc],
              ] as const
            ).map(([v, l]) => (
              <li key={v}>
                <button type="button" onClick={() => go({ sort: v || undefined })} className={`filter-opt ${(active.sort ?? "") === v ? "is-on" : ""}`}>
                  {l}
                </button>
              </li>
            ))}
          </ul>
        </fieldset>
        {group("designer", t.shop.designer, designers.map((d) => ({ value: d, label: d })))}
        {group("decade", t.shop.decade, decades.map((d) => ({ value: d, label: labelDecade(d) })))}
        {group("type", t.shop.earringType, earringTypes.map((e) => ({ value: e, label: t.earring[e] })))}
      </div>
      <div className="flex gap-3 border-t border-line px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-9">
        <button type="button" onClick={clear} className="btn-outline flex-1">
          {t.shop.clear}
        </button>
        <button type="button" onClick={close} className="btn-primary flex-1">
          {t.shop.showResults(count)}
        </button>
      </div>
    </dialog>,
    document.body,
  );
}
