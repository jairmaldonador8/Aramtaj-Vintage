import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { IsotipoMark } from "@/components/brand";
import { HeroVideo } from "@/components/hero-video";
import { LaunchList } from "@/components/launch-list";
import { GRID, PieceCard } from "@/components/piece-card";
import { getFacets, listPieces, type Piece } from "@/lib/catalog";
import { editorial, imageOf } from "@/lib/editorial";
import { localePath, type Lang } from "@/lib/i18n";
import { getI18n } from "@/lib/locale-server";
import { CATEGORY_ORDER, site, slugify, whatsappLink } from "@/lib/site";

/*
 * Home — Maison rebrand (27 nov 2026).
 * Aram's brief: original photos only, everything aligned, more Chanel / Louis
 * Vuitton than "website template". One serif voice, square frames on a single
 * 12-column grid, generous white, and motion paced by hand (slow reveals,
 * a pen line under her words). Every photo here is hers; no AI imagery.
 */

/** Festive, statement-first pieces for the Winter Season (real handles). */
const WINTER_HANDLES = [
  "1980s-green-enamel-rhinestone-statement-choker",
  "elizabeth-taylor-for-avon-taylored-style-cabochon-pendant-necklace-earrings",
  "joan-rivers-double-strand-faux-pearl-necklace-emerald-glass-clasp",
  "st-john-hammered-gold-tone-pave-brooch",
];
/** Cover per category tile (real handles); falls back to the category's sharpest photo. */
const CATEGORY_COVERS: Record<string, string> = {
  necklaces: "joan-rivers-double-strand-faux-pearl-necklace-emerald-glass-clasp",
  earrings: "st-john-textured-gold-tone-pave-door-knocker-clip-earrings",
  bracelets: "joan-rivers-classics-brown-black-enamel-hinged-bangles-set",
  rings: "ruby-red-square-rhinestone-cocktail-ring",
  brooches: "ivana-iridescent-faux-pearl-flower-brooch",
};

/** A hand-drawn ink line (pathLength=1 so the stroke can write itself). */
function Pen({ className = "", now = false }: { className?: string; now?: boolean }) {
  return (
    <svg viewBox="0 0 220 14" fill="none" aria-hidden className={`${now ? "pen-now" : "pen"} ${className}`}>
      <path
        d="M2 9.5c18-3.6 40-6.4 62-6.8 20-.4 34 2.6 52 3.4 26 1.2 56-1.8 102-3.6"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        pathLength={1}
      />
    </svg>
  );
}

/** Art-directed by aspect ratio: the wide shot in landscape, the tall one in portrait. */
function HeroPicture({ lang }: { lang: Lang }) {
  const common = { alt: editorial.heroWide.alt[lang], sizes: "100vw", priority: true, quality: 85 };
  const {
    props: { srcSet: wide },
  } = getImageProps({ ...common, ...imageOf(editorial.heroWide) });
  const {
    props: { srcSet: tall, ...rest },
  } = getImageProps({ ...common, ...imageOf(editorial.heroTall) });
  return (
    <picture>
      <source media="(min-aspect-ratio: 11/10)" srcSet={wide} />
      <img
        {...rest}
        srcSet={tall}
        alt={editorial.heroWide.alt[lang]}
        fetchPriority="high"
        className="hero-img absolute inset-0 size-full object-cover"
      />
    </picture>
  );
}

/** The Winter Season curtain: generated velvet set + the real vb-e006 earrings (editorial.ts). */
function WinterPicture({ lang }: { lang: Lang }) {
  const common = { alt: editorial.winterWide.alt[lang], sizes: "100vw", quality: 82 };
  const {
    props: { srcSet: wide },
  } = getImageProps({ ...common, ...imageOf(editorial.winterWide) });
  const {
    props: { srcSet: tall, ...rest },
  } = getImageProps({ ...common, ...imageOf(editorial.winterTall) });
  return (
    <picture>
      <source media="(min-aspect-ratio: 11/10)" srcSet={wide} />
      <img {...rest} srcSet={tall} alt={editorial.winterWide.alt[lang]} className="absolute inset-0 size-full object-cover" />
    </picture>
  );
}

/** Section opening: eyebrow + title on the left, an optional link aligned to the same baseline on the right. */
function SectionHead({
  id,
  eyebrow,
  title,
  link,
}: {
  id: string;
  eyebrow: string;
  title: string;
  link?: { href: string; label: string };
}) {
  return (
    <div data-reveal className="mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="display-md mt-4">
          {title}
        </h2>
      </div>
      {link && (
        <Link href={link.href} className="link-line self-start md:self-auto">
          {link.label}
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const { lang, t } = await getI18n();
  const h = t.home;
  const [all, facets] = await Promise.all([listPieces({}, lang), getFacets()]);
  const available = all.filter((p) => p.saleStatus !== "sold");
  const byHandle = (hd: string) => available.find((p) => p.handle === hd);
  const winter = WINTER_HANDLES.map(byHandle).filter((p): p is Piece => Boolean(p));
  const newIn = available.filter((p) => !WINTER_HANDLES.includes(p.handle)).slice(0, 8);

  const sharpest = (list: Piece[]) => [...list].filter((p) => p.images[0]).sort((a, b) => b.images[0].width - a.images[0].width)[0];
  const categories = CATEGORY_ORDER.filter((c) => facets.categories.includes(c)).map((category) => {
    const pool = available.filter((p) => p.category === category);
    const piece = pool.find((p) => p.handle === CATEGORY_COVERS[category] && p.images[0]) ?? sharpest(pool);
    return { category, image: piece?.images[0], total: pool.length };
  });

  const piecesBy = (d: string) => available.filter((p) => p.designer === d).length;
  const designers = [...facets.designers]
    .filter((d) => piecesBy(d) > 0)
    .sort((a, b) => piecesBy(b) - piecesBy(a) || a.localeCompare(b))
    .slice(0, 8);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${site.url}/#org`, name: site.name, url: site.url, logo: `${site.url}/icon.png`, sameAs: [site.instagram] },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        name: site.name,
        url: `${site.url}${localePath(lang)}`,
        inLanguage: lang === "es" ? "es-MX" : "en-US",
        publisher: { "@id": `${site.url}/#org` },
      },
    ],
  };
  const join = (pair: readonly string[]) => pair.join(" ");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/*
        1 · Hero + Winter curtain (27 nov 2026, fashion-house reference).
        The hero film is pinned (sticky) while the Winter Season photograph rises
        over it like a curtain. The ARAM TAJ wordmark over the film lives in the
        header (it shrinks into the bar on scroll, see SiteHeader).
      */}
      <div className="relative -mt-[var(--header-h)]">
        <section
          id="hero"
          className="sticky top-0 isolate flex h-[calc(100svh-var(--announce-h))] min-h-[34rem] items-end justify-center overflow-hidden bg-onyx text-paper"
        >
          <HeroPicture lang={lang} />
          <HeroVideo wide="/editorial/hero-film-wide.mp4" tall="/editorial/hero-film-tall.mp4" />
          <div aria-hidden className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black/45 to-transparent" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-black/55 to-transparent" />
          <div className="relative pb-24 text-center md:pb-16">
            <h1 className="caption-lg hero-in">
              {h.heroTitle} {h.heroAccent}
            </h1>
            <Link href={localePath(lang, "/shop")} className="caption-link hero-in mt-5 inline-block" style={{ ["--i" as string]: 1 }}>
              {h.shopPieces}
            </Link>
          </div>
        </section>

        <section
          aria-labelledby="winter-curtain-title"
          data-header-solid
          className="relative z-10 flex h-[100svh] min-h-[34rem] items-end justify-center overflow-hidden bg-onyx text-paper"
        >
          <WinterPicture lang={lang} />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-black/55 to-transparent" />
          <IsotipoMark className="absolute top-[22%] left-1/2 w-16 -translate-x-1/2 text-paper/90 md:top-[18%] md:w-20" />
          <div data-reveal className="relative pb-20 text-center md:pb-16">
            <h2 id="winter-curtain-title" className="caption-lg">
              {h.winterEyebrow}
            </h2>
            <a href="#winter" className="caption-link mt-5 inline-block">
              {h.winterDiscover}
            </a>
          </div>
        </section>
      </div>

      {/* 2 · The Winter Season pieces: where "Discover" lands */}
      {winter.length > 0 && (
        <section id="winter" aria-labelledby="winter-title" className="scroll-mt-[var(--header-h)] bg-sand section-y">
          <div className="container-site grid gap-12 lg:grid-cols-12 lg:gap-6">
            <div className="lg:col-span-6">
              <div data-reveal="image" className="relative aspect-[4/5] overflow-hidden bg-onyx lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
                <Image
                  src={editorial.editBand.src}
                  alt={editorial.editBand.alt[lang]}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-5 lg:col-start-8">
              <div data-reveal>
                <p className="eyebrow">{h.winterEyebrow}</p>
                <h2 id="winter-title" className="display-lg mt-5">
                  {join(h.winterTitle)}
                </h2>
                <Pen className="mt-3 w-44 text-velvet" />
                <p className="lede mt-6 max-w-md text-ink/80">{h.winterBody}</p>
                <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                  <Link href={localePath(lang, "/shop/necklaces")} className="btn-primary">
                    {h.winterCta}
                  </Link>
                </div>
                <p className="mt-6 max-w-sm text-[0.875rem] text-muted">
                  <a href={whatsappLink(t.whatsapp.general)} target="_blank" rel="noreferrer" className="link-underline">
                    {h.winterGift}
                  </a>
                </p>
              </div>
              <ul className="mt-14 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5">
                {winter.map((piece, i) => (
                  <li key={piece.id} data-reveal style={{ ["--i" as string]: i % 2 }}>
                    <PieceCard piece={piece} sizes="(min-width: 1024px) 20vw, 50vw" />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* 3 · Statement: Aram's words, centred, with the house facts on one aligned rule */}
      <section className="section-y text-center">
        <div className="container-site">
          <p data-reveal className="eyebrow">
            {h.manifestoEyebrow}
          </p>
          <p data-reveal style={{ ["--i" as string]: 1 }} className="display-md mx-auto mt-8 max-w-[22ch]">
            {h.rareLine}
          </p>
          <ul data-reveal style={{ ["--i" as string]: 2 }} className="mx-auto mt-14 grid max-w-4xl grid-cols-2 border-y border-line md:grid-cols-4">
            {h.facts.map((f, i) => (
              <li
                key={f}
                className={`label flex min-h-16 items-center justify-center px-3 py-4 text-[0.6875rem] text-muted ${
                  i % 2 ? "border-l border-line" : ""
                } ${i > 0 ? "md:border-l" : ""} ${i > 1 ? "border-t border-line md:border-t-0" : ""}`}
              >
                {f}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4 · New in */}
      {newIn.length > 0 && (
        <section aria-labelledby="newin-title" className="pb-[clamp(4.5rem,2.5rem+5vw,8.5rem)]">
          <div className="container-site">
            <SectionHead
              id="newin-title"
              eyebrow={h.newInEyebrow}
              title={join(h.newIn)}
              link={{ href: localePath(lang, "/shop"), label: h.viewAll }}
            />
            <ul className={GRID}>
              {newIn.map((piece, i) => (
                <li key={piece.id} data-reveal style={{ ["--i" as string]: i % 4 }}>
                  <PieceCard piece={piece} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 5 · Categories: five equal square frames on one row */}
      {categories.length > 0 && (
        <section aria-labelledby="cats-title" className="section-y">
          <div className="container-site">
            <SectionHead id="cats-title" eyebrow={h.categoriesEyebrow} title={join(h.byCategory)} />
            <ul className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-5 lg:gap-x-6">
              {categories.map(({ category, image, total }, i) => (
                <li key={category} data-reveal style={{ ["--i" as string]: i }} className={i === 0 ? "col-span-2 md:col-span-1" : ""}>
                  <Link href={localePath(lang, `/shop/${category}`)} className="group block">
                    <div className={`piece-media relative overflow-hidden bg-sand ${i === 0 ? "aspect-[2/1] md:aspect-square" : "aspect-square"}`}>
                      {image && (
                        <Image src={image.url} alt="" fill sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw" className="object-cover" />
                      )}
                    </div>
                    <div className="mt-4 flex items-baseline justify-between gap-3">
                      <h3 className="display-sm !text-[1.375rem]">
                        <span className="card-title">{t.categories[category]}</span>
                      </h3>
                      <span className="text-[0.75rem] tracking-[0.08em] text-muted tabular-nums">{total}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 6 · Meet Aram: portrait and her words, on the same 12-column grid */}
      <section aria-labelledby="meet-title" className="border-t border-line section-y">
        <div className="container-site grid items-center gap-12 lg:grid-cols-12 lg:gap-6">
          <div className="lg:order-2 lg:col-span-5 lg:col-start-8">
            <div data-reveal="image" className="relative aspect-[4/5] overflow-hidden bg-sand">
              <Image
                src={editorial.aram.src}
                alt={editorial.aram.alt[lang]}
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
          <div data-reveal className="lg:order-1 lg:col-span-5 lg:col-start-1">
            <p className="eyebrow">{h.meetEyebrow}</p>
            <h2 id="meet-title" className="display-lg mt-5">
              {join(h.meetTitle)}
            </h2>
            <p className="lede mt-8 max-w-md text-ink/80">{h.meetBody}</p>
            <Link href={localePath(lang, "/about")} className="link-line mt-10">
              {h.readStory}
            </Link>
          </div>
        </div>
      </section>

      {/* 7 · The houses: a typographic index, the way a maison lists its ateliers */}
      {designers.length > 0 && (
        <section aria-labelledby="designers-title" className="bg-onyx text-marfil section-y">
          <div className="container-site">
            <div data-reveal className="mb-12 grid gap-6 md:mb-16 md:grid-cols-12 md:items-end">
              <div className="md:col-span-6">
                <p className="eyebrow !text-marfil/55">{h.signatureFilter}</p>
                <h2 id="designers-title" className="display-md mt-4">
                  {join(h.byDesigner)}
                </h2>
              </div>
              <p className="text-[0.9375rem] leading-relaxed text-marfil/65 md:col-span-5 md:col-start-8">{h.designersBody}</p>
            </div>
            <ul className="grid border-t border-marfil/15 md:grid-cols-2">
              {designers.map((d, i) => (
                <li key={d} data-reveal style={{ ["--i" as string]: i % 2 }} className={`border-b border-marfil/15 ${i % 2 ? "md:border-l md:pl-8" : "md:pr-8"}`}>
                  <Link
                    href={`${localePath(lang, "/designers")}#${slugify(d)}`}
                    className="row-fx row-dark group flex items-baseline justify-between gap-6 py-6 text-marfil/85 md:py-7"
                  >
                    <span className="fx-shift display-sm">{d}</span>
                    <span className="text-[0.75rem] tracking-[0.12em] text-marfil/50 uppercase">{h.designersCount(piecesBy(d))}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={localePath(lang, "/designers")} data-reveal className="link-line mt-12 text-marfil">
              {h.viewAll}
            </Link>
          </div>
        </section>
      )}

      {/* 8 · Her line, written by hand */}
      <section className="section-y-lg text-center">
        <figure data-reveal className="container-site">
          <blockquote className="display-lg mx-auto max-w-[20ch] italic">“{h.manifesto}”</blockquote>
          <Pen className="mx-auto mt-6 w-48 text-velvet md:w-64" />
          <figcaption className="eyebrow mt-6">{h.manifestoBy}</figcaption>
        </figure>
      </section>

      {/* 9 · The house promise: four columns on one hairline */}
      <section aria-labelledby="why-title" className="border-t border-line section-y">
        <div className="container-site">
          <SectionHead id="why-title" eyebrow={h.whyEyebrow} title={join(h.whyTitle)} />
          <ul className="grid gap-y-10 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4">
            {h.trust.map((item, i) => (
              <li key={item.title} data-reveal style={{ ["--i" as string]: i }} className="border-t border-ink pt-6">
                <h3 className="label">{item.title}</h3>
                <p className="mt-4 max-w-xs text-[0.9375rem] leading-relaxed text-muted">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 10 · Instagram */}
      <section className="bg-sand section-y">
        <div data-reveal className="container-site text-center">
          <p className="eyebrow">{h.instagramEyebrow}</p>
          <h2 className="display-md mt-4">{join(h.instagramTitle)}</h2>
          <p className="mx-auto mt-6 max-w-md text-[0.9375rem] leading-relaxed text-muted">{h.instagramBody}</p>
          <a href={site.instagram} target="_blank" rel="noreferrer" className="btn-outline mt-10">
            {h.followInstagram}
          </a>
        </div>
      </section>

      {/* 11 · The Circle */}
      <div className="-mb-28">
        <LaunchList source="home" />
      </div>
    </>
  );
}
