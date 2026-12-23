import Image from 'next/image';
import { asset } from '@/lib/paths';
import { SmartLink } from './SmartLink';

/**
 * Google Play's official badge, as on the Vaultie Trades invite page. Google asks for
 * it, unchanged, wherever a link drives downloads, and allows the Play logo nowhere
 * else. Shown 56px tall (at least 28px) with a quarter of its height clear around it.
 *
 * The clear space is the link's padding. A negative margin on the left and bottom moves
 * that padding into the card's empty margin, so the badge itself lines up with the text
 * above it while nothing else comes within the clear space.
 */
export function PlayBadge({ href }: { href: string }) {
  return (
    <SmartLink href={href} className="press -mb-3.5 -ml-3.5 inline-block self-start p-3.5">
      <Image
        src={asset('/images/google-play-badge.png')}
        alt="Get it on Google Play"
        width={189}
        height={56}
        loading="lazy"
        unoptimized
      />
    </SmartLink>
  );
}
