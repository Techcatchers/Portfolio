import Image from 'next/image';
import { asset } from '@/lib/paths';

/**
 * Google Play's official badge, as on the Vaultie Trades invite page. Google asks for
 * it, unchanged, wherever a link drives downloads, and allows the Play logo nowhere
 * else. Shown 56px tall (at least 28px) with a quarter of its height clear around it.
 */
export function PlayBadge({ href }: { href: string }) {
  return (
    <a href={href} className="press inline-block self-start p-3.5">
      <Image
        src={asset('/images/google-play-badge.png')}
        alt="Get it on Google Play"
        width={189}
        height={56}
        loading="lazy"
        unoptimized
      />
    </a>
  );
}
