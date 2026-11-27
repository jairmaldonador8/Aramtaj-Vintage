"use client";

import { useSyncExternalStore } from "react";

/**
 * Cookie consent (27 nov 2026). Two optional groups:
 *   analytics → GA4 · marketing → Meta Pixel.
 * Nothing optional loads until the visitor chooses. The choice lives in
 * localStorage (per browser); "Cookie settings" in the footer reopens the panel.
 */
export interface Consent {
  analytics: boolean;
  marketing: boolean;
}

const KEY = "at-consent-v1";
const CHANGE = "consent:change";
export const OPEN_CONSENT = "consent:open";

function read(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function saveConsent(c: Consent) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...c, at: new Date().toISOString() }));
  } catch {}
  window.dispatchEvent(new Event(CHANGE));
}

function parse(raw: string | null): Consent | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw);
    return { analytics: v.analytics === true, marketing: v.marketing === true };
  } catch {
    return null;
  }
}

function subscribe(cb: () => void) {
  window.addEventListener(CHANGE, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CHANGE, cb);
    window.removeEventListener("storage", cb);
  };
}

/**
 * The stored raw value, so the snapshot is a stable string.
 * Server render: "pending" is reported as `undefined` (not known yet).
 */
export function useConsent(): { consent: Consent | null; known: boolean } {
  const raw = useSyncExternalStore(subscribe, read, () => undefined as unknown as string | null);
  if (raw === undefined) return { consent: null, known: false };
  return { consent: parse(raw), known: true };
}
