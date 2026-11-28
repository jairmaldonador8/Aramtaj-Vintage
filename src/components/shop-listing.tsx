import { SignatureLoader } from "@/components/signature-mark";
import { ShopBar } from "@/components/shop-bar";
import { ShopGrid, ShopStories } from "@/components/shop-grid";
import { getFacets, listPieces } from "@/lib/catalog";
import type { Category, EarringType } from "@/lib/catalog/types";
import { localePath } from "@/lib/i18n";
import { getI18n } from "@/lib/locale-server";
import { CATEGORY_ORDER } from "@/lib/site";

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

/**
 * The shop (28 nov 2026, fashion-house listing): a quiet centred title, the
 * sticky bar (categories · filters · sort · view) and the edge-to-edge grid.
 * Reads searchParams, so it must render inside <Suspense>.
 */
export async function ShopListing({
  category,
  searchParams,
}: {
  category?: Category;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { lang, t } = await getI18n();
  const sp = await searchParams;
  const active = { designer: first(sp.designer), decade: first(sp.decade), type: first(sp.type), sort: first(sp.sort) };
  const [listed, facets, all] = await Promise.all([
    listPieces(
      {
        category,
        designer: active.designer,
        decade: active.decade,
        earringType: active.type as EarringType | undefined,
      },
      lang,
    ),
    getFacets(category),
    getFacets(),
  ]);

  const price = (p: (typeof listed)[number]) => p.price?.amount ?? Infinity;
  const pieces =
    active.sort === "price-asc"
      ? [...listed].sort((a, b) => price(a) - price(b))
      : active.sort === "price-desc"
        ? [...listed].sort((a, b) => (b.price?.amount ?? -1) - (a.price?.amount ?? -1))
        : listed;
  const filtered = Boolean(active.designer || active.decade || active.type || active.sort);
  const title = category ? t.categories[category] : t.shop.all;

  return (
    <>
      <header className="container-site pt-12 pb-9 text-center md:pt-20 md:pb-12">
        <p className="eyebrow hero-in">{category ? t.shop.collection : t.shop.eyebrow}</p>
        <h1 className="display-lg hero-in mt-4" style={{ ["--i" as string]: 1 }}>
          {title}
        </h1>
        <p className="hero-in mt-4 text-[0.75rem] tracking-[0.14em] text-muted uppercase" style={{ ["--i" as string]: 2 }}>
          {t.shop.count(pieces.length)}
        </p>
      </header>

      <ShopBar
        base={localePath(lang, category ? `/shop/${category}` : "/shop")}
        current={category}
        categories={CATEGORY_ORDER.filter((c) => all.categories.includes(c))}
        active={active}
        designers={facets.designers}
        decades={facets.decades}
        earringTypes={facets.earringTypes}
        count={pieces.length}
      />

      <div id="pieces" className="pb-24">
        {pieces.length === 0 ? null : !filtered && !category ? (
          <ShopStories
            groups={CATEGORY_ORDER.map((c) => ({ category: c, pieces: pieces.filter((p) => p.category === c) })).filter(
              (g) => g.pieces.length > 0,
            )}
          />
        ) : (
          <ShopGrid pieces={pieces} />
        )}
        {pieces.length > 0 ? null : (
          <p className="display-sm py-24 text-center text-muted">{t.shop.empty}</p>
        )}
      </div>
    </>
  );
}

/** Suspense fallback for listings. */
export function GridSkeleton() {
  return (
    <div className="flex min-h-[50svh] items-center justify-center">
      <SignatureLoader />
    </div>
  );
}
