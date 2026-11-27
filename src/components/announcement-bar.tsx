"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useI18n } from "@/components/providers";
import { track } from "@/lib/analytics";
import { localePath } from "@/lib/i18n";
import { site, whatsappLink } from "@/lib/site";

const INTERVAL_MS = 5500;

const ctaClass =
  "shrink-0 whitespace-nowrap text-arena underline decoration-arena/70 underline-offset-[5px] transition-colors hover:decoration-arena focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-arena";

function Chevron({ dir }: { dir: "prev" | "next" }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden className="size-3" fill="none" stroke="currentColor" strokeWidth="1">
      <path d={dir === "prev" ? "M7.5 2 3.5 6l4 4" : "M4.5 2l4 4-4 4"} />
    </svg>
  );
}

const iconBtn =
  "grid size-10 place-items-center text-marfil/60 transition-colors hover:text-arena focus-visible:text-arena focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-4 focus-visible:outline-arena";

/**
 * Seasonal announcement bar: a slow rotating carousel (one line, fixed height).
 * Every message stays in the DOM stacked in one grid cell, so the bar never
 * changes height; only the active one is visible, focusable and announced.
 */
export function AnnouncementBar() {
  const { lang, t } = useI18n();
  const messages = t.announcement.messages.filter((m) => m.action !== "whatsapp" || site.whatsappNumber);

  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const playing = !userPaused && !hovered && messages.length > 1;
  const count = messages.length;

  const go = useCallback((delta: number) => setIndex((i) => (i + delta + count) % count), [count]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => go(1), INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [playing, index, go]);

  const actionFor = (m: (typeof messages)[number]) => {
    switch (m.action) {
      case "shop":
        return (
          <Link href={localePath(lang, "/shop")} className={ctaClass}>
            {m.cta}
          </Link>
        );
      case "circle":
        return (
          <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("circle:open"))} className={ctaClass}>
            {m.cta}
          </button>
        );
      case "whatsapp":
        return (
          <a
            href={whatsappLink(t.whatsapp.general)}
            target="_blank"
            rel="noreferrer"
            onClick={() => track("whatsapp_click", { location: "announcement" })}
            className={ctaClass}
          >
            {m.cta}
          </a>
        );
      case "launch":
        return (
          <Link href={`${localePath(lang)}#launch-list`} className={ctaClass}>
            {m.cta}
          </Link>
        );
    }
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t.announcement.region}
      className="announce bg-ink text-marfil"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <div className="mx-auto grid h-10 w-full max-w-[1320px] grid-cols-[2.5rem_1fr_2.5rem] items-center sm:grid-cols-[5rem_1fr_5rem] lg:px-[48px]">
        <div className="hidden items-center justify-end sm:flex">
          {count > 1 && (
            <button type="button" className={iconBtn} aria-label={t.announcement.prev} onClick={() => go(-1)}>
              <Chevron dir="prev" />
            </button>
          )}
        </div>
        <span aria-hidden className="sm:hidden" />

        <div aria-live={playing ? "off" : "polite"} aria-atomic="true" className="grid min-w-0 overflow-hidden">
          {messages.map((m, i) => {
            const active = i === index;
            return (
              <div
                key={m.action}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} / ${count}`}
                aria-hidden={!active}
                inert={!active}
                className={`col-start-1 row-start-1 flex min-w-0 items-center justify-center gap-x-3 px-1 text-[0.75rem] font-medium tracking-[0.16em] whitespace-nowrap uppercase transition-[opacity,transform] duration-700 ease-[var(--ease-lux)] motion-reduce:transition-none ${
                  active ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-1.5 opacity-0 motion-reduce:translate-y-0"
                }`}
              >
                <span className="truncate">
                  {m.lead}
                  <span className="hidden sm:inline">
                    <span aria-hidden className="mx-3 text-arena">
                      ·
                    </span>
                    <span className="text-marfil/70">{m.detail}</span>
                  </span>
                </span>
                {actionFor(m)}
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-end">
          {count > 1 && (
            <>
              <button type="button" className={`${iconBtn} hidden sm:grid`} aria-label={t.announcement.next} onClick={() => go(1)}>
                <Chevron dir="next" />
              </button>
              <button
                type="button"
                className={iconBtn}
                aria-label={userPaused ? t.announcement.play : t.announcement.pause}
                aria-pressed={userPaused}
                onClick={() => setUserPaused((p) => !p)}
              >
                <svg viewBox="0 0 12 12" aria-hidden className="size-2.5" fill="currentColor">
                  {userPaused ? <path d="M3 1.5v9l7.5-4.5z" /> : <path d="M3 1.5h2v9H3zM7 1.5h2v9H7z" />}
                </svg>
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
