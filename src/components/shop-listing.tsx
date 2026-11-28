import { SignatureLoader } from "@/components/signature-mark";
import { ShopBar } from "@/components/shop-bar";
import { ShopGrid } from "@/components/shop-grid";
import { ShopLookbook } from "@/components/shop-lookbook";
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
 * sticky bar (categories · filters · sort · view), then the lookbook when
 * nothing is filtered, or the edge-to-edge grid when it is.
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
      {/* Quiet, like ysl.com's "NOVEDADES EN JOYERÍA": the photographs do the talking */}
      <header className="container-site pt-10 pb-8 text-center md:pt-14 md:pb-10">
        <h1 className="lk-caption hero-in font-semibold">{title}</h1>
        <p className="lk-caption hero-in mt-1 text-muted" style={{ ["--i" as string]: 1 }}>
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
        {pieces.length === 0 ? null : !filtered ? (
          // Lookbook (28 nov 2026, Jair, ysl.com / Van Cleef): photograph, three, one, three…
          <ShopLookbook
            groups={(category ? [category] : CATEGORY_ORDER)
              .map((c) => ({ category: c, pieces: pieces.filter((p) => p.category === c) }))
              .filter((g) => g.pieces.length > 0)}
            limitPerCategory={category ? undefined : 7}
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
