"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { SignatureMark } from "@/components/signature-mark";

/*
 * Entering a section (28 nov 2026, Jair): an ivory curtain covers the whole
 * screen and the AT isotipo signs itself (stroke → fill → sheen, the loader
 * animation), then the curtain lifts onto the new page.
 *
 * - Only for in-site links to another page: not for #anchors, filters/sort
 *   (same path, new query), new tabs, downloads, mail/WhatsApp, or Back.
 * - It covers everything, so the footer never shows while a piece loads, and it
 *   lifts as soon as the new page is there (a short minimum lets the signature
 *   read; a safety timeout never leaves it stuck).
 * - Off with prefers-reduced-motion.
 */

const MIN_MS = 600; // long enough for the signature to close, no more

/** Call from a click handler that cancels a link's navigation (a drag, a carousel step): no curtain. */
export function skipTransition(e: Event | { nativeEvent: Event }) {
  const ev = "nativeEvent" in e ? e.nativeEvent : e;
  (ev as Event & { atNoTransition?: boolean }).atNoTransition = true;
}
const SAFETY_MS = 5000;

type Phase = "idle" | "in" | "out";

export function PageTransition() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const [run, setRun] = useState(0); // remounts the mark so the signature replays
  const startedAt = useRef(0);
  const from = useRef(pathname);
  const timers = useRef<number[]>([]);

  const clear = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);
  const lift = useCallback(
    (delay: number) => {
      clear();
      timers.current.push(
        window.setTimeout(() => {
          setPhase("out");
          timers.current.push(window.setTimeout(() => setPhase("idle"), 380));
        }, delay),
      );
    },
    [clear],
  );

  // Start on a click on an in-site link to another page.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.dataset.noTransition !== undefined) return;
      // A button inside a card link (the heart) acts on its own; it never navigates.
      const btn = (e.target as Element).closest("button");
      if (btn && a.contains(btn)) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return; // anchors, filters, sort
      const fromPath = window.location.pathname;
      // Decide once the click has gone through every handler: Next's <Link>
      // always cancels the native navigation, so only an explicit
      // skipTransition() (a drag, a carousel step) keeps the curtain down.
      window.setTimeout(() => {
        if ((e as MouseEvent & { atNoTransition?: boolean }).atNoTransition) return;
        from.current = fromPath;
        startedAt.current = performance.now();
        clear();
        setRun((n) => n + 1);
        setPhase("in");
        timers.current.push(window.setTimeout(() => lift(0), SAFETY_MS));
      }, 0);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clear();
    };
  }, [clear, lift]);

  // The new page is in: lift the curtain (after the short minimum).
  useEffect(() => {
    if (phase !== "in" || pathname === from.current) return;
    const left = Math.max(0, MIN_MS - (performance.now() - startedAt.current));
    lift(left);
  }, [pathname, phase, lift]);

  if (phase === "idle") return null;
  return (
    <div aria-hidden className="page-curtain" data-phase={phase}>
      <SignatureMark key={run} uid={`pt-${run}`} className="page-curtain__mark sig-once" />
    </div>
  );
}
