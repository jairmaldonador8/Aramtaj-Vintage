import type { Category, Piece } from "@/lib/catalog/types";
import { getI18n } from "@/lib/locale-server";

/**
 * Category header: a quiet title block on the page's paper, the way the houses
 * open a collection. (The photos are Aram's own, at their real size — they are
 * never blown up into a full-screen banner.)
 */
export async function CategoryHero({ category, pieces }: { category: Category; pieces: Piece[] }) {
  const { t } = await getI18n();
  const label = t.categories[category];
  return (
    <header className="container-site border-b border-line pt-14 pb-10 text-center md:pt-24 md:pb-16">
      <p className="eyebrow hero-in">{t.shop.collection}</p>
      <h1 className="display-lg hero-in mt-5" style={{ ["--i" as string]: 1 }}>
        {label}
      </h1>
      <p className="hero-in mx-auto mt-6 max-w-[44ch] text-[0.9375rem] leading-relaxed text-muted" style={{ ["--i" as string]: 2 }}>
        {t.shop.categoryLede(pieces.length, label)}
      </p>
    </header>
  );
}
