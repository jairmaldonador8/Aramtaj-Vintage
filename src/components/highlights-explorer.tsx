"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { HeartToggle } from "@/components/bag";
import { skipTransition } from "@/components/page-transition";
import { Price } from "@/components/price";
import { useI18n } from "@/components/providers";
import { localePath } from "@/lib/i18n";
import type { LitePiece } from "@/lib/nav-data";

/*
 * The highlights (28 nov 2026, Jair, Van Cleef & Arpels home reference):
 * a split block. Left, on white, a small carousel shows one piece at a time
 * (the next one waits, smaller, at the side): name, materials, price, dots.
 * Right, one of Aram's own session photographs, full height.
 * Swipe, drag the track, click the waiting piece, the dots or the arrow keys.
 */

export function HighlightsExplorer({
  pieces,
  photo,
}: {
  pieces: LitePiece[];
  photo: { src: string; alt: string };
}) {
  const { lang, t } = useI18n();
  const h = t.home;
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  // Every frame of the scroll, each piece takes its size and light from its
  // distance to the centre (no stepped transitions), so a swipe feels fluid.
  // The piece nearest the centre is the active one.
  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    Array.from(el.children).forEach((c, i) => {
      const s = c as HTMLElement;
      const center = s.offsetLeft + s.offsetWidth / 2;
      const d = Math.abs(center - mid);
      const k = Math.min(1, d / (s.offsetWidth || 1));
      const eased = k * k * (3 - 2 * k); // smoothstep
      // Size only: fading the neighbours made a glow flicker on phones.
      s.style.transform = `scale(${1 - 0.4 * eased})`;
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    setActive((a) => (a === best ? a : best));
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    frame = requestAnimationFrame(measure);
    return () => {
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
    };
  }, [measure]);

  const go = (i: number) => {
    const el = track.current;
    const s = el?.children[Math.max(0, Math.min(pieces.length - 1, i))] as HTMLElement | undefined;
    if (!el || !s) return;
    el.scrollTo({ left: s.offsetLeft + s.offsetWidth / 2 - el.clientWidth / 2, behavior: "smooth" });
  };

  const piece = pieces[active];
  if (!piece) return null;

  return (
    <section id="highlights" aria-labelledby="hl-title" className="hl-split scroll-mt-[var(--header-h)] grid lg:grid-cols-2">
      {/* Right on desktop, first on phones: her photograph, framed on the necklace */}
      <div className="zoom-out relative aspect-[4/5] min-w-0 overflow-hidden lg:order-2 lg:aspect-auto lg:min-h-[min(100svh,58rem)]">
        <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-[50%_80%]" />
        {/* Phones: a maison caption on the photograph, leading into the pieces */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent lg:hidden" />
        <a href="#hl-pieces" className="absolute inset-x-0 bottom-0 pb-9 text-center text-paper lg:hidden">
          <span className="caption-lg block">{h.hlTitle.join(" ")}</span>
          <span className="caption-link mt-4 inline-block">{t.nav.discover}</span>
        </a>
      </div>

      {/* Left: the small carousel, all on the page's own white */}
      <div id="hl-pieces" className="flex min-w-0 scroll-mt-[var(--header-h)] flex-col items-center justify-center py-14 lg:order-1 lg:py-20">
        <p id="hl-title" data-reveal className="label text-center text-[0.625rem] text-muted">
          {h.hlTitle.join(" ")}
        </p>

        {/* Stage: the arrows sit either side of the piece; its words appear under the pointer */}
        <div className="hl-stage relative mt-8 w-full">
          <ul
            ref={track}
            tabIndex={0}
            aria-label={h.hlTitle.join(" ")}
            aria-roledescription="carousel"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                go(active + 1);
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                go(active - 1);
              }
            }}
            className="hl-track"
          >
            {pieces.map((p, i) => (
              <li
                key={p.handle}
                aria-roledescription="slide"
                aria-label={`${i + 1} / ${pieces.length}`}
                aria-hidden={i !== active}
                data-active={i === active ? "" : undefined}
                className="hl-slide"
              >
                {/* Same element for every slide (only its behaviour changes), so the
                    photo is never torn down and reloaded when the centre moves:
                    no blank flash while swiping. A side piece glides to the centre. */}
                <Link
                  href={localePath(lang, `/pieces/${p.handle}`)}
                  tabIndex={-1}
                  onClick={(e) => {
                    if (i !== active) {
                      skipTransition(e);
                      e.preventDefault();
                      go(i);
                    }
                  }}
                  className="group block"
                >
                  <SlideImage p={p} />
                </Link>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => go(active - 1)}
            disabled={active === 0}
            aria-label={h.winterPrev}
            className="hl-arrow hl-arrow--prev"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden>
              <path d="M15 4l-8 8 8 8" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => go(active + 1)}
            disabled={active === pieces.length - 1}
            aria-label={h.winterNext}
            className="hl-arrow hl-arrow--next"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden>
              <path d="M9 4l8 8-8 8" />
            </svg>
          </button>

          {/* The words follow the active piece; on desktop they rise in under the pointer */}
          <div className="hl-copy mx-auto mt-7 max-w-sm px-6 text-center">
            <p className="label text-[0.625rem] text-muted">{piece.designer || t.categories[piece.category]}</p>
            <h3 className="mt-3 font-serif text-[1.25rem] leading-snug">
              <Link href={localePath(lang, `/pieces/${piece.handle}`)} className="hover:opacity-70">
                {piece.title}
              </Link>
            </h3>
            {piece.materials && <p className="mt-2.5 text-[0.8125rem] text-muted">{piece.materials}</p>}
            <Price price={piece.price} className="mt-1.5 block text-[0.8125rem] text-ink/80" />
          </div>
        </div>

        <div className="mt-6 flex items-center gap-1" role="group" aria-label={h.hlTitle.join(" ")}>
          {pieces.map((p, i) => (
            <button
              key={p.handle}
              type="button"
              onClick={() => go(i)}
              aria-label={`${i + 1} / ${pieces.length}: ${p.title}`}
              aria-current={i === active ? "true" : undefined}
              className="hl-dot"
            />
          ))}
        </div>

        <Link href={localePath(lang, "/shop")} className="link-line mx-auto mt-8">
          {h.viewAll}
        </Link>
      </div>
    </section>
  );
}

function SlideImage({ p }: { p: LitePiece }) {
  return (
    <div className="zoom-frame relative aspect-square overflow-hidden">
      {p.image && (
        <Image src={p.image.url} alt={p.image.alt} fill loading="eager" sizes="(min-width: 1024px) 22vw, 70vw" className="object-cover" />
      )}
      {p.image2 && (
        <Image
          src={p.image2.url}
          alt=""
          aria-hidden
          fill
          sizes="(min-width: 1024px) 22vw, 60vw"
          className="we-swap hidden object-cover [@media(hover:hover)]:block"
        />
      )}
      <HeartToggle piece={p} className="card-heart hl-heart" />
    </div>
  );
}
