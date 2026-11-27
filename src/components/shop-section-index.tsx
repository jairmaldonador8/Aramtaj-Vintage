"use client";

import { useEffect, useState } from "react";

export type SectionIndexItem = { id: string; label: string; count: number };

/** Sticky in-page index (desktop): anchors to category sections, highlights the one in view. */
export function ShopSectionIndex({ items, label }: { items: SectionIndexItem[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label={label} className="ss-index">
      <ol>
        {items.map((it) => (
          <li key={it.id}>
            <a href={`#${it.id}`} aria-current={active === it.id ? "true" : undefined} data-active={active === it.id}>
              <span className="ss-index-name">{it.label}</span>
              <span className="ss-index-count">{it.count}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
