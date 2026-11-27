import { GRID, PieceCard } from "@/components/piece-card";
import { ShopSectionIndex } from "@/components/shop-section-index";
import { listPieces } from "@/lib/catalog";
import { localePath } from "@/lib/i18n";
import { getI18n } from "@/lib/locale-server";
import { CATEGORY_ORDER } from "@/lib/site";

const PRIORITY = 4;

/** "All pieces" grouped by category: one fully expanded section per category, in CATEGORY_ORDER. */
export async function ShopSections() {
  const { lang, t } = await getI18n();
  const all = await listPieces({}, lang);
  const nonEmpty = CATEGORY_ORDER.map((c) => ({ category: c, pieces: all.filter((p) => p.category === c) })).filter(
    (g) => g.pieces.length > 0,
  );
  const groups = nonEmpty.map((g, i) => ({ ...g, start: nonEmpty.slice(0, i).reduce((n, x) => n + x.pieces.length, 0) }));

  return (
    <div className="ss-layout">
      <aside className="ss-rail">
        <ShopSectionIndex
          label={t.shop.collection}
          items={groups.map((g) => ({ id: `cat-${g.category}`, label: t.categories[g.category], count: g.pieces.length }))}
        />
      </aside>
      <div className="ss-body">
        {groups.map((g) => {
          const label = t.categories[g.category];
          const start = g.start;
          return (
            <section key={g.category} id={`cat-${g.category}`} aria-labelledby={`cat-${g.category}-h`} className="ss-section">
              <header className="ss-head">
                <h2 id={`cat-${g.category}-h`} className="ss-title display-md">
                  {label}
                </h2>
                <p className="ss-count">{t.shop.count(g.pieces.length)}</p>
                <a className="link-line ss-link" href={localePath(lang, `/shop/${g.category}`)}>
                  {t.home.shopCategory(label)} <span aria-hidden>→</span>
                </a>
              </header>
              <ul className={GRID}>
                {g.pieces.map((piece, i) => (
                  <li key={piece.id} data-reveal={start + i < PRIORITY ? undefined : ""} style={{ ["--i" as string]: i % 4 }}>
                    <PieceCard piece={piece} priority={start + i < PRIORITY} headingLevel={3} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
