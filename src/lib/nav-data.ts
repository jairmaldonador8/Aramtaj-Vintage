import { getFacets, listPieces } from "@/lib/catalog";
import type { Category, Money, Piece } from "@/lib/catalog/types";
import type { Lang } from "@/lib/i18n";
import { CATEGORY_ORDER, slugify } from "@/lib/site";

/**
 * Light catalog snapshot for the header (mega-menu, search, wishlist), built on
 * the server once per layout render. Only what the client needs to draw a card.
 */
export interface LitePiece {
  handle: string;
  title: string;
  designer: string;
  decade: string;
  category: Category;
  sku: string;
  materials?: string;
  price: Money | null;
  image?: { url: string; alt: string };
  image2?: { url: string; alt: string };
}

export interface NavData {
  pieces: LitePiece[];
  categories: {
    key: Category;
    count: number;
    image?: { url: string; alt: string };
    /** A few of its sharpest photos, for the animated tiles in the search sheet. */
    images: { url: string; alt: string }[];
  }[];
  designers: { name: string; slug: string; count: number }[];
}

/** Hand-picked category covers (real handles); falls back to the sharpest photo. */
export const CATEGORY_COVERS: Record<Category, string> = {
  necklaces: "joan-rivers-double-strand-faux-pearl-necklace-emerald-glass-clasp",
  earrings: "st-john-textured-gold-tone-pave-door-knocker-clip-earrings",
  bracelets: "joan-rivers-classics-brown-black-enamel-hinged-bangles-set",
  rings: "ruby-red-square-rhinestone-cocktail-ring",
  brooches: "ivana-iridescent-faux-pearl-flower-brooch",
};

export function toLite(p: Piece): LitePiece {
  const img = (i: number) => (p.images[i] ? { url: p.images[i].url, alt: p.images[i].alt } : undefined);
  return {
    handle: p.handle,
    title: p.title,
    designer: p.designer,
    decade: p.decade,
    category: p.category,
    sku: p.id.toUpperCase(),
    materials: p.materials,
    price: p.price,
    image: img(0),
    image2: img(1),
  };
}

export async function getNavData(lang: Lang): Promise<NavData> {
  const [all, facets] = await Promise.all([listPieces({}, lang), getFacets()]);
  const available = all.filter((p) => p.saleStatus !== "sold");
  const sharpest = (list: Piece[]) =>
    [...list].filter((p) => p.images[0]).sort((a, b) => b.images[0].width - a.images[0].width)[0];

  const categories = CATEGORY_ORDER.filter((c) => facets.categories.includes(c)).map((key) => {
    const pool = available.filter((p) => p.category === key);
    const cover = pool.find((p) => p.handle === CATEGORY_COVERS[key] && p.images[0]) ?? sharpest(pool);
    const images = [...pool]
      .filter((p) => p.images[0])
      .sort((a, b) => b.images[0].width - a.images[0].width)
      .slice(0, 4)
      .map((p) => ({ url: p.images[0].url, alt: p.images[0].alt }));
    return { key, count: pool.length, image: cover ? toLite(cover).image : undefined, images };
  });

  const countBy = (d: string) => available.filter((p) => p.designer === d).length;
  const designers = facets.designers
    .filter((d) => countBy(d) > 0)
    .sort((a, b) => countBy(b) - countBy(a) || a.localeCompare(b))
    .slice(0, 8)
    .map((name) => ({ name, slug: slugify(name), count: countBy(name) }));

  return { pieces: available.map(toLite), categories, designers };
}
