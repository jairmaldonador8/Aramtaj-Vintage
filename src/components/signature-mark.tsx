"use client";

import { useEffect, useRef } from "react";
import { ISOTIPO_PATHS, ISOTIPO_VIEWBOX } from "@/components/brand-paths";

const [VX, VY, VW, VH] = ISOTIPO_VIEWBOX.split(" ").map(Number);

/**
 * The AT isotipo "signing" itself, in pure CSS (`.sig-*` in globals.css):
 * a hairline traces the monogram like a pen, the gold fills in as the line
 * dissolves, then a band of light crosses the metal. Loops.
 *
 * Restored 28 nov 2026 (Jair) for the Winter curtain. `uid` must be unique per
 * instance on the page (gradient / clip ids).
 */
export function SignatureMark({ uid, className = "" }: { uid: string; className?: string }) {
  return (
    <svg
      viewBox={ISOTIPO_VIEWBOX}
      className={`sig overflow-visible ${className}`}
      aria-hidden
      shapeRendering="geometricPrecision"
    >
      <defs>
        <linearGradient id={`sig-sheen-${uid}`} x1="0" y1="0" x2="1" y2="0.22">
          <stop offset="0.36" stopColor="#fff7e6" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff7e6" stopOpacity="0.85" />
          <stop offset="0.64" stopColor="#fff7e6" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`sig-clip-${uid}`}>
          {ISOTIPO_PATHS.map((d, i) => (
            <path key={i} d={d} clipRule="evenodd" />
          ))}
        </clipPath>
      </defs>
      {ISOTIPO_PATHS.map((d, i) => (
        <path key={`s${i}`} d={d} className="sig-stroke" pathLength={1} vectorEffect="non-scaling-stroke" />
      ))}
      {ISOTIPO_PATHS.map((d, i) => (
        <path key={`f${i}`} d={d} className="sig-fill" fillRule="evenodd" />
      ))}
      <g clipPath={`url(#sig-clip-${uid})`}>
        <rect className="sig-sheen" x={VX} y={VY} width={VW} height={VH} fill={`url(#sig-sheen-${uid})`} />
      </g>
    </svg>
  );
}

/**
 * The signing isotipo that only plays while it is on screen (Winter curtain):
 * it starts signing the moment the curtain rises into view and rests off-screen.
 */
export function SigningMark({ uid, className = "" }: { uid: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) el.setAttribute("data-playing", "");
        else el.removeAttribute("data-playing");
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <span ref={ref} className={`sig-live block ${className}`}>
      <SignatureMark uid={uid} className="block h-auto w-full" />
    </span>
  );
}

/**
 * Loading state: a single hairline that draws and undraws, like a pen
 * hesitating on paper.
 */
export function SignatureLoader({ className = "", label = "Loading" }: { className?: string; label?: string }) {
  return (
    <span role="status" className={`inline-flex flex-col items-center gap-4 ${className}`}>
      <span aria-hidden className="loader-line" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
