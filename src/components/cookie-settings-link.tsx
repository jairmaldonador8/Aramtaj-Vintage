"use client";

import { OPEN_CONSENT } from "@/lib/consent";

/** Footer link that reopens the cookie panel. */
export function CookieSettingsLink({ label, className }: { label: string; className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT))} className={className}>
      {label}
    </button>
  );
}
