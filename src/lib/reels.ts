import type { Lang } from "@/lib/i18n";
import type { Reel } from "@/components/reels-rail";

/**
 * Hand-picked clips from Aram's own footage (Drive "Homepage website Pictures"),
 * shown in the home's "Available in Stories" band until the live Instagram feed is
 * connected (INSTAGRAM_ACCESS_TOKEN). Real footage, no AI: trim, 540×960 crop, the
 * hero film's light grade and a 0.5 s crossfade so each one loops without a jump.
 * Rebuild: media/reels/build.sh.
 */
const REELS: { id: string; en: string; es: string }[] = [
  { id: "reel-choker", en: "Gold and crystal choker with cocktail rings", es: "Gargantilla dorada con cristales y anillos de cóctel" },
  { id: "reel-gold-table", en: "Signed gold pieces on Aram’s table", es: "Piezas firmadas en dorado sobre la mesa de Aram" },
  { id: "reel-pearl-choker", en: "Pearl choker in evening light", es: "Gargantilla de perlas con luz de noche" },
  { id: "reel-venice", en: "A gold collar found in Venice", es: "Un collar dorado encontrado en Venecia" },
  { id: "reel-pearl-torsade", en: "Pearl torsade necklace", es: "Collar torsade de perlas" },
  { id: "reel-earring", en: "Statement earring and gold collar", es: "Arete statement y collar dorado" },
];

export const reelsFor = (lang: Lang): Reel[] =>
  REELS.map((r) => ({ id: r.id, video: `/reels/${r.id}.mp4`, poster: `/reels/${r.id}.jpg`, label: lang === "es" ? r.es : r.en }));
