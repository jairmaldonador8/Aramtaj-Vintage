"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState, useCallback, useEffect, useId, useRef, useState } from "react";
import { joinLaunchList, type LaunchListState } from "@/app/actions/launch-list";
import { editorial } from "@/lib/editorial";
import { useI18n } from "@/components/providers";
import { track } from "@/lib/analytics";
import { localePath, stripLocale } from "@/lib/i18n";
import { PROMO_STORAGE, promo } from "@/lib/promo";

const PIECE_GRACE_MS = 15000;
const SCROLL_TRIGGER = 0.45;

const read = (key: string) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {}
};

/** Auto-open at most once per browser session (tab), even if not dismissed. */
const SESSION_SHOWN = "at_circle_shown_session";
const shownThisSession = () => {
  try {
    return window.sessionStorage.getItem(SESSION_SHOWN) === "1";
  } catch {
    return false;
  }
};
const markShownThisSession = () => {
  try {
    window.sessionStorage.setItem(SESSION_SHOWN, "1");
  } catch {}
};

function snoozed() {
  if (promo.showOnEveryLoad) return false;
  if (shownThisSession()) return true;
  const at = Date.parse(read(PROMO_STORAGE.dismissedAt) ?? "");
  return Number.isFinite(at) && Date.now() - at < promo.popupSnoozeDays * 86_400_000;
}

/**
 * "The Aram Taj Circle" welcome card (10% off + US waiting list): floating frosted
 * glass over the hero. Native <dialog> (focus trap, Esc, focus return). It is the
 * first thing a visitor sees: opens ~1.2s after the page-transition curtain lifts,
 * once per session, 7-day snooze after dismissing. `?circle=qr` (QR campaign) opens
 * it at once, whatever the snooze.
 */
export function CirclePopup() {
  const { lang, t } = useI18n();
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);
  const [open, setOpen] = useState(false);
  const [joined, setJoined] = useState(false);
  const [copied, setCopied] = useState(false);
  const [source, setSource] = useState("welcome_popup");
  const [state, action, pending] = useActionState<LaunchListState, FormData>(joinLaunchList, { status: "idle" });
  const uid = useId();
  const titleId = `${uid}-title`;
  const msgId = `${uid}-msg`;
  const success = joined || state.status === "ok";

  // Latest-value refs for listeners that outlive a render.
  const pathRef = useRef(pathname);
  const enteredAt = useRef(0);
  const autoDone = useRef(false);
  const openRef = useRef(false);
  const qrRef = useRef(false);

  // Declared before the dialog-sync effect so onClose sees the new value.
  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    pathRef.current = pathname;
    enteredAt.current = Date.now();
  }, [pathname]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the saved flag once, after hydration
    setJoined(!promo.showOnEveryLoad && read(PROMO_STORAGE.joined) === "1");
  }, []);

  const show = useCallback((src?: string) => {
    setOpen(true);
    track("circle_popup_view", src ? { source: src } : {});
  }, []);

  // QR campaign entry (?circle=qr). The page is static, so read it on the client. Opens even
  // if snoozed / already shown; strips only `circle` from the URL (utm_* stay for GA4).
  useEffect(() => {
    if (!qrRef.current) {
      const params = new URLSearchParams(window.location.search);
      if (params.get("circle") === "qr") {
        qrRef.current = true;
        params.delete("circle");
        const qs = params.toString();
        try {
          window.history.replaceState(window.history.state, "", `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`);
        } catch {}
      }
    }
    if (!qrRef.current) return;
    const timer = window.setTimeout(() => {
      if (openRef.current) return;
      autoDone.current = true;
      markShownThisSession();
      setSource("qr");
      setJoined(read(PROMO_STORAGE.joined) === "1");
      show("qr");
    }, 350);
    return () => window.clearTimeout(timer);
  }, [show]);

  // Automatic opening: after the delay (counted from the curtain lifting) or scroll past 45%, gated.
  useEffect(() => {
    if ((!promo.showOnEveryLoad && read(PROMO_STORAGE.joined) === "1") || snoozed()) return;
    let timer = 0;
    let cleaned = false;
    let sawCurtain = false;

    const attempt = () => {
      if (cleaned || autoDone.current || qrRef.current) return;
      if (openRef.current) return;
      if ((!promo.showOnEveryLoad && read(PROMO_STORAGE.joined) === "1") || snoozed()) return;
      // Don't interrupt a buyer on a piece page.
      if (stripLocale(pathRef.current).startsWith("/pieces/")) {
        const wait = PIECE_GRACE_MS - (Date.now() - enteredAt.current);
        if (wait > 0) {
          window.clearTimeout(timer);
          timer = window.setTimeout(attempt, wait + 50);
          return;
        }
      }
      // Never stack over another open dialog (e.g. the WhatsApp inquiry sheet), nor under the curtain.
      const otherDialog = [...document.querySelectorAll("dialog[open]")].some((d) => d !== dialogRef.current);
      // The cookie notice waiting for an answer counts as a curtain: one thing at a time.
      const curtain =
        document.documentElement.hasAttribute("data-curtain") || document.documentElement.hasAttribute("data-consent-pending");
      if (otherDialog || curtain) {
        if (curtain) sawCurtain = true;
        window.clearTimeout(timer);
        timer = window.setTimeout(attempt, 400);
        return;
      }
      // The curtain just lifted: let the new page settle for the delay before the card.
      if (sawCurtain) {
        sawCurtain = false;
        window.clearTimeout(timer);
        timer = window.setTimeout(attempt, promo.popupDelayMs);
        return;
      }
      autoDone.current = true;
      markShownThisSession();
      show();
    };

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= SCROLL_TRIGGER) attempt();
    };

    timer = window.setTimeout(attempt, promo.popupDelayMs);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cleaned = true;
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [show]);

  // Manual opening (announcement bar, reopen tab): always allowed.
  useEffect(() => {
    const onOpen = () => {
      if (openRef.current) return;
      autoDone.current = true;
      setSource(qrRef.current ? "qr" : "welcome_popup");
      setJoined(read(PROMO_STORAGE.joined) === "1");
      show();
    };
    window.addEventListener("circle:open", onOpen);
    return () => window.removeEventListener("circle:open", onOpen);
  }, [show]);

  // Sync the native dialog with state, and lock the page behind it.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    if (!open) return;
    const root = document.documentElement;
    const gap = window.innerWidth - root.clientWidth;
    const prevOverflow = root.style.overflow;
    const prevPad = document.body.style.paddingRight;
    root.style.overflow = "hidden";
    if (gap > 0) document.body.style.paddingRight = `${gap}px`;
    return () => {
      root.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPad;
    };
  }, [open]);

  // After a successful signup the submit button unmounts: keep keyboard focus inside, on the title.
  useEffect(() => {
    if (success && open) document.getElementById(titleId)?.focus();
  }, [success, open, titleId]);

  // Successful signup: remember it, tell the rest of the site, count it.
  useEffect(() => {
    if (state.status !== "ok") return;
    write(PROMO_STORAGE.joined, "1");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reflect the persisted flag
    setJoined(true);
    track("launch_list_signup", { source });
    window.dispatchEvent(new CustomEvent("circle:joined"));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fire once per successful submit
  }, [state.status]);

  const dismiss = () => {
    write(PROMO_STORAGE.dismissedAt, new Date().toISOString());
    if (!success) track("circle_popup_dismiss");
    setOpen(false);
    window.dispatchEvent(new CustomEvent("circle:closed"));
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(promo.welcomeCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {}
  };

  const errors = { invalid: t.launch.invalid, "not-configured": t.launch.notConfigured, failed: t.launch.failed };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="circle-dialog"
      onClose={() => {
        // Esc / native close: keep state and the snooze in step.
        if (openRef.current) dismiss();
      }}
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        // Only a press that started AND ended on the backdrop closes it (not a text-selection drag).
        if (e.target === e.currentTarget && pressedBackdrop.current) dismiss();
        pressedBackdrop.current = false;
      }}
    >
      <div className="circle-panel grid text-marfil md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <button
          type="button"
          onClick={dismiss}
          aria-label={t.circle.close}
          className="absolute top-1 right-1 z-20 grid size-11 place-items-center text-marfil/75 transition-colors hover:text-arena focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-6 focus-visible:outline-arena"
        >
          <svg viewBox="0 0 14 14" aria-hidden className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M1.5 1.5l11 11m0-11-11 11" />
          </svg>
        </button>

        <div className="circle-art relative h-[7.5rem] md:h-auto md:min-h-[26rem]">
          <Image
            src={editorial.editBand.src}
            alt={editorial.editBand.alt[lang]}
            fill
            sizes="(min-width: 768px) 344px, 358px"
            className="object-cover object-[40%_50%]"
          />
          <div aria-hidden className="circle-art-fade absolute inset-0" />
        </div>

        <div className="circle-body relative flex flex-col justify-center px-6 pt-4 pb-5 md:px-10 md:py-10">

          <div className="flex items-center gap-3">
            <span aria-hidden className="wordmark w-32 text-marfil" />
            <span aria-hidden className="mr-9 h-px flex-1 bg-marfil/20 md:mr-8" />
          </div>

          <p className="label mt-4 text-[0.75rem] tracking-[0.3em] text-arena md:mt-6">{t.circle.xmasEyebrow}</p>
          <h2 id={titleId} tabIndex={-1} autoFocus className="display mt-2 text-[1.75rem] leading-[1.06] outline-none md:mt-3 md:text-[2.5rem]">
            {success ? (
              <>
                {t.circle.okTitle[0]} <span className="accent">{t.circle.okTitle[1]}</span>
              </>
            ) : (
              <>
                {t.circle.xmasTitle[0]} <span className="accent">{t.circle.xmasTitle[1]}</span>
              </>
            )}
          </h2>

          {success ? (
            <div role="status" className="mt-4 flex flex-col">
              <p className="text-[0.9375rem] leading-[1.6] font-light text-marfil/85">{t.circle.okBody}</p>
              <div className="mt-4 flex items-center justify-between gap-3 border border-dashed border-arena/60 py-2 pr-2 pl-4">
                <span className="flex flex-col">
                  <span className="label text-[0.75rem] text-arena/80">{t.circle.codeLabel}</span>
                  <span className="display text-[1.75rem] tracking-[0.18em] [font-variant-numeric:lining-nums] text-marfil">{promo.welcomeCode}</span>
                </span>
                <button
                  type="button"
                  onClick={copy}
                  className="label min-h-11 shrink-0 px-3 text-[0.75rem] text-arena underline decoration-arena/40 underline-offset-[6px] transition-colors hover:decoration-arena focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-arena"
                >
                  <span aria-live="polite">{copied ? t.circle.copied : t.circle.copy}</span>
                </button>
              </div>
              <Link href={localePath(lang, "/shop")} onClick={dismiss} className="btn-arena mt-4 w-full md:w-auto md:self-start">
                {t.circle.shop}
              </Link>
            </div>
          ) : (
            <>
              <p className="mt-3 text-[16px] font-light text-marfil md:mt-4 md:text-[17px]">{t.circle.xmasJoin}</p>
              <p className="mt-1 text-[0.875rem] leading-[1.5] font-light text-marfil/60">{t.circle.xmasMore}</p>

              <form action={action} noValidate className="mt-4 flex flex-col gap-3 md:mt-5 md:flex-row md:items-end md:gap-4">
                <input type="hidden" name="source" value={source} />
                <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
                <label className="sr-only" htmlFor={`${uid}-email`}>
                  {t.circle.email}
                </label>
                <input
                  id={`${uid}-email`}
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  inputMode="email"
                  placeholder={t.circle.placeholder}
                  aria-invalid={state.status === "error" && state.reason === "invalid"}
                  aria-describedby={msgId}
                  className="circle-field min-h-12 min-w-0 bg-transparent px-0.5 text-base text-marfil outline-none md:flex-1"
                />
                <button type="submit" disabled={pending} className="btn-arena w-full shrink-0 disabled:opacity-60 md:w-auto">
                  {pending ? t.circle.joining : t.circle.cardCta}
                </button>
              </form>
              <p id={msgId} aria-live="polite" className="min-h-4 pt-1 text-[0.875rem] text-marfil">
                {state.status === "error" ? errors[state.reason] : ""}
              </p>
              <div>
                <button
                  type="button"
                  onClick={dismiss}
                  className="label -mb-3 min-h-11 pr-3 text-[0.75rem] text-marfil/65 underline decoration-marfil/25 underline-offset-[6px] transition-colors hover:text-arena hover:decoration-arena focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-arena"
                >
                  {t.circle.later}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
