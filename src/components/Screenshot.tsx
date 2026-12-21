import Image from 'next/image';
import { webpSrcSet } from '@/lib/images';
import { asset } from '@/lib/paths';

/**
 * A still of the work, for a card without a demo: the same 16:9 frame as a demo's
 * poster, so a row of cards lines up, but with nothing to press.
 */
export function Screenshot({
  src,
  alt,
  sizes,
}: {
  src: string;
  alt: string;
  /** How wide it shows, for picking a WebP copy (the `sizes` attribute). */
  sizes: string;
}) {
  return (
    <div className="shot">
      <picture className="contents">
        <source type="image/webp" srcSet={webpSrcSet(src)} sizes={sizes} />
        <Image
          src={asset(src)}
          alt={alt}
          width={1280}
          height={720}
          sizes={sizes}
          loading="lazy"
          unoptimized
        />
      </picture>
    </div>
  );
}
