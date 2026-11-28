import Image from "next/image";
import type { PieceImage as PieceImageType } from "@/lib/catalog/types";

/**
 * Product photo in the house frame: every piece sits in the same square, on the
 * same grid, so rows line up edge to edge. The photo is Aram's original (no
 * retouching); a second view crossfades in on hover-capable devices.
 * `natural` (piece page) shows the whole photo at its own proportions instead.
 */
export function PieceImage({
  image,
  hoverImage,
  sizes,
  priority,
  label,
  natural,
}: {
  image?: PieceImageType;
  hoverImage?: PieceImageType;
  sizes: string;
  priority?: boolean;
  label?: string;
  natural?: boolean;
  /** @deprecated the loupe was retired with the custom cursor. */
  zoom?: boolean;
}) {
  if (!image) {
    return (
      <div className="flex aspect-square w-full items-center justify-center bg-sand">
        <span className="eyebrow px-4 text-center">{label ?? "Photo coming soon"}</span>
      </div>
    );
  }
  if (natural) {
    return (
      <div className="piece-media relative w-full overflow-hidden bg-sand">
        <Image
          src={image.url}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes={sizes}
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
          className="block h-auto w-full"
        />
      </div>
    );
  }
  return (
    <div className="piece-media relative aspect-square w-full overflow-hidden bg-sand">
      <Image
        src={image.url}
        alt={image.alt}
        fill
        sizes={sizes}
        priority={priority}
        fetchPriority={priority ? "high" : undefined}
        className="object-cover"
      />
      {hoverImage && (
        <Image
          src={hoverImage.url}
          alt=""
          aria-hidden
          fill
          sizes={sizes}
          className="hidden object-cover opacity-0 group-hover:opacity-100 [@media(hover:hover)]:block"
        />
      )}
    </div>
  );
}
