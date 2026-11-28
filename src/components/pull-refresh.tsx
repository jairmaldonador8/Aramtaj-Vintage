"use client";

import { useEffect, useRef, useState } from "react";
import { SignatureMark } from "@/components/signature-mark";

/*
 * Pull to refresh with Aram's isotipo (28 nov 2026, Jair: "que se baje la
 * pantalla como antes, pero con el de carga de Aram"). On phones, pulling from
 * the very top moves the whole page down with the finger, like the browser's
 * own gesture; in the space that opens above it the AT draws itself (stroke
 * follows the distance), fills in gold past the threshold, and on release
 * signs in full while the page reloads. Let go early and the page springs back.
 *
 * The browser's own gesture/spinner is off on touch screens
 * (`overscroll-behavior-y: none`, .ptr section of globals.css). Off while a
 * menu, sheet or dialog is open, and with prefers-reduced-motion.
 */

const THRESHOLD = 72; // px of (damped) pull that triggers a reload
const MAX = 130;
const HOLD = 64; // where the page rests while it reloads

export function PullRefresh() {
  const [pull, setPull] = useState(0);
  const [state, setState] = useState<"idle" | "pulling" | "refreshing">("idle");
  const start = useRef<number | null>(null);
  const pullRef = useRef(0);

  useEffect(() => {
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!touch || reduced) return;
    const root = document.documentElement;
    const body = document.body;
    root.setAttribute("data-ptr", "");

    // The page itself follows the finger.
    const movePage = (y: number, animate: boolean) => {
      body.style.transition = animate ? "transform 0.45s cubic-bezier(0.33, 0.02, 0.15, 1)" : "none";
      body.style.transform = y > 0 ? `translate3d(0, ${y}px, 0)` : "";
      if (y === 0 && animate) {
        window.setTimeout(() => {
          if (!pullRef.current) {
            body.style.transition = "";
            body.style.transform = "";
          }
        }, 460);
      }
    };

    const blocked = () =>
      root.hasAttribute("data-menu-open") || root.hasAttribute("data-mega-open") || !!document.querySelector("dialog[open]");

    const onStart = (e: TouchEvent) => {
      if (window.scrollY > 0 || blocked() || e.touches.length !== 1) {
        start.current = null;
        return;
      }
      start.current = e.touches[0].clientY;
    };
    const onMove = (e: TouchEvent) => {
      if (start.current === null) return;
      const dy = e.touches[0].clientY - start.current;
      if (dy <= 0 || window.scrollY > 0) {
        if (pullRef.current) {
          pullRef.current = 0;
          setPull(0);
          setState("idle");
          movePage(0, false);
        }
        return;
      }
      // Resistance: the further you pull, the heavier it gets.
      const damped = Math.min(MAX, dy * 0.5);
      pullRef.current = damped;
      setPull(damped);
      setState("pulling");
      movePage(damped, false);
    };
    const onEnd = () => {
      if (start.current === null) return;
      start.current = null;
      if (pullRef.current >= THRESHOLD) {
        pullRef.current = HOLD;
        setState("refreshing");
        setPull(HOLD);
        movePage(HOLD, true);
        window.setTimeout(() => window.location.reload(), 950);
      } else {
        pullRef.current = 0;
        setPull(0);
        setState("idle");
        movePage(0, true);
      }
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onEnd);
    window.addEventListener("touchcancel", onEnd);
    return () => {
      root.removeAttribute("data-ptr");
      body.style.transform = "";
      body.style.transition = "";
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, []);

  const p = Math.min(1, pull / THRESHOLD);
  // Lives inside <body>, so it travels with the page: it sits in the gap that opens above it.
  return (
    <div
      aria-hidden
      className="ptr"
      data-state={state}
      data-ready={p >= 1 || state === "refreshing" ? "" : undefined}
      style={{ ["--ptr-y" as string]: `${pull}px`, ["--ptr-p" as string]: p }}
    >
      <span className={`ptr-mark ${state === "refreshing" ? "sig-live" : ""}`} data-playing={state === "refreshing" ? "" : undefined}>
        <SignatureMark uid="ptr" className="block h-auto w-full" />
      </span>
    </div>
  );
}
