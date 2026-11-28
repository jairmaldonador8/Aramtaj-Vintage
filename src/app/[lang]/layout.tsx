import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Inter_Tight } from "next/font/google";
import { Analytics } from "@/components/analytics";
import { CirclePopup } from "@/components/circle-popup";
import { BagProvider } from "@/components/bag";
import { PageTransition } from "@/components/page-transition";
import { PullRefresh } from "@/components/pull-refresh";
import { CookieConsent } from "@/components/cookie-consent";
import { Providers } from "@/components/providers";
import { RevealObserver } from "@/components/reveal-observer";
import { AnnouncementBar } from "@/components/announcement-bar";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { listArchive } from "@/lib/catalog";
import { getDict } from "@/lib/dictionary";
import { getNavData } from "@/lib/nav-data";
import { INTL_LOCALE, LOCALES } from "@/lib/i18n";
import { alternatesFor, getLang } from "@/lib/locale-server";
import { getUsdMxnRate } from "@/lib/rates";
import { site } from "@/lib/site";
import "../globals.css";

/*
 * Typography (Maison rebrand, nov 2026): Bodoni Moda — the face of logo v2 —
 * for display (optical sizes on), Inter Tight for interface and text (27 nov
 * 2026: the free grotesk closest to the fashion houses' proprietary sans).
 * To swap (e.g. a licensed Didone + grotesk): change these two loaders only.
 */
const sans = Inter_Tight({
  variable: "--font-sans-family",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
});

const serif = Bodoni_Moda({
  variable: "--font-serif-family",
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal", "italic"],
  display: "swap",
});

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = getDict(lang);
  return {
    metadataBase: new URL(site.url),
    title: { default: `${site.name} — ${t.meta.tagline}`, template: `%s — ${site.name}` },
    description: t.meta.description,
    alternates: alternatesFor(lang, "/"),
    openGraph: { siteName: site.name, type: "website", locale: INTL_LOCALE[lang].replace("-", "_") },
    // Search Console: HTML-tag verification code (only the content value), if that method is used.
    verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  };
}

export const viewport: Viewport = {
  themeColor: "#FBF9F5",
};

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const lang = await getLang();
  const [rate, archive, navData] = await Promise.all([getUsdMxnRate(), listArchive(), getNavData(lang)]);
  return (
    <html lang={lang} className={`${sans.variable} ${serif.variable} antialiased`} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col">
        <Providers lang={lang} rate={rate}>
          <BagProvider>
          <AnnouncementBar />
          {/* Archive is only linked once something has sold (no empty sections, §7). */}
          <SiteHeader showArchive={archive.length > 0} navData={navData} />
          <main className="flex-1">{children}</main>
          <SiteFooter showArchive={archive.length > 0} />
          <WhatsAppFloat />
          <RevealObserver />
          <CirclePopup />
          <CookieConsent />
          <PageTransition />
          <PullRefresh />
          <Analytics />
          </BagProvider>
        </Providers>
      </body>
    </html>
  );
}
