"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Browser-only Supabase client for client accounts (28 nov 2026).
 * The site stays statically generated: the account lives entirely in the
 * browser (session in localStorage), and Row Level Security in the database
 * makes sure each client only ever reads and writes her own rows.
 * The publishable key is public by design; never put a secret key here.
 */
let client: SupabaseClient | null = null;

export const accountsEnabled = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

export function supabase(): SupabaseClient | null {
  if (!accountsEnabled || typeof window === "undefined") return null;
  if (!client) {
    client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
      auth: {
        flowType: "pkce",
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: "at-account",
      },
    });
  }
  return client;
}
