"use client";

import { useEffect, useRef } from "react";
import { useSession } from "@/lib/account";
import type { NavData } from "@/lib/nav-data";
import { supabase } from "@/lib/supabase/client";

/**
 * Keeps the wishlist (the heart, stored by bag.tsx in localStorage "at_wishlist")
 * in step with the signed-in client's account, so her saved pieces follow her
 * to every device. bag.tsx is not touched: we read/write the same key and
 * listen to the same "saved:change" event.
 *
 * On sign-in: pieces saved in the account come back into this browser, and
 * pieces saved here before signing in go up to the account. After that, every
 * add/remove here is mirrored.
 */
const KEY = "at_wishlist";
const CHANGE = "saved:change";

type Item = { handle: string; title: string; sku?: string; price?: unknown; image?: unknown };

function readLocal(): Item[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((i) => i && typeof i.handle === "string") : [];
  } catch {
    return [];
  }
}

export function AccountSync({ pieces }: { pieces: NavData["pieces"] }) {
  const session = useSession();
  const known = useRef<Set<string> | null>(null);
  const uid = session?.user.id;

  useEffect(() => {
    const sb = supabase();
    if (!sb || !uid) {
      known.current = null;
      return;
    }
    let alive = true;
    const byHandle = new Map(pieces.map((p) => [p.handle, p]));

    // 1 · Merge once on sign-in.
    (async () => {
      const { data } = await sb.from("wishlist_items").select("handle");
      if (!alive || !data) return;
      const remote = new Set(data.map((r) => r.handle as string));
      const local = readLocal();
      const localSet = new Set(local.map((i) => i.handle));
      const toUpload = local.filter((i) => !remote.has(i.handle)).map((i) => ({ user_id: uid, handle: i.handle }));
      if (toUpload.length) await sb.from("wishlist_items").upsert(toUpload, { ignoreDuplicates: true });
      const toAdd: Item[] = [];
      remote.forEach((h) => {
        const p = byHandle.get(h);
        if (!localSet.has(h) && p) toAdd.push({ handle: p.handle, title: p.title, sku: p.sku, price: p.price, image: p.image });
      });
      if (toAdd.length) {
        try {
          localStorage.setItem(KEY, JSON.stringify([...local, ...toAdd]));
        } catch {}
        window.dispatchEvent(new Event(CHANGE));
      }
      known.current = new Set(readLocal().map((i) => i.handle));
    })();

    // 2 · Mirror every change made in this browser.
    const onChange = async () => {
      const before = known.current;
      if (!before) return;
      const now = new Set(readLocal().map((i) => i.handle));
      known.current = now;
      const added = [...now].filter((h) => !before.has(h));
      const removed = [...before].filter((h) => !now.has(h));
      if (added.length) await sb.from("wishlist_items").upsert(added.map((handle) => ({ user_id: uid, handle })), { ignoreDuplicates: true });
      if (removed.length) await sb.from("wishlist_items").delete().in("handle", removed);
    };
    window.addEventListener(CHANGE, onChange);
    return () => {
      alive = false;
      window.removeEventListener(CHANGE, onChange);
    };
  }, [uid, pieces]);

  return null;
}
