import type { Metadata } from "next";
import { AccountView } from "@/components/account/account-view";
import { getI18n } from "@/lib/locale-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  // Private area: never indexed.
  return { title: t.account.title, robots: { index: false, follow: false } };
}

/** Client account (28 nov 2026): sign in / register with an email code, then the profile. */
export default function AccountPage() {
  return <AccountView />;
}
