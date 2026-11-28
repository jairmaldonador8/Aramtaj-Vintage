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
    // Always on, by Jair's request (28 nov 2026): the film loops endlessly, as on
    // a fashion-house home, even with reduced motion. The file itself is cut so
    // its last frame flows into its first (media/hero-film/build.sh).
    const show = () => v.setAttribute("data-ready", "");
    // The film has no controls, so any pause is the browser's (background tab,
    // power saving, off screen, a modal opening): always resume it.
    const resume = () => {
      if (v.paused && document.visibilityState === "visible") v.play().catch(() => {});
    };
    // Safety net if a browser ignores `loop`: restart from the first frame.
    const restart = () => {
      v.currentTime = 0;
      resume();
    };
    // iOS Low Power Mode blocks autoplay until the first touch or scroll.
    const gesture = () => resume();
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && resume());
    io.observe(v);
    v.addEventListener("playing", show);
    v.addEventListener("pause", resume);
    v.addEventListener("ended", restart);
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("pageshow", resume);
    window.addEventListener("hero:play", resume);
    window.addEventListener("touchstart", gesture, { passive: true });
    window.addEventListener("scroll", gesture, { passive: true });
    v.play().catch(() => {});
    // Autoplay may have started before hydration (the "playing" event already fired).
    if (!v.paused && v.readyState >= 3) show();
    return () => {
      io.disconnect();
      v.removeEventListener("playing", show);
      v.removeEventListener("pause", resume);
      v.removeEventListener("ended", restart);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("pageshow", resume);
      window.removeEventListener("hero:play", resume);
      window.removeEventListener("touchstart", gesture);
      window.removeEventListener("scroll", gesture);
    };
  }, []);

  return (
    <video
      ref={ref}
      className="hero-video absolute inset-0 size-full object-cover"
      muted
      loop
      playsInline
      autoPlay
      preload="auto"
      aria-hidden
      tabIndex={-1}
    >
      <source src={wide} type="video/mp4" media="(min-aspect-ratio: 11/10)" />
      <source src={tall} type="video/mp4" />
    </video>
  );
}
