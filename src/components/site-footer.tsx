import Link from "next/link";
import { CookieSettingsLink } from "@/components/cookie-settings-link";
import { localePath } from "@/lib/i18n";
import { getI18n } from "@/lib/locale-server";
import { POLICIES, POLICY_ORDER } from "@/lib/policies";
import { navItems, site } from "@/lib/site";

export async function SiteFooter({ showArchive }: { showArchive: boolean }) {
  const { lang, t } = await getI18n();
  const row = "row-fx row-dark block py-3 text-marfil/70";
  return (
    <footer className="mt-28 border-t border-marfil/10 bg-onyx text-marfil">
      <div className="container-site pt-20 pb-12 md:pt-28">
        <span aria-hidden className="logo-full mx-auto w-[min(14rem,56vw)] text-marfil" />
        <p className="sr-only">{site.name}</p>
        <div className="mt-16 grid gap-12 border-t border-marfil/12 pt-12 md:mt-24 md:grid-cols-4">
          <p className="max-w-xs text-[0.875rem] leading-relaxed text-marfil/60">{t.meta.description}</p>
          <nav aria-label="Footer">
            <p className="eyebrow !text-marfil/50">{t.footer.explore}</p>
            <ul className="mt-4 text-[0.875rem]">
              {navItems(showArchive).map((item) => (
                <li key={item.path}>
                  <Link href={localePath(lang, item.path)} className={row}>
                    <span className="fx-shift">{t.nav[item.key]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {/* Aram's policies, at the addresses she asked for (05_Developer_Instructions) */}
          <nav aria-label={t.footer.policies}>
            <p className="eyebrow !text-marfil/50">{t.footer.policies}</p>
            <ul className="mt-4 text-[0.875rem]">
              {POLICY_ORDER.map((slug) => (
                <li key={slug}>
                  <Link href={localePath(lang, `/pages/${slug}`)} className={row}>
                    <span className="fx-shift">{POLICIES[slug].short}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="eyebrow !text-marfil/50">{t.footer.contact}</p>
            <ul className="mt-4 text-[0.875rem]">
              <li>
                <a href={site.instagram} className={row} target="_blank" rel="noreferrer">
                  <span className="fx-shift">Instagram</span>
                </a>
              </li>
              <li>
                <a href={`https://wa.me/${site.whatsappNumber}`} className={row} target="_blank" rel="noreferrer">
                  <span className="fx-shift">WhatsApp</span>
                </a>
              </li>
              <li>
                <a href="mailto:vintagebijouxbyaramtaj@gmail.com" className={row}>
                  <span className="fx-shift">vintagebijouxbyaramtaj@gmail.com</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-marfil/12">
        <div className="container-site flex flex-wrap items-center justify-between gap-4 py-6 text-[0.6875rem] tracking-[0.18em] text-marfil/45 uppercase">
          <p>© {site.name}</p>
          <CookieSettingsLink label={t.cookies.reopen} className="min-h-10 uppercase transition-colors hover:text-marfil" />
        </div>
      </div>
    </footer>
  );
}
