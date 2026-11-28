"use client";

import Image from "next/image";
import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { Price } from "@/components/price";
import { useI18n } from "@/components/providers";
import { WhatsAppIcon } from "@/components/whatsapp-float";
import { type InquiryPiece, usdText } from "@/components/inquiry-sheet";
import { track } from "@/lib/analytics";
import { localePath } from "@/lib/i18n";
import { PROMO_STORAGE, promo } from "@/lib/promo";
import { site, whatsappLink } from "@/lib/site";

/**
 * Bag + wishlist (28 nov 2026, Jair, fashion-house header reference).
 *
 * Step 1 has NO checkout (CLAUDE.md §2): the bag is a shortlist kept in this
 * browser, and "Request on WhatsApp" sends every piece in one prefilled
 * message so Aram can confirm and close the sale by hand.
 * Step 2: this same bag becomes the Shopify cart; only `BagPanel`'s footer
 * (WhatsApp → checkout) changes, the header and buttons stay.
 * The wishlist (heart) is the same kind of list, kept apart.
 */

export type BagItem = InquiryPiece;
type ListKey = "at_bag" | "at_wishlist";

/* ─── A list of pieces in localStorage (stable snapshots for useSyncExternalStore) ─── */

const EMPTY: BagItem[] = [];
const cache = new Map<ListKey, { raw: string | null; items: BagItem[] }>();

function readList(key: ListKey): BagItem[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {}
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.items;
  let items = EMPTY;
  try {
    const v = JSON.parse(raw ?? "[]");
    if (Array.isArray(v)) items = v.filter((i) => i && typeof i.handle === "string" && typeof i.title === "string");
  } catch {}
  cache.set(key, { raw, items });
  return items;
}

const CHANGE = "saved:change";
function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === "at_bag" || e.key === "at_wishlist") cb();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE, cb);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE, cb);
  };
}

function writeList(key: ListKey, next: BagItem[]) {
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {}
  window.dispatchEvent(new Event(CHANGE));
}

type ListState = {
  items: BagItem[];
  has: (handle: string) => boolean;
  add: (item: BagItem) => void;
  remove: (handle: string) => void;
  toggle: (item: BagItem) => void;
  addAll: (list: BagItem[]) => void;
  open: () => void;
};

const noop: ListState = {
  items: [],
  has: () => false,
  add: () => {},
  remove: () => {},
  toggle: () => {},
  addAll: () => {},
  open: () => {},
};
const BagContext = createContext<ListState>(noop);
const WishContext = createContext<ListState>(noop);

export const useBag = () => useContext(BagContext);
export const useWishlist = () => useContext(WishContext);

function useList(key: ListKey, event: string, open: () => void): ListState {
  // The server render (and hydration) always shows an empty list; then the stored one.
  const items = useSyncExternalStore(
    subscribe,
    () => readList(key),
    () => EMPTY,
  );
  const save = useCallback((next: BagItem[]) => writeList(key, next), [key]);
  return useMemo<ListState>(() => {
    const has = (handle: string) => items.some((i) => i.handle === handle);
    const add = (item: BagItem) => {
      if (has(item.handle)) return;
      save([...items, item]);
      track(event, { piece: item.handle });
    };
    const remove = (handle: string) => save(items.filter((i) => i.handle !== handle));
    const addAll = (list: BagItem[]) => save([...items, ...list.filter((i) => !has(i.handle))]);
    return { items, has, add, remove, addAll, toggle: (item) => (has(item.handle) ? remove(item.handle) : add(item)), open };
  }, [items, save, event, open]);
}

export function BagProvider({ children }: { children: React.ReactNode }) {
  const [panel, setPanel] = useState<null | "bag" | "wishlist">(null);
  const openBag = useCallback(() => setPanel("bag"), []);
  const openWish = useCallback(() => setPanel("wishlist"), []);
  const bag = useList("at_bag", "add_to_bag", openBag);
  const wish = useList("at_wishlist", "add_to_wishlist", openWish);

  return (
    <BagContext.Provider value={bag}>
      <WishContext.Provider value={wish}>
        {children}
        {panel && <SavedPanel kind={panel} onClose={() => setPanel(null)} />}
      </WishContext.Provider>
    </BagContext.Provider>
  );
}

/* ─── Icons (1.15 px hairlines, like the type) ─── */

export function BagIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.15" aria-hidden>
      <path d="M4.5 8.5h15l-1 12h-13z" strokeLinejoin="round" />
      <path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5" strokeLinecap="round" />
    </svg>
  );
}

export function HeartIcon({ className, filled }: { className?: string; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.15" aria-hidden>
      <path
        d="M12 20s-7.5-4.6-7.5-10.1A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SearchIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.15" aria-hidden>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M15 15l5 5" strokeLinecap="round" />
    </svg>
  );
}

/* ─── Header buttons ─── */

function CountBadge({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span aria-hidden className="bag-count">
      <span>{n}</span>
    </span>
  );
}

export function BagButton() {
  const { t } = useI18n();
  const { items, open } = useBag();
  const n = items.length;
  return (
    <button
      type="button"
      onClick={open}
      aria-haspopup="dialog"
      aria-label={n ? t.bag.openCount(n) : t.bag.open}
      className="icon-btn relative"
    >
      <BagIcon className="size-[1.2rem]" />
      <CountBadge n={n} />
    </button>
  );
}

export function WishlistButton({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  const { items, open } = useWishlist();
  const n = items.length;
  return (
    <button
      type="button"
      onClick={open}
      aria-haspopup="dialog"
      aria-label={n ? t.wishlist.openCount(n) : t.wishlist.open}
      className={`icon-btn relative ${className}`}
    >
      <HeartIcon className="size-[1.2rem]" />
      <CountBadge n={n} />
    </button>
  );
}

/** Heart on a card or the piece page: toggles the piece in the wishlist. */
export function HeartToggle({ piece, className = "" }: { piece: BagItem; className?: string }) {
  const { t } = useI18n();
  const { has, toggle } = useWishlist();
  const on = has(piece.handle);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? t.wishlist.remove(piece.title) : t.wishlist.add(piece.title)}
      onClick={(e) => {
        // Cards are links: keep the click on the heart.
        e.preventDefault();
        e.stopPropagation();
        toggle(piece);
      }}
      className={`heart-toggle ${on ? "is-on" : ""} ${className}`}
    >
      <HeartIcon className="size-[1.1rem]" filled={on} />
    </button>
  );
}

/** Piece page: "Add to bag" / "In your bag", with the heart beside it. */
export function AddToBag({ piece }: { piece: BagItem }) {
  const { t } = useI18n();
  const { has, add, open } = useBag();
  const inBag = has(piece.handle);
  return (
    <div className="flex gap-3">
      <button
        type="button"
        onClick={() => {
          if (!inBag) add(piece);
          open();
        }}
        className="btn-outline flex-1"
      >
        <BagIcon className="size-4" />
        {inBag ? t.bag.inBag : t.bag.add}
      </button>
      <HeartToggle piece={piece} className="heart-toggle--box" />
    </div>
  );
}

/* ─── Side panel (bag or wishlist) ─── */

function SavedPanel({ kind, onClose }: { kind: "bag" | "wishlist"; onClose: () => void }) {
  const { lang, t } = useI18n();
  const bag = useBag();
  const wish = useWishlist();
  const list = kind === "bag" ? bag : wish;
  const { items, remove } = list;
  const copy = kind === "bag" ? t.bag : t.wishlist;
  const uid = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const opener = document.activeElement as HTMLElement | null;
    d.showModal();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => setShown(true));
    track(kind === "bag" ? "bag_open" : "wishlist_open", {});
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.style.overflow = prev;
      if (d.open) d.close();
      opener?.focus?.();
    };
  }, [kind]);

  const close = () => {
    setShown(false);
    window.setTimeout(onClose, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 320);
  };

  const total = items.reduce((sum, i) => sum + (i.price?.amount ?? 0), 0);
  const totalMoney = items.length && items.every((i) => i.price) ? { amount: total, currencyCode: "USD" } : null;

  const message = () => {
    let joined = false;
    try {
      joined = localStorage.getItem(PROMO_STORAGE.joined) === "1";
    } catch {}
    return t.bag.message({
      pieces: items.map((i) => ({
        title: i.title,
        sku: i.sku,
        price: usdText(i.price, lang),
        url: `${site.url}${localePath(lang, `/pieces/${i.handle}`)}`,
      })),
      total: totalMoney ? usdText(totalMoney, lang) : "",
      code: joined ? promo.welcomeCode : undefined,
    });
  };

  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby={`${uid}-title`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      data-shown={shown}
      className="inquiry-sheet fixed m-0 flex max-h-[94dvh] w-full max-w-none flex-col overflow-hidden bg-cream p-0 text-ink backdrop:bg-onyx/55 md:inset-y-0 md:right-0 md:left-auto md:h-dvh md:max-h-none md:w-[440px]"
    >
      <div className="flex items-center justify-between border-b border-line px-6 pt-5 pb-4 md:px-9 md:pt-7">
        <h2 id={`${uid}-title`} className="nav-link !py-0">
          {copy.title}
          {items.length > 0 && <span className="ml-2 text-muted">({items.length})</span>}
        </h2>
        <button
          type="button"
          onClick={close}
          aria-label={copy.close}
          className="-mr-3 inline-flex size-11 items-center justify-center text-ink/70 hover:text-ink"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden>
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center md:px-9">
          {kind === "bag" ? <BagIcon className="size-8 text-muted" /> : <HeartIcon className="size-8 text-muted" />}
          <p className="display-sm mt-6">{copy.empty}</p>
          <p className="mt-3 max-w-xs text-[0.9375rem] text-muted">{copy.emptyNote}</p>
          <Link href={localePath(lang, "/shop")} onClick={close} className="btn-primary mt-8">
            {t.bag.shop}
          </Link>
        </div>
      ) : (
        <>
          <ul className="flex-1 overflow-y-auto px-6 md:px-9">
            {items.map((i) => (
              <li key={i.handle} className="flex gap-4 border-b border-line py-5">
                {i.image && (
                  <Link href={localePath(lang, `/pieces/${i.handle}`)} onClick={close} className="shrink-0 overflow-hidden">
                    <Image src={i.image.url} alt="" width={80} height={100} className="h-[100px] w-20 object-cover" />
                  </Link>
                )}
                <div className="flex min-w-0 flex-1 flex-col">
                  <Link
                    href={localePath(lang, `/pieces/${i.handle}`)}
                    onClick={close}
                    className="piece-name line-clamp-2 text-[20px] hover:opacity-70"
                  >
                    {i.title}
                  </Link>
                  <p className="label mt-1 text-[0.75rem] text-muted">{i.sku}</p>
                  <div className="mt-auto flex flex-wrap items-baseline justify-between gap-3 pt-3">
                    <Price price={i.price} className="text-[0.9375rem]" />
                    <span className="flex gap-4">
                      {kind === "wishlist" && !bag.has(i.handle) && (
                        <button
                          type="button"
                          onClick={() => bag.add(i)}
                          className="text-[0.75rem] tracking-[0.12em] text-ink uppercase underline underline-offset-4 hover:opacity-60"
                        >
                          {t.bag.add}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => remove(i.handle)}
                        className="text-[0.75rem] tracking-[0.12em] text-muted uppercase underline-offset-4 hover:text-ink hover:underline"
                      >
                        {t.bag.remove}
                      </button>
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {kind === "bag" ? (
            <div className="border-t border-line px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-9">
              {totalMoney && (
                <div className="flex items-baseline justify-between">
                  <span className="nav-link !py-0">{t.bag.total}</span>
                  <Price price={totalMoney} className="text-[1.0625rem]" />
                </div>
              )}
              <p className="mt-3 text-[0.8125rem] leading-relaxed text-muted">{t.bag.note}</p>
              <a
                href={whatsappLink(message())}
                target="_blank"
                rel="noreferrer"
                onClick={() =>
                  track("whatsapp_click", { location: "bag", piece: items.map((i) => i.handle).join(","), intent: "buy" })
                }
                className="btn-primary mt-5 w-full"
              >
                <WhatsAppIcon className="size-4" />
                {t.bag.request}
              </a>
            </div>
          ) : (
            <div className="border-t border-line px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-9">
              <p className="text-[0.8125rem] leading-relaxed text-muted">{t.wishlist.note}</p>
              <button
                type="button"
                onClick={() => {
                  bag.addAll(items);
                  bag.open();
                }}
                className="btn-primary mt-5 w-full"
              >
                <BagIcon className="size-4" />
                {t.wishlist.allToBag}
              </button>
            </div>
          )}
        </>
      )}
    </dialog>,
    document.body,
  );
}
