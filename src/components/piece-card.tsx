import Link from "next/link";
import { HeartToggle } from "@/components/bag";
import { PieceImage } from "@/components/piece-image";
import { Price } from "@/components/price";
import type { Piece } from "@/lib/catalog/types";
import { decadeLabel, localePath } from "@/lib/i18n";
import { getI18n } from "@/lib/locale-server";

/**
 * The one product card of the site (home, shop, category, related pieces):
 * square photo, then the signature, the name and the price, all left-aligned
 * on the same baseline grid. No numbering, no decoration.
 */
export async function PieceCard({
  piece,
  priority,
  headingLevel = 3,
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw",
}: {
  piece: Piece;
  /** @deprecated numbering was retired in the rebrand. */
  index?: number;
  priority?: boolean;
  /** 2 when the grid follows the page's h1 directly (Shop, Archive); 3 under a section h2. */
  headingLevel?: 2 | 3;
  sizes?: string;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const { lang, t } = await getI18n();
  const sold = piece.saleStatus === "sold";
  const kicker = [piece.designer || t.categories[piece.category], decadeLabel(piece.decade, lang)]
    .filter(Boolean)
    .join(" · ");
  return (
    <Link href={localePath(lang, `/pieces/${piece.handle}`)} className="group block">
      <div className="relative">
        <PieceImage image={piece.images[0]} hoverImage={piece.images[1]} sizes={sizes} priority={priority} label={piece.designer} />
        {!sold && (
          <HeartToggle
            className="card-heart"
            piece={{
              handle: piece.handle,
              title: piece.title,
              sku: piece.id.toUpperCase(),
              price: piece.price,
              image: piece.images[0] && { url: piece.images[0].url, alt: piece.images[0].alt },
            }}
          />
        )}
        {piece.saleStatus !== "available" && (
          <span className="label absolute top-3 left-3 bg-paper px-2.5 py-1 text-[0.6875rem] text-ink">
            {t.status[piece.saleStatus]}
          </span>
        )}
      </div>
      <div className="mt-4 flex flex-col gap-1.5 pr-2">
        <p className="eyebrow truncate !text-[0.6875rem] !tracking-[0.16em]">{kicker}</p>
        <Heading className="piece-name line-clamp-2">
          <span className="card-title">{piece.title}</span>
        </Heading>
        <p className="text-[0.875rem] tracking-[0.02em] text-ink/80">
          {sold ? t.status.sold : <Price price={piece.price} />}
        </p>
      </div>
    </Link>
  );
}

export const GRID = "grid grid-cols-2 gap-x-3 gap-y-12 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-16";

export function PieceGrid({
  pieces,
  priorityCount = 0,
  headingLevel = 3,
}: {
  pieces: Piece[];
  /** First cards are above the fold: loaded first and shown without the reveal fade (faster LCP). */
  priorityCount?: number;
  /** @deprecated numbering was retired in the rebrand. */
  numbered?: boolean;
  headingLevel?: 2 | 3;
}) {
  return (
    <ul className={GRID}>
      {pieces.map((piece, i) => (
        <li key={piece.id} data-reveal={i < priorityCount ? undefined : ""} style={{ ["--i" as string]: i % 4 }}>
          <PieceCard piece={piece} priority={i < priorityCount} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}
