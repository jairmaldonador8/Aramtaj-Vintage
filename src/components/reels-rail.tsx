"use client";

import { useEffect, useRef } from "react";

export type Reel = { id: string; video: string; poster: string; label: string };

/**
 * Hand-picked reels from Aram's own footage (public/reels/), shown until the live
 * Instagram feed is connected. Vertical 9:16 clips, muted, looping only while on
 * screen; each one opens her Reels on Instagram (the app on phones).
 * Phones: a swipeable row; tablet: 3 per row; desktop: one row of six.
 */
export function ReelsRail({ reels, href, openLabel }: { reels: Reel[]; href: string; openLabel: string }) {
  return (
    <ul className="container-site mt-14 flex snap-x snap-mandatory scroll-px-4 gap-1.5 overflow-x-auto [scrollbar-width:none] md:grid md:grid-cols-3 md:gap-2 md:overflow-visible lg:grid-cols-6">
      {reels.map((r, i) => (
        <li key={r.id} data-reveal="image" style={{ ["--i" as string]: i }} className="w-[58vw] shrink-0 snap-start md:w-auto">
          <ReelTile reel={r} href={href} openLabel={openLabel} />
        </li>
      ))}
    </ul>
  );
}

function ReelTile({ reel, href, openLabel }: { reel: Reel; href: string; openLabel: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) v.src = reel.video;
          v.play().catch(() => {});
        } else v.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(v);
    // Resume if the browser pauses it (power saving), like the hero film.
    const resume = () => document.visibilityState === "visible" && v.paused && v.src && v.play().catch(() => {});
    document.addEventListener("visibilitychange", resume);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", resume);
    };
  }, [reel.video]);

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`${openLabel}: ${reel.label}`}
      className="group gram-tile relative block aspect-[9/16] overflow-hidden bg-cream"
    >
      <video
        ref={ref}
        poster={reel.poster}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden
        className="absolute inset-0 size-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-lux)] group-hover:scale-[1.03]"
      />
      <span aria-hidden className="absolute right-2.5 top-2.5 text-paper drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.4">
          <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
          <path d="M3.5 8.5h17M9 3.5l2.5 5M14.5 3.5l2.5 5" />
          <path d="M10.5 12v5l4-2.5z" fill="currentColor" stroke="none" />
        </svg>
      </span>
      <span aria-hidden className="gram-veil">
        <span className="text-[0.6875rem] font-medium tracking-[0.12em] uppercase">{openLabel}</span>
      </span>
    </a>
  );
}
