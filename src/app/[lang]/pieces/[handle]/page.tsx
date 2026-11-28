import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PiecePending, ScrollToTop } from "./piece-pending";
import { TrackPieceView } from "@/components/analytics";
import { PieceGrid } from "@/components/piece-card";
import { PieceImage } from "@/components/piece-image";
import { Price, PriceNote } from "@/components/price";
import { PurchaseAction, StickyInquiry } from "@/components/purchase-action";
import { CurrencySwitcher } from "@/components/switchers";
import { getPiece, listAllHandles, listPieces } from "@/lib/catalog";
import type { Piece } from "@/lib/catalog/types";
import type { Dict } from "@/lib/dictionary";
import { decadeLabel, localePath, type Lang } from "@/lib/i18n";
import { alternatesFor, getI18n } from "@/lib/locale-server";
import { site } from "@/lib/site";

export async function generateStaticParams() {
  const handles = await listAllHandles();
  return handles.map((handle) => ({ handle }));
}

function plainText(html: string) {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export async function generateMetadata(props: PageProps<"/[lang]/pieces/[handle]">): Promise<Metadata> {
  const { handle } = await props.params;
  const { lang, t } = await getI18n();
  const piece = await getPiece(handle, lang);
  if (!piece) return {};
  const decade = decadeLabel(piece.decade, lang);
  const description = plainText(piece.descriptionHtml).slice(0, 155) || t.meta.piece(piece.designer, decade);
  return {
    title: decade ? `${piece.title} — ${decade}` : piece.title,
    description,
    alternates: alternatesFor(lang, `/pieces/${piece.handle}`),
    openGraph: {
      title: piece.title,
      description,
      images: piece.images.slice(0, 1).map((i) => ({ url: i.url, width: i.width, height: i.height, alt: i.alt })),
    },
    robots: piece.isSample ? { index: false } : undefined,
  };
}

function productJsonLd(piece: Piece, lang: Lang) {
  const availability = {
    available: "https://schema.org/InStock",
    reserved: "https://schema.org/LimitedAvailability",
    sold: "https://schema.org/SoldOut",
  }[piece.saleStatus];
  const url = `${site.url}${localePath(lang, `/pieces/${piece.handle}`)}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: piece.title,
    description: plainText(piece.descriptionHtml),
    image: piece.images.map((i) => i.url),
    ...(piece.designer && { brand: { "@type": "Brand", name: piece.designer } }),
    itemCondition: "https://schema.org/UsedCondition",
    url,
    ...(piece.price && {
      offers: {
        "@type": "Offer",
        price: piece.price.amount,
        priceCurrency: piece.price.currencyCode,
        availability,
        url,
      },
    }),
  };
}

function Details({ piece, lang, t }: { piece: Piece; lang: Lang; t: Dict }) {
  const L = t.piece.labels;
  const rows: [string, string | undefined][] = [
    [L.designer, piece.designer],
    [L.decade, decadeLabel(piece.decade, lang)],
    [L.origin, piece.origin],
    [L.materials, piece.materials],
    [L.condition, piece.condition],
    [L.measurements, piece.measurements],
    [L.clasp, piece.clasp],
    [L.earringType, piece.earringType && t.earring[piece.earringType]],
  ];
  return (
    <dl className="border-b border-line">
      {rows
        // Hide unfilled metafields
        .filter(([, v]) => v && v.trim().toUpperCase() !== "TODO")
        .map(([label, value]) => (
          <div key={label} className="grid grid-cols-[8.5rem_1fr] items-baseline border-t border-line py-4">
            <dt className="text-[0.6875rem] tracking-[0.16em] text-muted uppercase">{label}</dt>
            <dd className="text-[15px]">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

async function PieceContent(props: PageProps<"/[lang]/pieces/[handle]">) {
  const { handle } = await props.params;
  const { lang, t } = await getI18n();
  const piece = await getPiece(handle, lang);
  if (!piece) notFound();

  // Pieces without an identified designer have no "same signature" row.
  const related = piece.designer
    ? (await listPieces({ designer: piece.designer }, lang)).filter((p) => p.handle !== piece.handle).slice(0, 4)
    : [];
  const crumb = "inline-flex min-h-10 items-center hover:text-ink";
  // Analytics always gets the English title, so one piece is one item in GA4/Meta in both languages.
  const titleEn = lang === "en" ? piece.title : ((await getPiece(handle, "en"))?.title ?? piece.title);

  return (
    <>
      <TrackPieceView
        id={piece.id}
        handle={piece.handle}
        title={titleEn}
        designer={piece.designer}
        category={piece.category}
        price={piece.price?.amount ?? null}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(piece, lang)).replace(/</g, "\\u003c") }}
      />
      <nav aria-label={t.piece.breadcrumb} className="label mb-3 text-[0.75rem] text-muted md:mb-8">
        <Link href={localePath(lang, "/shop")} className={crumb}>
          {t.piece.shop}
        </Link>
        <span className="mx-2">/</span>
        <Link href={localePath(lang, `/shop/${piece.category}`)} className={crumb}>
          {t.categories[piece.category]}
        </Link>
      </nav>

      <div className="grid gap-10 md:grid-cols-12 md:gap-6">
        {/* Phones: swipeable gallery with a peek of the next photo. Desktop: stacked. */}
        <div className="-mx-5 flex snap-x snap-mandatory gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-8 sm:px-8 md:col-span-7 md:mx-0 md:grid md:gap-3 md:overflow-visible md:px-0">
          {piece.images.length > 0 ? (
            piece.images.map((image, i) => (
              <div key={image.url} className={`shrink-0 snap-center md:w-auto ${piece.images.length > 1 ? "w-[86%]" : "w-full"}`}>
                <PieceImage image={image} priority={i === 0} sizes="(min-width: 768px) 55vw, 86vw" natural />
              </div>
            ))
          ) : (
            <PieceImage sizes="100vw" label={piece.designer} />
          )}
        </div>

        <div className="md:sticky md:top-28 md:col-span-4 md:col-start-9 md:self-start">
          <p className="eyebrow">
            {[t.categories[piece.category], decadeLabel(piece.decade, lang)].filter(Boolean).join(" · ")}
          </p>
          <h1 className="display-sm mt-5 !text-[clamp(1.75rem,1.4rem+1.1vw,2.5rem)]">{piece.title}</h1>
          <div className="mt-6 flex items-center justify-between gap-4 border-y border-line py-3">
            <p className="text-[1.125rem] tracking-[0.02em]">
              {piece.saleStatus === "sold" ? t.status.sold : <Price price={piece.price} />}
            </p>
            <div className="flex items-center gap-4">
              <span className="label hidden text-[0.6875rem] text-muted sm:inline">
                {t.piece.oneOfOne} · {t.status[piece.saleStatus]}
              </span>
              {piece.saleStatus !== "sold" && (
                <CurrencySwitcher />
              )}
            </div>
          </div>
          <PriceNote className="mt-2 text-[0.8125rem] leading-snug text-muted" />

          <div className="mt-7">
            <PurchaseAction
              id="primary-cta"
              handle={piece.handle}
              title={piece.title}
              status={piece.saleStatus}
              sku={piece.id.toUpperCase()}
              price={piece.price}
              image={piece.images[0] && { url: piece.images[0].url, alt: piece.images[0].alt }}
            />
          </div>

          {piece.saleStatus === "available" && (
            <StickyInquiry
              targetId="primary-cta"
              handle={piece.handle}
              title={piece.title}
              sku={piece.id.toUpperCase()}
              image={piece.images[0] && { url: piece.images[0].url, alt: piece.images[0].alt }}
              label={piece.designer || t.categories[piece.category]}
              price={piece.price}
            />
          )}

          <ul className="label mt-5 grid grid-cols-3 border-y border-line text-center text-[0.75rem] leading-snug text-muted">
            {t.piece.trust.map((label, i) => (
              <li key={label} className={`flex items-center justify-center px-2 py-3 ${i ? "border-l border-line" : ""}`}>
                {label}
              </li>
            ))}
          </ul>

          <div
            className="mt-8 space-y-4 text-[0.9375rem] leading-relaxed text-ink/80"
            dangerouslySetInnerHTML={{ __html: piece.descriptionHtml }}
          />

          <div className="mt-10">
            <p className="eyebrow mb-4">{t.piece.details}</p>
            <Details piece={piece} lang={lang} t={t} />
          </div>

          <p className="mt-6 text-sm text-muted">
            {t.piece.questions}{" "}
            <Link href={localePath(lang, "/help")} className="link-underline">
              {t.piece.help}
            </Link>
            .
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-28 border-t border-line pt-16">
          <p data-reveal className="eyebrow mb-4">
            {t.piece.sameSignature}
          </p>
          <h2 data-reveal className="display-md mb-12">
            {t.piece.moreFrom} <span className="accent">{piece.designer}</span>
          </h2>
          <PieceGrid pieces={related} />
        </section>
      )}
    </>
  );
}

export default function PiecePage(props: PageProps<"/[lang]/pieces/[handle]">) {
  return (
    <div className="container-site pt-6 md:pt-12">
      <ScrollToTop />
      <Suspense
        fallback={
          // Full-height quiet paper while the piece loads: the footer never peeks in
          // before the piece (Jair, 28 nov 2026: "que me lleve directo al producto").
          <PiecePending />
        }
      >
        <PieceContent {...props} />
      </Suspense>
    </div>
  );
}
