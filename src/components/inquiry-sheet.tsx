"use client";

import Image from "next/image";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "@/components/providers";
import { WhatsAppIcon } from "@/components/whatsapp-float";
import { logReservation } from "@/lib/account";
import { track } from "@/lib/analytics";
import type { Money } from "@/lib/catalog/types";
import { INTL_LOCALE, localePath } from "@/lib/i18n";
import { PROMO_STORAGE, promo } from "@/lib/promo";
import { site, whatsappLink } from "@/lib/site";

export type InquiryIntent = "buy" | "photos" | "question";
const INTENTS: InquiryIntent[] = ["buy", "photos", "question"];

export interface InquiryPiece {
  handle: string;
  title: string;
  /** Uppercase reference, e.g. "VB-E001". */
  sku: string;
  price: Money | null;
  image?: { url: string; alt: string };
}

/** The real price is always USD, as "$185 USD" (pesos are only ever an approximation on screen). */
export function usdText(price: Money | null, lang: "en" | "es") {
  if (!price) return "";
  return `$${new Intl.NumberFormat(INTL_LOCALE[lang], { maximumFractionDigits: 0 }).format(price.amount)} ${price.currencyCode}`;
}

function readJoined(): boolean {
  try {
    return localStorage.getItem(PROMO_STORAGE.joined) === "1";
  } catch {
    return false;
  }
}

function readSaved(): { name: string; city: string } {
  try {
    const v = JSON.parse(localStorage.getItem(PROMO_STORAGE.inquiry) ?? "null");
    return { name: typeof v?.name === "string" ? v.name : "", city: typeof v?.city === "string" ? v.city : "" };
  } catch {
    return { name: "", city: "" };
  }
}

/** Plain "buy" claim message: also what the no-JS link points to. */
export function useClaimMessage(piece: InquiryPiece) {
  const { lang, t } = useI18n();
  const url = `${site.url}${localePath(lang, `/pieces/${piece.handle}`)}`;
  const price = usdText(piece.price, lang);
  return (extra: { intent?: InquiryIntent; name?: string; city?: string; code?: string } = {}) =>
    t.whatsapp.claim({ title: piece.title, sku: piece.sku, price, url, intent: extra.intent ?? "buy", ...extra });
}

export function InquirySheet({
  piece,
  location,
  onClose,
  initialIntent = "buy",
}: {
  piece: InquiryPiece;
  location: string;
  onClose: () => void;
  /** "buy" from Reserve this piece, "question" from Ask a question. */
  initialIntent?: InquiryIntent;
}) {
  const { lang, t } = useI18n();
  const q = t.inquiry;
  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(false);
  const [intent, setIntent] = useState<InquiryIntent>(initialIntent);
  // Mounted only after a click, so reading localStorage in the initializer is safe.
  const [saved] = useState(readSaved);
  const [name, setName] = useState(saved.name);
  const [city, setCity] = useState(saved.city);
  const [joined, setJoined] = useState(readJoined);
  const claim = useClaimMessage(piece);

  // Open as a modal (focus trap, Esc, inert page, focus restore are native), lock scroll.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const opener = document.activeElement as HTMLElement | null;
    d.showModal();
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => setShown(true));
    track("inquiry_open", { piece: piece.handle });
    const onJoined = () => setJoined(true);
    window.addEventListener("circle:joined", onJoined);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("circle:joined", onJoined);
      document.documentElement.style.overflow = prevOverflow;
      if (d.open) d.close();
      opener?.focus?.();
    };
  }, [piece.handle]);

  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const close = () => {
    setShown(false);
    window.setTimeout(onClose, reduced() ? 0 : 320);
  };

  const code = joined ? promo.welcomeCode : undefined;
  const href = useMemo(
    () => whatsappLink(claim({ intent, name: name.trim() || undefined, city: city.trim() || undefined, code })),
    [claim, intent, name, city, code],
  );
  const skipHref = whatsappLink(claim({ code }));

  const remember = () => {
    try {
      localStorage.setItem(PROMO_STORAGE.inquiry, JSON.stringify({ name: name.trim(), city: city.trim() }));
    } catch {}
  };
  const go = (loc: string, i: InquiryIntent) => {
    track("whatsapp_click", { location: loc, piece: piece.handle, intent: i });
    // Signed-in clients see it later in My account → Reservations (no-op when signed out).
    void logReservation({ handle: piece.handle, sku: piece.sku, title: piece.title, image: piece.image?.url, price: piece.price, intent: i });
    window.setTimeout(close, 400);
  };

  const field =
    "mt-2 block min-h-11 w-full border-0 border-b border-line bg-transparent px-0 py-2 text-[16px] text-ink placeholder:text-muted/60 focus:border-ink focus:ring-0 focus:outline-none";
  const price = usdText(piece.price, lang);

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={`${uid}-title`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) close();
      }}
      data-shown={shown}
      className="inquiry-sheet fixed m-0 flex max-h-[94dvh] w-full max-w-none flex-col overflow-hidden bg-cream p-0 text-ink backdrop:bg-onyx/55 md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:h-dvh md:w-[440px]"
    >
      <div className="flex items-center justify-between px-6 pt-5 pb-3 md:px-9 md:pt-7">
        <p className="eyebrow">{q.eyebrow}</p>
        <button
          type="button"
          onClick={close}
          aria-label={q.close}
          className="-mr-3 inline-flex size-11 items-center justify-center text-ink/70 hover:text-ink"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden>
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
      </div>

      <div className="mx-6 flex shrink-0 items-center gap-4 border-y border-line py-3 md:mx-9">
        {piece.image && (
          <Image
            src={piece.image.url}
            alt=""
            width={56}
            height={70}
            className="h-[70px] w-14 shrink-0 object-cover"
          />
        )}
        <div className="min-w-0">
          <p className="piece-name line-clamp-2 text-[20px]">{piece.title}</p>
          <p className="mt-1 text-[0.9375rem] text-muted tabular-nums">
            {price}
            {price && " · "}
            <span className="label text-[0.75rem]">{piece.sku}</span>
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain px-6 pb-6 md:px-9">
        <h2 id={`${uid}-title`} className="display-sm mt-6">
          {q.title[0]} <span className="accent">{q.title[1]}</span>
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-ink/80">{q.lede}</p>

        <fieldset className="mt-5">
          <legend className="label text-[0.75rem] text-muted">{q.intentLabel}</legend>
          <div className="mt-2 border-b border-line">
            {INTENTS.map((key) => (
              <label
                key={key}
                className="group flex min-h-11 cursor-pointer items-baseline border-t border-line py-2.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[-2px] has-[:focus-visible]:outline-bronze"
              >
                <input
                  type="radio"
                  name={`${uid}-intent`}
                  value={key}
                  checked={intent === key}
                  onChange={() => setIntent(key)}
                  className="sr-only"
                />
                <span
                  className={`flex-1 text-[15px] transition-colors duration-300 ${
                    intent === key ? "text-ink" : "text-ink/60 group-hover:text-ink"
                  }`}
                >
                  {q.intents[key]}
                </span>
                <span
                  aria-hidden
                  className={`ml-3 size-[9px] shrink-0 self-center rounded-full border transition-all duration-300 ${
                    intent === key ? "border-bronze bg-bronze" : "border-line"
                  }`}
                />
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-5 grid gap-4">
          <label className="block">
            <span className="label text-[0.75rem] text-muted">{q.name}</span>
            <input
              type="text"
              name="name"
              autoComplete="given-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={q.namePlaceholder}
              className={field}
            />
          </label>
          <label className="block">
            <span className="label text-[0.75rem] text-muted">{q.city}</span>
            <input
              type="text"
              name="city"
              autoComplete="address-level2"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={q.cityPlaceholder}
              className={field}
            />
          </label>
        </div>

        {joined && <p className="mt-5 text-[0.875rem] leading-snug text-bronze">{q.withCode(promo.welcomeCode)}</p>}
      </div>

      <div className="border-t border-line bg-cream px-6 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:px-9 md:pb-8">
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          onClick={() => {
            remember();
            go(location, intent);
          }}
          className="btn-primary w-full"
        >
          <WhatsAppIcon className="size-4" />
          {q.continue}
        </a>
        <div className="mt-1 text-center">
          <a
            href={skipHref}
            target="_blank"
            rel="noreferrer"
            onClick={() => go(location, "buy")}
            className="link-underline inline-flex min-h-11 items-center text-[0.875rem]"
          >
            {q.skip}
          </a>
        </div>
        <p className="mt-1 text-center text-[0.8125rem] leading-snug text-muted">{q.privacy}</p>
      </div>
    </dialog>,
    document.body,
  );
}
