"use client";

import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

/** Client account data (Supabase project "Aram Taj Vintage"; schema in supabase/migrations). */

export interface Profile {
  id: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  city: string | null;
  country: string | null;
  lang: "en" | "es";
  circle_code: string;
  notify_drops: boolean;
  notify_wishlist: boolean;
  notify_us_launch: boolean;
  privacy_accepted_at: string | null;
  created_at: string;
}

export type ReservationStatus = "requested" | "reserved" | "purchased" | "cancelled";
export interface Reservation {
  id: string;
  handle: string;
  sku: string | null;
  title: string;
  image_url: string | null;
  price_amount: number | null;
  currency: string;
  intent: "buy" | "photos" | "question";
  status: ReservationStatus;
  created_at: string;
}

export type GiftCardStatus = "requested" | "issued" | "cancelled";
export interface GiftCard {
  id: string;
  amount: number;
  currency: string;
  recipient_name: string | null;
  recipient_email: string | null;
  message: string | null;
  status: GiftCardStatus;
  code: string | null;
  balance: number | null;
  created_at: string;
}

/** undefined = still reading the stored session; null = signed out. */
export function useSession(): Session | null | undefined {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    const sb = supabase();
    if (!sb) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- accounts not configured: signed out
      setSession(null);
      return;
    }
    let alive = true;
    sb.auth.getSession().then(({ data }) => alive && setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, []);
  return session;
}

/**
 * Logs a "Reserve this piece" / "Ask a question" from the site in the client's
 * account (only if she is signed in). Fire-and-forget: WhatsApp never waits on it.
 */
export async function logReservation(r: {
  handle: string;
  sku?: string;
  title: string;
  image?: string;
  price?: { amount: number; currencyCode: string } | null;
  intent: Reservation["intent"];
}) {
  const sb = supabase();
  if (!sb) return;
  const { data } = await sb.auth.getSession();
  const uid = data.session?.user.id;
  if (!uid) return;
  await sb.from("reservations").insert({
    user_id: uid,
    handle: r.handle,
    sku: r.sku ?? null,
    title: r.title,
    image_url: r.image ?? null,
    price_amount: r.price?.amount ?? null,
    currency: r.price?.currencyCode ?? "USD",
    intent: r.intent,
  });
}
