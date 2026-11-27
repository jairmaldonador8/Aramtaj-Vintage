"use client";

import { useEffect, useRef } from "react";

/**
 * Hero film: muted, looping, inline. The photograph stays underneath as the
 * fallback (fast first paint, no-JS, reduced motion). The film fades in only
 * once it can play, so nothing ever flashes black.
 *
 * Art-directed like the photo: a landscape cut for wide screens and the full
 * vertical frame for phones (`media` on <source> is picked once, at load).
 */
export function HeroVideo({ wide, tall }: { wide: string; tall: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.pause();
      return;
    }
    const show = () => v.setAttribute("data-ready", "");
    v.addEventListener("playing", show);
    v.play().catch(() => {});
    return () => v.removeEventListener("playing", show);
  }, []);

  return (
    <video
      ref={ref}
      className="hero-video absolute inset-0 size-full object-cover"
      muted
      loop
      playsInline
      autoPlay
      preload="metadata"
      aria-hidden
      tabIndex={-1}
    >
      <source src={wide} type="video/mp4" media="(min-aspect-ratio: 11/10)" />
      <source src={tall} type="video/mp4" />
    </video>
  );
}
