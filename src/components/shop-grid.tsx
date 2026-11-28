import Image from "next/image";
import Link from "next/link";
import { HeartToggle } from "@/components/bag";
import { Price } from "@/components/price";
import type { Category, Piece } from "@/lib/catalog/types";
import { editorial } from "@/lib/editorial";
import { decadeLabel, localePath, type Lang } from "@/lib/i18n";
import { getI18n } from "@/lib/locale-server";

/*
 * The shop, ysl.com jewellery style (28 nov 2026, Jair, from a screen
 * recording on iPhone): the pieces stand alone in pale square frames, no words
 * under them; on desktop their name and price rise in under the pointer.
 * 3 per row on phones, 4 (or 3, from the bar) on desktop.
 */

type T = Awaited<ReturnType<typeof getI18n>>["t"];

export async function ShopGrid({ pieces, headingLevel = 2 }: { pieces: Piece[]; headingLevel?: 2 | 3 }) {
  const { lang, t } = await getI18n();
  return (
    <ul className="shop-grid">
      {pieces.map((piece, i) => (
        <li key={piece.id} data-reveal={i < 6 ? undefined : ""} style={{ ["--i" as string]: i % 4 }}>
          <ShopTile piece={piece} lang={lang} priority={i < 6} headingLevel={headingLevel} t={t} />
        </li>
      ))}
    </ul>
  );
}

/** One piece in its pale frame; its words appear on hover (desktop) and stay for screen readers. */
export function ShopTile({
  piece,
  lang,
  priority = false,
  headingLevel = 2,
  t,
  sizes = "(min-width: 1024px) 25vw, 33vw",
}: {
  piece: Piece;
  lang: Lang;
  priority?: boolean;
  headingLevel?: 2 | 3;
  t: T;
  sizes?: string;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const sold = piece.saleStatus === "sold";
  const [a, b] = piece.images;
  const kicker = [piece.designer || t.categories[piece.category], decadeLabel(piece.decade, lang)].filter(Boolean).join(" · ");
  return (
    <Link href={localePath(lang, `/pieces/${piece.handle}`)} className="group shop-tile block">
      <div className="shop-media zoom-frame relative aspect-square overflow-hidden">
        {a ? (
          <Image src={a.url} alt={a.alt} fill sizes={sizes} priority={priority} fetchPriority={priority ? "high" : undefined} className="object-cover" />
        ) : (
          <span className="eyebrow absolute inset-0 flex items-center justify-center">{piece.designer}</span>
        )}
        {b && <Image src={b.url} alt="" aria-hidden fill sizes={sizes} className="we-swap hidden object-cover [@media(hover:hover)]:block" />}
        {!sold && (
          <HeartToggle
            className="card-heart"
            piece={{
              handle: piece.handle,
              title: piece.title,
              sku: piece.id.toUpperCase(),
              price: piece.price,
              image: a && { url: a.url, alt: a.alt },
            }}
          />
        )}
        {piece.saleStatus !== "available" && (
          <span className="label absolute top-2 left-2 bg-paper px-2 py-0.5 text-[0.5625rem] text-ink">{t.status[piece.saleStatus]}</span>
        )}
        <div className="tile-info">
          <p className="shop-kicker">{kicker}</p>
          <Heading className="shop-title">{piece.title}</Heading>
          <p className="shop-price">{sold ? t.status.sold : <Price price={piece.price} />}</p>
        </div>
      </div>
    </Link>
  );
}

/** Editorial photograph per category (Aram's own; otherwise the category's sharpest piece photo). */
const STORY_IMAGE: Partial<Record<Category, { src: string; alt: Record<Lang, string> }>> = {
  necklaces: editorial.heroTall,
  earrings: editorial.aram,
  bracelets: editorial.editBand,
};

/**
 * The unfiltered shop: for each category, a campaign photograph captioned like
 * ysl.com ("NECKLACES · DISCOVER"), then a strip of its pieces to swipe.
 */
export async function ShopStories({ groups }: { groups: { category: Category; pieces: Piece[] }[] }) {
  const { lang, t } = await getI18n();
  return (
    <div className="shop-stories">
      {groups.map(({ category, pieces }, gi) => {
        const story = STORY_IMAGE[category];
        const sharpest = [...pieces].filter((p) => p.images[0]).sort((x, y) => y.images[0].width - x.images[0].width)[0];
        const img = story ? { src: story.src, alt: story.alt[lang] } : sharpest && { src: sharpest.images[0].url, alt: sharpest.images[0].alt };
        const href = localePath(lang, `/shop/${category}`);
        return (
          <section key={category} aria-labelledby={`story-${category}`} className="shop-story-block">
            <Link href={href} className="zoom-out group relative block aspect-[4/5] overflow-hidden bg-sand md:aspect-[16/9]">
              {img && <Image src={img.src} alt={img.alt} fill priority={gi === 0} sizes="100vw" className="object-cover object-[50%_35%]" />}
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 pb-8 text-center text-paper md:pb-12">
                <h2 id={`story-${category}`} className="caption-lg">
                  {t.categories[category]}
                </h2>
                <span className="caption-link mt-3 inline-block">{t.nav.discover}</span>
              </div>
            </Link>
            <ul className="shop-strip" aria-label={t.categories[category]}>
              {pieces.map((piece, i) => (
                <li key={piece.id}>
                  <ShopTile piece={piece} lang={lang} t={t} headingLevel={3} priority={gi === 0 && i < 3} sizes="(min-width: 1024px) 18vw, 34vw" />
                </li>
              ))}
              <li>
                <Link href={href} className="shop-strip-more">
                  <span>{t.shop.showResults(pieces.length)}</span>
                </Link>
              </li>
            </ul>
          </section>
        );
      })}
    </div>
  );
}
