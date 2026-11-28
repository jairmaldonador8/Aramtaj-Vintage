"use client";

import Image from "next/image";
import { useRef } from "react";
import type { GramPost } from "@/lib/instagram";

type Labels = { open: string; reel: string; video: string; carousel: string };

/**
 * Aram's real Instagram posts and reels. Each tile opens the post itself on
 * Instagram (the app on phones). Reels and videos play a muted preview on hover
 * (desktop with a mouse only; never with prefers-reduced-motion).
 */
export function InstagramFeed({ posts, labels }: { posts: GramPost[]; labels: Labels }) {
  return (
    <ul className="container-site mt-14 grid grid-cols-3 gap-1.5 md:grid-cols-6 md:gap-2">
      {posts.map((p, i) => (
        // No per-tile reveal: the clip/zoom entrance read as flashes on phones (Jair, 28 nov 2026).
        <li key={p.id} className={i >= 9 ? "max-md:hidden" : undefined}>
          <GramTile post={p} labels={labels} priority={i < 9} />
        </li>
      ))}
    </ul>
  );
}

function GramTile({ post, labels, priority }: { post: GramPost; labels: Labels; priority: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const moving = post.kind === "reel" || post.kind === "video";
  const canPreview = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const play = () => {
    const v = videoRef.current;
    if (!v || !canPreview()) return;
    if (!v.src && post.video) v.src = post.video;
    v.play().catch(() => {});
  };
  const stop = () => {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    v.currentTime = 0;
  };

  const caption = post.caption.split("\n")[0].slice(0, 90);
  const kindLabel = post.kind === "reel" ? labels.reel : post.kind === "video" ? labels.video : post.kind === "carousel" ? labels.carousel : "";

  return (
    <a
      href={post.permalink}
      target="_blank"
      rel="noreferrer"
      aria-label={`${labels.open}${kindLabel ? ` · ${kindLabel}` : ""}${caption ? `: ${caption}` : ""}`}
      onMouseEnter={moving ? play : undefined}
      onMouseLeave={moving ? stop : undefined}
      onFocus={moving ? play : undefined}
      onBlur={moving ? stop : undefined}
      className="group gram-tile relative block aspect-[4/5] overflow-hidden bg-cream"
    >
      <span className="zoom-frame absolute inset-0 block">
        <Image
          src={post.image}
          alt=""
          fill
          sizes="(min-width: 768px) 16vw, 33vw"
          className="object-cover"
          loading={priority ? "eager" : "lazy"}
        />
      </span>
      {moving && post.video && (
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden
          className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
      )}

      {/* Corner mark: reel / video / carousel, always visible (also on phones) */}
      {kindLabel && (
        <span aria-hidden className="absolute right-2 top-2 text-paper drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
          {moving ? <ReelIcon /> : <CarouselIcon />}
        </span>
      )}

      <span aria-hidden className="gram-veil flex-col gap-3 px-3 text-center">
        <InstagramIcon />
        {caption && <span className="line-clamp-3 text-[0.75rem] leading-snug">{caption}</span>}
        {post.likes > 0 && (
          <span className="text-[0.6875rem] tracking-[0.08em] uppercase">♥ {post.likes.toLocaleString()}</span>
        )}
      </span>
    </a>
  );
}

export function InstagramIcon({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.2">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.8" fill="currentColor" />
    </svg>
  );
}

function ReelIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.4">
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
      <path d="M3.5 8.5h17M9 3.5l2.5 5M14.5 3.5l2.5 5" />
      <path d="M10.5 12v5l4-2.5z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function CarouselIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.4">
      <rect x="7.5" y="7.5" width="13" height="13" rx="2" />
      <path d="M16.5 4.5H5.5a1 1 0 0 0-1 1v11" />
    </svg>
  );
}
