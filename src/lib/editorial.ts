import type { Lang } from "@/lib/i18n";

/**
 * Editorial imagery used outside the catalog (hero, Edit band, About).
 * All of it is Aram's own photography from her Drive (nov 2026), exported at
 * web size without EXIF/GPS. One exception, asked for by Jair (27 nov 2026):
 * the Winter Season curtain uses a Higgsfield-generated velvet set with NO
 * jewelry in it; the earrings on it are the real vb-e006 photo, cut out with an
 * alpha mask only (pixels untouched). Recipe: media/winter-campaign/compose.py.
 */
interface EditorialImage {
  src: string;
  width: number;
  height: number;
  alt: Record<Lang, string>;
}

export const editorial = {
  // Hero: her professional session ("Homepage website Pictures").
  heroWide: {
    src: "/editorial/hero-wide.jpg",
    width: 2560,
    height: 1440,
    alt: {
      en: "Vintage gold-tone and crystal link necklace worn with a white blouse",
      es: "Collar vintage de eslabones en tono dorado con cristales, puesto con una blusa blanca",
    },
  },
  // First frame of each hero film (ffmpeg, untouched): painted at once under the
  // video so the film appears to start instantly and takes over seamlessly.
  heroFilmWide: {
    src: "/editorial/hero-film-wide.jpg",
    width: 1920,
    height: 1080,
    alt: {
      en: "Vintage gold-tone and crystal link necklace, worn",
      es: "Collar vintage de eslabones en tono dorado con cristales, puesto",
    },
  },
  heroFilmTall: {
    src: "/editorial/hero-film-tall.jpg",
    width: 1080,
    height: 1920,
    alt: {
      en: "Vintage gold-tone and crystal link necklace, worn",
      es: "Collar vintage de eslabones en tono dorado con cristales, puesto",
    },
  },
  heroTall: {
    src: "/editorial/hero-tall.jpg",
    width: 1440,
    height: 2560,
    alt: {
      en: "Elizabeth Taylor for Avon cabochon earrings and pendant necklace, worn",
      es: "Aretes y collar con dije de cabujón Elizabeth Taylor for Avon, puestos",
    },
  },
  // "The current Edit" band (only shown when an Edit exists): IMG_1062 from her Drive (chosen nov 2026).
  editBand: {
    src: "/editorial/edit-band.jpg",
    width: 2400,
    height: 1600,
    alt: {
      en: "Vintage gold-tone necklaces, bracelets and clip earrings laid out in a jewelry box",
      es: "Collares, pulseras y aretes de clip vintage en tono dorado dentro de un joyero",
    },
  },
  // Winter Season curtain (home): generated set + real piece (see note above).
  winterWide: {
    src: "/editorial/winter-wide.jpg",
    width: 2560,
    height: 1440,
    alt: {
      en: "Kenneth Jay Lane cream enamel and green crystal clip earrings on red velvet, with fir and gold baubles",
      es: "Aretes de clip Kenneth Jay Lane de esmalte crema y cristal verde sobre terciopelo rojo, con pino y esferas doradas",
    },
  },
  winterTall: {
    src: "/editorial/winter-tall.jpg",
    width: 1440,
    height: 2560,
    alt: {
      en: "Kenneth Jay Lane cream enamel and green crystal clip earrings on red velvet, with fir and gold baubles",
      es: "Aretes de clip Kenneth Jay Lane de esmalte crema y cristal verde sobre terciopelo rojo, con pino y esferas doradas",
    },
  },
  // About page + home "Meet Aram": IMG_7056, her Media folder (chosen by Arturo, nov 2026).
  aram: {
    src: "/editorial/aram.jpg",
    width: 1200,
    height: 1600,
    alt: {
      en: "Aram Taj wearing a vintage pearl choker and pearl earrings",
      es: "Aram Taj con una gargantilla de perlas vintage y aretes de perla",
    },
  },
  // Lookbook: Aram's own campaign photos (her Drive, "Homepage website Pictures"; via the static landing), 28 nov 2026.
  look01: {
    src: "/editorial/lookbook/look-01.webp",
    width: 1200,
    height: 1800,
    alt: {
      en: "Vintage gold-tone chain necklace with a turquoise cabochon, worn with a white top",
      es: "Collar vintage de cadena dorada con cabujón turquesa, puesto con una blusa blanca",
    },
  },
  look02: {
    src: "/editorial/lookbook/look-02.webp",
    width: 1200,
    height: 1800,
    alt: {
      en: "Vintage cream cabochon bangle with crystal details, worn on the wrist",
      es: "Brazalete vintage de cabujones crema con detalles de cristal, puesto en la muñeca",
    },
  },
  look03: {
    src: "/editorial/lookbook/look-03.webp",
    width: 1200,
    height: 1800,
    alt: {
      en: "Vintage pearl torsade necklace and pearl clip earrings, worn",
      es: "Collar torsade de perlas y aretes de perla vintage, puestos",
    },
  },
  look04: {
    src: "/editorial/lookbook/look-04.webp",
    width: 1200,
    height: 1800,
    alt: {
      en: "Vintage gold-tone leaping panther brooch on a cream jacket",
      es: "Broche vintage de pantera en tono dorado sobre un saco crema",
    },
  },
  look05: {
    src: "/editorial/lookbook/look-05.webp",
    width: 1200,
    height: 1800,
    alt: {
      en: "Vintage turquoise drop earrings and gold-tone chain necklace, worn",
      es: "Aretes colgantes turquesa y collar de cadena dorada vintage, puestos",
    },
  },
  look06: {
    src: "/editorial/lookbook/look-06.webp",
    width: 1200,
    height: 1800,
    alt: {
      en: "Vintage gold-tone link bracelet with faux pearls, worn",
      es: "Pulsera vintage de eslabones dorados con perlas de imitación, puesta",
    },
  },
  look07: {
    src: "/editorial/lookbook/look-07.webp",
    width: 1200,
    height: 1800,
    alt: {
      en: "Vintage crystal link collar necklace, worn",
      es: "Collar vintage de eslabones con cristales, puesto",
    },
  },
  look08: {
    src: "/editorial/lookbook/look-08.webp",
    width: 1200,
    height: 1800,
    alt: {
      en: "A stack of vintage gold-tone bangles with crystals and pearls, worn",
      es: "Varios brazaletes vintage dorados con cristales y perlas, puestos",
    },
  },
} satisfies Record<string, EditorialImage>;

/** The image fields only (for next/image `getImageProps`, which takes `alt` separately). */
export function imageOf({ src, width, height }: EditorialImage) {
  return { src, width, height };
}
