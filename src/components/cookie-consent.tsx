"use client";

import { useEffect, useId, useState } from "react";
import { useI18n } from "@/components/providers";
import { OPEN_CONSENT, saveConsent, useConsent, type Consent } from "@/lib/consent";

/**
 * Cookie notice, fashion-house style: a quiet white card at the bottom, black
 * "Accept all", plain "Reject", and "Settings" with the two optional groups.
 * Non-blocking (the page stays usable). While it is waiting for an answer,
 * <html data-consent-pending> tells the Circle card to hold back.
 */
export function CookieConsent() {
  const { t } = useI18n();
  const c = t.cookies;
  const { consent, known } = useConsent();
  const [reopened, setReopened] = useState(false);
  const [settings, setSettings] = useState(false);
  const [choice, setChoice] = useState<Consent>({ analytics: true, marketing: true });
  const titleId = useId();

  const pending = known && consent === null;
  const visible = pending || reopened;

  useEffect(() => {
    const root = document.documentElement;
    if (pending) root.setAttribute("data-consent-pending", "");
    else root.removeAttribute("data-consent-pending");
    return () => root.removeAttribute("data-consent-pending");
  }, [pending]);

  useEffect(() => {
    const open = () => {
      setChoice(consent ?? { analytics: true, marketing: true });
      setSettings(true);
      setReopened(true);
    };
    window.addEventListener(OPEN_CONSENT, open);
    return () => window.removeEventListener(OPEN_CONSENT, open);
  }, [consent]);

  const decide = (next: Consent) => {
    saveConsent(next);
    setReopened(false);
    setSettings(false);
  };

  if (!visible) return null;

  const btn =
    "min-h-11 flex-1 px-4 text-[0.6875rem] font-medium tracking-[0.2em] uppercase transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink";

  return (
    <section
      role="region"
      aria-labelledby={titleId}
      className="cookie-card fixed inset-x-3 bottom-3 z-[60] bg-paper p-5 text-ink shadow-[0_12px_40px_rgb(0_0_0/0.18)] md:inset-x-auto md:left-6 md:bottom-6 md:w-[30rem] md:p-6"
    >
      <h2 id={titleId} className="text-[0.6875rem] font-medium tracking-[0.24em] uppercase">
        {c.label}
      </h2>
      <p className="mt-3 text-[0.8125rem] leading-relaxed text-ink/80">{c.text}</p>

      {settings && (
        <ul className="mt-5 border-t border-line">
          <Row title={c.essential} note={c.essentialNote} on disabled label={c.alwaysOn} />
          <Row
            title={c.analytics}
            note={c.analyticsNote}
            on={choice.analytics}
            onToggle={() => setChoice((v) => ({ ...v, analytics: !v.analytics }))}
          />
          <Row
            title={c.marketing}
            note={c.marketingNote}
            on={choice.marketing}
            onToggle={() => setChoice((v) => ({ ...v, marketing: !v.marketing }))}
          />
        </ul>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {settings ? (
          <button type="button" onClick={() => decide(choice)} className={`${btn} border border-ink hover:bg-ink hover:text-paper`}>
            {c.save}
          </button>
        ) : (
          <button type="button" onClick={() => setSettings(true)} className={`${btn} border border-ink hover:bg-ink hover:text-paper`}>
            {c.settings}
          </button>
        )}
        <button
          type="button"
          onClick={() => decide({ analytics: false, marketing: false })}
          className={`${btn} border border-ink hover:bg-ink hover:text-paper`}
        >
          {c.reject}
        </button>
        <button
          type="button"
          onClick={() => decide({ analytics: true, marketing: true })}
          className={`${btn} basis-full border border-ink bg-ink text-paper hover:bg-ink/85 sm:basis-auto`}
        >
          {c.accept}
        </button>
      </div>
    </section>
  );
}

function Row({
  title,
  note,
  on,
  disabled,
  label,
  onToggle,
}: {
  title: string;
  note: string;
  on: boolean;
  disabled?: boolean;
  label?: string;
  onToggle?: () => void;
}) {
  return (
    <li className="flex items-start justify-between gap-6 border-b border-line py-4">
      <div>
        <p className="text-[0.75rem] font-medium tracking-[0.16em] uppercase">{title}</p>
        <p className="mt-1 text-[0.8125rem] leading-snug text-muted">{note}</p>
      </div>
      {disabled ? (
        <span className="shrink-0 pt-0.5 text-[0.6875rem] tracking-[0.12em] text-muted uppercase">{label}</span>
      ) : (
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label={title}
          onClick={onToggle}
          className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink ${
            on ? "border-ink bg-ink" : "border-line bg-sand"
          }`}
        >
          <span
            className={`absolute top-1/2 left-0.5 size-[1.125rem] -translate-y-1/2 rounded-full bg-paper shadow transition-transform duration-300 ${
              on ? "translate-x-5" : ""
            }`}
          />
        </button>
      )}
    </li>
  );
}
