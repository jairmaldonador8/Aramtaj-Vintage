import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { HighlightsExplorer } from "@/components/highlights-explorer";
import { SigningMark } from "@/components/signature-mark";
import { WinterEdit } from "@/components/winter-edit";
import { HeroVideo } from "@/components/hero-video";
import { LaunchList } from "@/components/launch-list";
import { listPieces, type Piece } from "@/lib/catalog";
import { editorial, imageOf } from "@/lib/editorial";
import { localePath, type Lang } from "@/lib/i18n";
import { toLite } from "@/lib/nav-data";
import { getI18n } from "@/lib/locale-server";
import { site } from "@/lib/site";
import { getInstagramFeed, STORIES_URL } from "@/lib/instagram";
import { InstagramFeed, InstagramIcon } from "@/components/instagram-feed";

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
/** Art-directed by aspect ratio: the wide shot in landscape, the tall one in portrait. */
function HeroPicture({ lang }: { lang: Lang }) {
  // The film's own first frames, so the hero looks like the video from the first paint.
  const common = { alt: editorial.heroFilmWide.alt[lang], sizes: "100vw", priority: true, quality: 85 };
  const {
    props: { srcSet: wide },
  } = getImageProps({ ...common, ...imageOf(editorial.heroFilmWide) });
  const {
    props: { srcSet: tall, ...rest },
  } = getImageProps({ ...common, ...imageOf(editorial.heroFilmTall) });
  return (
    <picture>
      <source media="(min-aspect-ratio: 11/10)" srcSet={wide} />
      <img
        {...rest}
        srcSet={tall}
        alt={editorial.heroFilmWide.alt[lang]}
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
export default async function HomePage() {
  const { lang, t } = await getI18n();
  const h = t.home;
  const all = await listPieces({}, lang);
  const available = all.filter((p) => p.saleStatus !== "sold");
  const byHandle = (hd: string) => available.find((p) => p.handle === hd);
  const winter = WINTER_HANDLES.map(byHandle).filter((p): p is Piece => Boolean(p));
  // The rail carries the four festive pieces plus four more (two views first, for the hover swap).
  const rest = available.filter((p) => !WINTER_HANDLES.includes(p.handle));
  const winterRail = [...winter, ...[...rest].sort((a, b) => Number(!!b.images[1]) - Number(!!a.images[1])).slice(0, 4)];

  // The highlights: the sharpest photographs (her high-resolution shots), outside the festive rail.
  const railHandles = new Set(winterRail.map((p) => p.handle));
  const highlights = available
    .filter((p) => !railHandles.has(p.handle) && p.images[0])
    .sort((a, b) => b.images[0].width - a.images[0].width)
    .slice(0, 8);

  // Instagram band: six of her real photos (pieces with more views first).
  const feed = await getInstagramFeed();
  const gram = [...available].filter((p) => p.images[0]).sort((a, b) => b.images.length - a.images.length).slice(0, 6);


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
          <HeroVideo wide="/editorial/hero-film-wide.mp4?v=2" tall="/editorial/hero-film-tall.mp4?v=2" />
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
          className="zoom-out relative z-10 flex h-[100svh] min-h-[34rem] items-end justify-center overflow-hidden bg-onyx text-paper"
        >
          <WinterPicture lang={lang} />
          {/* The bar stays clear over the curtain too (white logo, as over the film) */}
          <div aria-hidden className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black/40 to-transparent" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-black/55 to-transparent" />
          {/* The isotipo signs itself (loader animation), centred: true centre on wide
              screens; on phones the upper velvet, clear of the earrings. */}
          <SigningMark
            uid="winter"
            className="absolute top-[30%] left-1/2 w-16 -translate-x-1/2 -translate-y-1/2 text-paper md:top-1/2 md:w-20"
          />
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

      {/* 2 · Christmas in vintage: the festive rail (gold by default, ?tone=white to compare) */}
      {winterRail.length > 0 && (
        <WinterEdit
          pieces={winterRail.map(toLite)}
          lead={{ src: editorial.editBand.src, alt: editorial.editBand.alt[lang] }}
          ctaHref={localePath(lang, "/shop")}
        />
      )}

      {/* 3 · The highlights: split block (Van Cleef reference), small carousel left, her photo right */}
      {highlights.length > 0 && (
        <HighlightsExplorer
          pieces={highlights.map(toLite)}
          photo={{ src: editorial.heroTall.src, alt: editorial.heroTall.alt[lang] }}
        />
      )}

      {/* 3 · Statement: Aram's words, centred, with the house facts on one aligned rule */}
      <section className="section-y text-center">
        <div className="container-site">
          <p data-reveal className="eyebrow">
            {h.manifestoEyebrow}
          </p>
          <p data-reveal className="words-reveal display-lg mx-auto mt-8 max-w-[20ch]" aria-label={h.rareLine}>
            {h.rareLine.split(" ").map((w, i) => (
              <span key={i} aria-hidden>
                <span className="wr-word">
                  <span style={{ ["--w" as string]: i }}>{w}</span>
                </span>{" "}
              </span>
            ))}
          </p>
          <SigningMark uid="statement" className="mx-auto mt-10 w-9 text-bronze" />
          <ul data-reveal style={{ ["--i" as string]: 2 }} className="facts-line mx-auto mt-12 max-w-4xl">
            {h.facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6 · Meet Aram: an editorial split (photo left, her words right), captioned like a maison campaign */}
      <section aria-labelledby="meet-title" className="grid lg:grid-cols-2">
        <Link
          href={localePath(lang, "/about")}
          className="zoom-out group relative block aspect-[4/5] min-w-0 overflow-hidden bg-sand lg:aspect-auto lg:min-h-[min(100svh,58rem)]"
        >
          <Image src={editorial.aram.src} alt={editorial.aram.alt[lang]} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-top" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 pb-9 text-center text-paper md:pb-12">
            <p className="caption-lg">{h.meetEyebrow}</p>
            <span className="caption-link mt-4 inline-block">{h.readStory}</span>
          </div>
        </Link>
        <div data-reveal className="flex min-w-0 flex-col items-center justify-center px-8 py-16 text-center md:py-24 lg:px-16">
          <p className="label text-[0.625rem] text-muted">{h.meetEyebrow}</p>
          <h2 id="meet-title" className="display-lg mt-6 max-w-[14ch]">
            {join(h.meetTitle)}
          </h2>
          <p className="lede mt-7 max-w-md text-ink/75">{h.meetBody}</p>
          <SigningMark uid="meet" className="mt-10 w-8 text-bronze" />
          <Link href={localePath(lang, "/about")} className="link-line mt-8">
            {h.readStory}
          </Link>
        </div>
      </section>

      {/* 9 · The house promise (28 nov 2026, Jair: fashion-house minimal, no heading, no rules).
          Her quote ("For the women who collect memories…") was removed here: Meet Aram flows straight into it. */}
      <section aria-label={h.whyEyebrow} className="section-y">
        <ul className="container-site grid max-w-6xl gap-y-12 text-center sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-4">
          {h.trust.map((item, i) => (
            <li key={item.title} data-reveal style={{ ["--i" as string]: i }}>
              <h3 className="house-caption font-semibold">{item.title}</h3>
              <p className="mx-auto mt-3 max-w-[30ch] text-[0.8125rem] leading-[1.65] text-muted">{item.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* 10 · Instagram */}
      <section className="bg-sand section-y">
        <div data-reveal className="container-site text-center">
          <p className="eyebrow">{h.instagramEyebrow}</p>
          <h2 className="display-md mt-4">{join(h.instagramTitle)}</h2>
          <p className="mx-auto mt-6 max-w-md text-[0.9375rem] leading-relaxed text-muted">{h.instagramBody}</p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a href={STORIES_URL(site.instagram)} target="_blank" rel="noreferrer" className="stories-ring group">
              <span className="stories-ring-mark">
                <InstagramIcon className="size-5" />
              </span>
              <span className="text-left">
                <span className="block text-[0.75rem] font-medium tracking-[0.08em] uppercase">{h.watchStories}</span>
                {(feed?.activeStories ?? 0) > 0 && (
                  <span className="block text-[0.6875rem] text-velvet">{h.storiesLive}</span>
                )}
              </span>
            </a>
            <a href={site.instagram} target="_blank" rel="noreferrer" className="btn-outline">
              {h.followInstagram}
            </a>
          </div>
        </div>
        {feed && feed.posts.length > 0 ? (
          <InstagramFeed
            posts={feed.posts}
            labels={{ open: h.gramOpen, reel: h.gramReel, video: h.gramVideo, carousel: h.gramCarousel }}
          />
        ) : gram.length > 0 && (
          <ul className="container-site mt-14 grid grid-cols-3 gap-2 md:grid-cols-6 md:gap-3">
            {gram.map((p, i) => (
              <li key={p.id} data-reveal="image" style={{ ["--i" as string]: i }}>
                <a href={site.instagram} target="_blank" rel="noreferrer" className="group gram-tile relative block aspect-square overflow-hidden bg-cream">
                  <span className="zoom-frame absolute inset-0 block">
                    <Image src={(p.images[1] ?? p.images[0]).url} alt={p.images[0].alt} fill sizes="(min-width: 768px) 16vw, 33vw" className="object-cover" />
                  </span>
                  <span aria-hidden className="gram-veil">
                    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.2">
                      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.3" cy="6.7" r="0.8" fill="currentColor" />
                    </svg>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 11 · The Circle */}
      <div className="-mb-28">
        <LaunchList source="home" />
      </div>
    </>
  );
}
