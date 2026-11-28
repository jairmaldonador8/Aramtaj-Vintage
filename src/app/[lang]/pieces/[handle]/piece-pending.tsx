"use client";

import { useLayoutEffect } from "react";

/**
 * Opening a piece always starts at its top, before anything is painted: otherwise
 * the page keeps the scroll of the grid you came from and the footer shows first
 * (Jair, 28 nov 2026: "que me lleve directo al producto").
 */
export function ScrollToTop() {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);
  return null;
}

/** Full-height quiet paper while the piece loads, so the footer never peeks in. */
export function PiecePending() {
  return <div aria-busy="true" className="min-h-[100svh]" />;
}
