"use client";

import Link from "next/link";
import { useI18n } from "@/components/providers";
import { useSession } from "@/lib/account";
import { accountsEnabled } from "@/lib/supabase/client";
import { localePath } from "@/lib/i18n";

/** Header: the account silhouette (filled dot when signed in) → /account. */
export function AccountButton({ className = "" }: { className?: string }) {
  const { lang, t } = useI18n();
  const session = useSession();
  if (!accountsEnabled) return null;
  return (
    <Link
      href={localePath(lang, "/account")}
      aria-label={t.account.title}
      className={`icon-btn relative ${className}`}
      data-signed-in={session ? "" : undefined}
    >
      <svg viewBox="0 0 24 24" className="size-[1.2rem]" fill="none" stroke="currentColor" strokeWidth="1.15" aria-hidden>
        <circle cx="12" cy="8.2" r="3.6" />
        <path d="M4.8 20c.9-3.6 3.7-5.6 7.2-5.6s6.3 2 7.2 5.6" strokeLinecap="round" />
      </svg>
      {session && <span aria-hidden className="absolute top-2.5 right-1.5 size-[5px] rounded-full bg-current" />}
    </Link>
  );
}
