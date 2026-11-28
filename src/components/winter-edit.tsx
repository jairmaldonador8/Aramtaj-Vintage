"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useRef } from "react";
import { HeartToggle } from "@/components/bag";
import { skipTransition } from "@/components/page-transition";
import { useI18n } from "@/components/providers";
import { localePath } from "@/lib/i18n";
import type { LitePiece } from "@/lib/nav-data";

/*
 * Christmas in vintage (28 nov 2026, Jair: "que siempre estén animándose lento,
 * que nunca se estén quietos, no quiero ir a scrollearlos").
 * The title rises word by word, Aram's festive edit photo stands still beside it,
 * and below, her pieces drift slowly from
 * right to left on an endless loop, like a window display: it never stops (under
 * the mouse it slows to a walk so a piece can be chosen). It moves with a GPU
 * transform; a finger can swipe it either way and, once let go, it glides and
 * drifts on again. Under each piece only one quiet line (its category). Each card leans in, swaps to its second view and
 * shows a "Discover" bar under the pointer.
 */

const SPEED = 28; // px per second, the same on any screen

/** One-letter words ("A little…", "…dorados y…") never end a line: tie them to the next word. */
const keepShortWords = (text: string) => text.replace(/(^|\s)(\p{L})\s+/gu, "$1$2\u00a0");
const SLOW = 8; // under the pointer

export function WinterEdit({
  pieces,
  lead,
  ctaHref,
}: {
  pieces: LitePiece[];
  lead: { src: string; alt: string };
  ctaHref: string;
}) {
  const { lang, t } = useI18n();
  const h = t.home;
  const rail = useRef<HTMLUListElement>(null);
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = rail.current;
    const sec = section.current;
    if (!el || !sec) return;

    // The cards unveil once, when the rail first comes into view.
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          sec.setAttribute("data-inview", "");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    // Reveal as soon as the section itself comes in (the title and the festive
    // photo sit above the rail now, so waiting for the rail left a blank screen).
    io.observe(sec);
    const view = el.parentElement ?? el;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => io.disconnect();

    // Endless drift on the GPU. Each card moves on its own (a small layer per
    // card) and wraps from the left edge back to the right: iPhone Safari stops
    // painting one giant moving strip past a few thousand pixels, which left the
    // last pieces (the brooches) blank. A finger can take hold and swipe either
    // way, with a little glide on release; then the drift picks up again.
    let items: HTMLElement[] = [];
    let rel: number[] = [];
    let widths: number[] = [];
    let total = 1;
    const measure = () => {
      items = Array.from(el.children) as HTMLElement[];
      items.forEach((it) => (it.style.transform = ""));
      if (items.length < 2) return;
      const first = items[0].offsetLeft;
      const gap = items[1].offsetLeft - (items[0].offsetLeft + items[0].offsetWidth);
      rel = items.map((it) => it.offsetLeft - first);
      widths = items.map((it) => it.offsetWidth);
      const lastIt = items[items.length - 1];
      total = lastIt.offsetLeft - first + lastIt.offsetWidth + gap || 1;
      paint();
    };

    let x = 0; // current offset (px, positive = moved left)
    let speed = SPEED;
    let target = SPEED;
    let glide = 0; // px/s left over from a swipe
    let dragging = false;
    let visible = false;
    let last = performance.now();
    let frame = 0;
    function paint() {
      for (let i = 0; i < items.length; i++) {
        const w = widths[i];
        const p = ((((rel[i] - x + w) % total) + total) % total) - w; // in [-w, total - w)
        items[i].style.transform = `translate3d(${p - rel[i]}px,0,0)`;
      }
    }
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible || dragging) return;
      speed += (target - speed) * Math.min(1, dt * 3);
      glide *= Math.pow(0.04, dt); // swipe momentum fades in about a second
      if (Math.abs(glide) < 4) glide = 0;
      x += (speed + glide) * dt;
      paint();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(view);
    frame = requestAnimationFrame(tick);
    const seen = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    seen.observe(view);

    // Mouse: slow to a walk underneath (never stop).
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") target = SLOW;
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") target = SPEED;
    };
    // Finger: drag horizontally (vertical moves still scroll the page: touch-action pan-y).
    let startX = 0;
    let startOffset = 0;
    let lastX = 0;
    let lastT = 0;
    let vel = 0;
    let moved = false;
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      dragging = true;
      moved = false;
      startX = lastX = e.clientX;
      lastT = performance.now();
      startOffset = x;
      vel = 0;
      glide = 0;
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) moved = true;
      x = startOffset - dx;
      vel = (-(e.clientX - lastX) / Math.max(1, now - lastT)) * 1000;
      lastX = e.clientX;
      lastT = now;
      paint();
    };
    const up = () => {
      if (!dragging) return;
      dragging = false;
      glide = Math.max(-2400, Math.min(2400, vel));
      speed = SPEED;
      last = performance.now();
    };
    // A real swipe must not open the card under the finger.
    const click = (e: MouseEvent) => {
      if (moved) {
        skipTransition(e);
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      seen.disconnect();
      ro.disconnect();
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
    };
  }, []);

  const titleWords = h.winterTitle.join(" ").split(" ");

  const cards = (copy: 0 | 1) => {
    const hidden = copy === 1;
    const tab = hidden ? -1 : undefined;
    return (
      <Fragment key={copy}>
        {pieces.map((p, i) => (
          <li
            key={`${copy}-${p.handle}`}
            data-card
            data-copy={i === 0 ? copy : undefined}
            aria-hidden={hidden || undefined}
            className="we-card"
            style={{ ["--i" as string]: i }}
          >
            <Link href={localePath(lang, `/pieces/${p.handle}`)} tabIndex={tab} className="group block">
              <div className="zoom-frame we-media relative aspect-[3/4] overflow-hidden">
                {p.image && <Image src={p.image.url} alt={hidden ? "" : p.image.alt} fill sizes="(min-width: 1024px) 22vw, 62vw" className="object-cover" />}
                {p.image2 && (
                  <Image
                    src={p.image2.url}
                    alt=""
                    aria-hidden
                    fill
                    sizes="(min-width: 1024px) 22vw, 62vw"
                    className="we-swap hidden object-cover [@media(hover:hover)]:block"
                  />
                )}
                {!hidden && <HeartToggle piece={p} className="card-heart" />}
                <span aria-hidden className="we-discover">
                  {h.discoverPiece}
                </span>
              </div>
              <p className="we-caption">
                <span className="card-title">{t.categories[p.category]}</span>
              </p>
            </Link>
          </li>
        ))}
      </Fragment>
    );
  };

  return (
    <section
      ref={section}
      id="winter"
      aria-labelledby="winter-title"
      data-header-solid
      className="winter-edit scroll-mt-[var(--header-h)] overflow-hidden section-y"
    >
      <div className="container-site">
        {/* Text left, Aram's festive edit fixed on the right; only the pieces drift below (Jair, 28 nov 2026) */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-6">
          <div className="lg:col-span-5">
            <p className="eyebrow we-fade !text-[color:var(--we-muted)]">{h.winterEyebrow}</p>
            <h2 id="winter-title" className="we-title display-xl mt-5" aria-label={titleWords.join(" ")}>
              {titleWords.map((w, i) => (
                <span key={i} aria-hidden>
                  <span className="we-word">
                    <span style={{ ["--i" as string]: i }}>{w}</span>
                  </span>{" "}
                </span>
              ))}
            </h2>
            <div className="we-fade mt-8 max-w-md" style={{ ["--i" as string]: 2 }}>
              <p className="lede text-[color:var(--we-text)]">{keepShortWords(h.winterBody)}</p>
              <Link href={ctaHref} className="link-line mt-7">
                {h.winterCta}
              </Link>
            </div>
          </div>
          <Link href={ctaHref} className="we-fade group block lg:col-span-7" style={{ ["--i" as string]: 3 }}>
            <div className="zoom-frame relative aspect-[4/3] overflow-hidden lg:aspect-[16/11]">
              <Image src={lead.src} alt={lead.alt} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/55 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-paper md:p-8">
                <p className="eyebrow !text-paper/80">{h.winterEyebrow}</p>
                <p className="display-md mt-3">{h.winterLead}</p>
                <span className="caption-link mt-4 inline-block">{h.winterCta}</span>
              </div>
            </div>
          </Link>
        </div>

      </div>

      {/* The window display: always drifting, edge to edge */}
      <div className="we-window mt-3 md:mt-6">
        <ul ref={rail} aria-label={h.winterLead} className="we-rail we-rail--drift">
          {cards(0)}
          {cards(1)}
        </ul>
      </div>
    </section>
  );
}
