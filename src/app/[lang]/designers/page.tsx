import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Price } from "@/components/price";
import { getFacets, listPieces } from "@/lib/catalog";
import type { Piece } from "@/lib/catalog/types";
import { decadeLabel, localePath } from "@/lib/i18n";
import { alternatesFor, getI18n } from "@/lib/locale-server";
import { slugify } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return { title: t.meta.designers.title, description: t.meta.designers.description, alternates: alternatesFor(lang, "/designers") };
}

/**
 * Designers, fashion-house edition (28 nov 2026, Jair, ysl.com): its own page,
 * every signature A–Z with all of its pieces, small tight uppercase type.
 * Every house has an anchor (#slug), so the DESIGNERS panel in the bar lands
 * right on it, including the houses with a single piece.
 */
export default async function DesignersPage() {
  const { lang, t } = await getI18n();
  const [{ designers }, pieces] = await Promise.all([getFacets(), listPieces({}, lang)]);
  const houses = [...designers]
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({ name, slug: slugify(name), pieces: pieces.filter((p) => p.designer === name) }))
    .filter((h) => h.pieces.length > 0);
  const letters = [...new Set(houses.map((h) => h.name.charAt(0).toUpperCase()))];
  const firstOf = (l: string) => houses.find((h) => h.name.charAt(0).toUpperCase() === l)?.slug;

  return (
    <div className="house-page pt-10 md:pt-14">
      <header className="container-site text-center">
        <h1 className="house-h1">{t.designers.title}</h1>
        <p className="house-meta mt-2 text-muted">{t.search.results(houses.reduce((n, h) => n + h.pieces.length, 0))}</p>
      </header>

      {/* A–Z: sticky strip of initials under the bar */}
      <nav aria-label={t.designers.title} className="house-az sticky top-[var(--header-h)] z-20 mt-8">
        <ul className="container-site house-az__list flex gap-x-5 overflow-x-auto py-2.5 md:justify-center">
          {letters.map((l) => (
            <li key={l}>
              <a href={`#${firstOf(l)}`} className="house-meta inline-flex min-h-8 items-center hover:underline">
                {l}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Index of every house, in columns */}
      <ul className="container-site mt-10 columns-2 gap-x-6 sm:columns-3 lg:columns-5">
        {houses.map((h) => (
          <li key={h.slug} className="break-inside-avoid">
            <a href={`#${h.slug}`} className="house-meta inline-flex min-h-7 items-center gap-2 hover:underline">
              {h.name}
              <span className="text-muted tabular-nums">{h.pieces.length}</span>
            </a>
          </li>
        ))}
      </ul>

      {houses.map((h) => (
        <section key={h.slug} id={h.slug} aria-labelledby={`${h.slug}-title`} className="house-section mt-20 md:mt-28">
          <div className="container-site mb-6 flex items-baseline justify-between gap-6">
            <h2 id={`${h.slug}-title`} className="house-h2">
              {h.name}
            </h2>
            <Link
              href={`${localePath(lang, "/shop")}?designer=${encodeURIComponent(h.name)}`}
              className="house-meta shrink-0 underline underline-offset-4"
            >
              {t.search.results(h.pieces.length)} · {t.nav.viewAll}
            </Link>
          </div>
          <ul className="container-site grid grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">
            {h.pieces.map((p) => (
              <li key={p.handle}>
                <HouseTile piece={p} lang={lang} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <div className="h-24" />
    </div>
  );
}

function HouseTile({ piece, lang }: { piece: Piece; lang: "en" | "es" }) {
  const img = piece.images[0];
  return (
    <Link href={localePath(lang, `/pieces/${piece.handle}`)} className="group block text-center">
      <div className="relative aspect-[4/5] overflow-hidden bg-sand">
        {img && (
          <Image
            src={img.url}
            alt={img.alt}
            fill
            sizes="(min-width: 1024px) 24vw, (min-width: 640px) 32vw, 48vw"
            className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-hand)] group-hover:scale-[1.03]"
          />
        )}
      </div>
      <p className="house-meta mx-auto mt-3 max-w-[26ch]">{piece.title}</p>
      {piece.decade && <p className="house-meta text-muted normal-case">{decadeLabel(piece.decade, lang)}</p>}
      <Price price={piece.price} className="house-meta mt-0.5 block" />
    </Link>
  );
}
