import Image from "next/image";
import Link from "next/link";
import { Price } from "@/components/price";
import { ShopTile } from "@/components/shop-grid";
import type { Category, Piece } from "@/lib/catalog/types";
import { editorial } from "@/lib/editorial";
import { decadeLabel, localePath, type Lang } from "@/lib/i18n";
import { getI18n } from "@/lib/locale-server";

/*
 * The shop as a lookbook (28 nov 2026, Jair, from a screen recording of
 * ysl.com's jewellery page; Van Cleef in spirit). Never a heap of tiles:
 *   campaign photograph (CATEGORY · DISCOVER)
 *   → three pieces edge to edge, no words
 *   → one piece alone, with its signature, a line of description and price
 *   → three more → the next campaign photograph…
 * Every image settles with a slow zoom-out as it scrolls in (`lk-zoom`).
 * Only Aram's real photographs are used (her campaign shoot, lookbook/*).
 */

type T = Awaited<ReturnType<typeof getI18n>>["t"];
type Photo = { src: string; alt: Record<Lang, string> };

/** Campaign photographs per category, first one leads; the rest come back in long categories. */
const STORY: Record<Category, Photo[]> = {
  necklaces: [editorial.look07, editorial.look01],
  earrings: [editorial.look05, editorial.look03, editorial.aram],
  bracelets: [editorial.look08, editorial.look02, editorial.look06],
  rings: [editorial.heroTall],
  brooches: [editorial.look04],
};

type Block =
  | { kind: "story"; photo: Photo; category: Category; first: boolean }
  | { kind: "trio"; pieces: Piece[] }
  | { kind: "feature"; piece: Piece }
  | { kind: "more"; category: Category; count: number };

/** Three, one, three, one… with a new photograph every eight pieces. */
function rhythm(category: Category, pieces: Piece[], limit?: number): Block[] {
  const photos = STORY[category];
  const list = limit ? pieces.slice(0, limit) : pieces;
  const out: Block[] = [{ kind: "story", photo: photos[0], category, first: true }];
  let i = 0;
  let round = 0;
  while (i < list.length) {
    // Every two rounds (8 pieces) a new photograph, if the category has more than one.
    if (round > 0 && round % 2 === 0 && photos.length > 1) {
      out.push({ kind: "story", photo: photos[(round / 2) % photos.length], category, first: false });
    }
    const trio = list.slice(i, i + 3);
    if (trio.length) out.push({ kind: "trio", pieces: trio });
    i += trio.length;
    if (i < list.length) out.push({ kind: "feature", piece: list[i++] });
    round++;
  }
  if (limit && pieces.length > limit) out.push({ kind: "more", category, count: pieces.length });
  return out;
}

/** Plain first sentence of the description (the featured piece speaks a little). */
function firstLine(html: string, max = 160) {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const sentence = text.split(/(?<=[.!?])\s/)[0] ?? text;
  return sentence.length > max ? `${sentence.slice(0, max - 1).trimEnd()}…` : sentence;
}

export async function ShopLookbook({
  groups,
  limitPerCategory,
}: {
  groups: { category: Category; pieces: Piece[] }[];
  /** All-pieces view: a few per category, then "View all"; a category page shows every piece. */
  limitPerCategory?: number;
}) {
  const { lang, t } = await getI18n();
  const blocks = groups.flatMap((g) => rhythm(g.category, g.pieces, limitPerCategory));
  const firstStory = blocks.findIndex((b) => b.kind === "story");
  return (
    <div className="lookbook">
      {blocks.map((b, k) => {
        if (b.kind === "story")
          return <Story key={k} photo={b.photo} category={b.category} lang={lang} t={t} priority={k === firstStory} titled={b.first} />;
        if (b.kind === "trio")
          return (
            <ul key={k} className="lk-trio" data-count={b.pieces.length}>
              {b.pieces.map((p) => (
                <li key={p.id} className="lk-zoom-host">
                  <ShopTile piece={p} lang={lang} t={t} headingLevel={3} sizes="(min-width: 1024px) 26vw, 34vw" />
                </li>
              ))}
            </ul>
          );
        if (b.kind === "feature") return <Feature key={k} piece={b.piece} lang={lang} t={t} />;
        return (
          <p key={k} className="lk-more">
            <Link href={localePath(lang, `/shop/${b.category}`)} className="lk-caption lk-caption-link">
              {t.lookbook.viewAllIn(t.categories[b.category])} ({b.count})
            </Link>
          </p>
        );
      })}

      {/* The end, as on ysl.com: every category, one line each */}
      <nav aria-label={t.lookbook.viewAll} className="lk-index">
        <Link href={localePath(lang, "/shop")} className="lk-caption font-semibold">
          {t.lookbook.viewAll}
        </Link>
        <ul className="mt-5 space-y-1.5">
          {groups.map((g) => (
            <li key={g.category}>
              <Link href={localePath(lang, `/shop/${g.category}`)} className="lk-caption lk-index-link">
                {t.categories[g.category]}
              </Link>
            </li>
          ))}
          <li>
            <Link href={localePath(lang, "/designers")} className="lk-caption lk-index-link">
              {t.nav.designers}
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
}

function Story({
  photo,
  category,
  lang,
  t,
  priority,
  titled,
}: {
  photo: Photo;
  category: Category;
  lang: Lang;
  t: T;
  priority: boolean;
  titled: boolean;
}) {
  const href = localePath(lang, `/shop/${category}`);
  const Heading = titled ? "h2" : "p";
  return (
    <figure className="lk-story">
      <Link href={href} className="group block">
        <div className="lk-zoom-host lk-photo relative overflow-hidden bg-sand">
          <Image
            src={photo.src}
            alt={photo.alt[lang]}
            fill
            priority={priority}
            fetchPriority={priority ? "high" : undefined}
            sizes="(min-width: 1024px) 40vw, 92vw"
            className="lk-zoom object-cover"
          />
        </div>
        <figcaption className="mt-4 text-center">
          <Heading className="lk-caption font-semibold">{t.categories[category]}</Heading>
          <span className="lk-caption lk-caption-link mt-0.5 inline-block">{t.lookbook.discover}</span>
        </figcaption>
      </Link>
    </figure>
  );
}

function Feature({ piece, lang, t }: { piece: Piece; lang: Lang; t: T }) {
  const a = piece.images[0];
  const sold = piece.saleStatus === "sold";
  const decade = decadeLabel(piece.decade, lang);
  const line = firstLine(piece.descriptionHtml);
  return (
    <article className="lk-feature">
      <Link href={localePath(lang, `/pieces/${piece.handle}`)} className="group block">
        <div className="lk-zoom-host relative aspect-[4/5] overflow-hidden bg-sand">
          {a && <Image src={a.url} alt={a.alt} fill sizes="(min-width: 1024px) 26rem, 64vw" className="lk-zoom object-cover" />}
        </div>
        <div className="mt-5 text-center">
          {(piece.designer || decade) && (
            <p className="lk-caption text-muted">
              {piece.designer}
              {piece.designer && decade ? " · " : ""}
              {/* "1980s", not "1980S" */}
              <span className="normal-case">{decade}</span>
            </p>
          )}
          <h3 className="lk-caption mt-1.5 font-semibold">{piece.title}</h3>
          {line && <p className="lk-desc mx-auto mt-3">{line}</p>}
          <p className="lk-caption mt-3">{sold ? t.status.sold : <Price price={piece.price} />}</p>
          <span className="lk-caption lk-caption-link mt-2 inline-block">{t.lookbook.discover}</span>
        </div>
      </Link>
    </article>
  );
}
