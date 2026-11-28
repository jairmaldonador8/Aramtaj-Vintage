"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useI18n } from "@/components/providers";
import { stripLocale } from "@/lib/i18n";
import { PROMO_STORAGE, promo } from "@/lib/promo";

const TAB_HIDDEN = "at_circle_tab_hidden";

const safe = (fn: () => string | null) => {
  try {
    return fn();
  } catch {
    return null;
  }
};

/** Small frosted tab that reopens the welcome card after it was dismissed. Hidden once joined. */
export function CircleTab() {
  const { t } = useI18n();
  const pathname = usePathname();
  const [dismissedBefore, setDismissedBefore] = useState(false);
  const [hidden, setHidden] = useState(true);
  const [cardOpen, setCardOpen] = useState(false);

  useEffect(() => {
    const sync = () => {
      const at = Date.parse(safe(() => window.localStorage.getItem(PROMO_STORAGE.dismissedAt)) ?? "");
      const recent = Number.isFinite(at) && Date.now() - at < promo.popupSnoozeDays * 86_400_000;
      const joined = safe(() => window.localStorage.getItem(PROMO_STORAGE.joined)) === "1";
      const tabOff = safe(() => window.sessionStorage.getItem(TAB_HIDDEN)) === "1";
      setDismissedBefore(recent);
      setHidden(joined || tabOff);
    };
    sync();
    const onClosed = () => {
      setCardOpen(false);
      sync();
    };
    const onOpen = () => setCardOpen(true);
    window.addEventListener("circle:closed", onClosed);
    window.addEventListener("circle:joined", sync);
    window.addEventListener("circle:open", onOpen);
    return () => {
      window.removeEventListener("circle:closed", onClosed);
      window.removeEventListener("circle:joined", sync);
      window.removeEventListener("circle:open", onOpen);
    };
  }, []);

  if (hidden || !dismissedBefore || cardOpen) return null;
  const onPiece = stripLocale(pathname).startsWith("/pieces/");

  return (
    <div className="circle-tab" data-piece={onPiece}>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new CustomEvent("circle:open"))}
        className="label min-h-11 truncate py-2 pr-2 pl-4 text-[0.75rem] tracking-[0.18em] text-marfil transition-colors hover:text-arena focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-4 focus-visible:outline-arena"
      >
        {t.circle.cardOpen}
      </button>
      <button
        type="button"
        aria-label={t.circle.close}
        onClick={() => {
          try {
            window.sessionStorage.setItem(TAB_HIDDEN, "1");
          } catch {}
          setHidden(true);
        }}
        className="grid size-11 shrink-0 place-items-center text-marfil/60 transition-colors hover:text-arena focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-6 focus-visible:outline-arena"
      >
        <svg viewBox="0 0 14 14" aria-hidden className="size-3" fill="none" stroke="currentColor" strokeWidth="1">
          <path d="M1.5 1.5l11 11m0-11-11 11" />
        </svg>
      </button>
    </div>
  );
}
