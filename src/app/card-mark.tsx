import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { profile } from '@/content';
import { BRAND } from '@/lib/brand';
import { iconAt, showsInitials } from '@/lib/icons';
import { smallerPngResponse } from '@/lib/png';
import { initialsOf } from '@/lib/preview';

/**
 * The card mark as an icon: the header's lime card with the initials, tilted over a
 * white one, on the felt. Drawn at build time from the brand colours and the display
 * font, like the link preview (src/app/og.png/route.tsx), by one route per size.
 *
 * The geometry is the header's (`.mark` in globals.css: a 32×34 box, 22×30 cards),
 * scaled to the icon, without the initials at 16px (see showsInitials). A tab icon is a rounded tile, so it reads on light and dark tab
 * strips; the iPhone's is a full square, as iOS rounds it.
 */
export async function cardMarkIcon(path: string) {
  const icon = iconAt(path);
  const { size, kind } = icon;
  const display900 = await readFile(
    join(
      process.cwd(),
      'node_modules/@fontsource/big-shoulders/files/big-shoulders-latin-900-normal.woff',
    ),
  );
  // The mark fills 70% of the tile's height, as the header's fills its row; in a tab
  // icon it fills more, so the initials stay readable at 32px.
  const k = (size * (size <= 32 ? 0.86 : 0.7)) / 34;
  const card = { width: 22 * k, height: 30 * k, borderRadius: 5 * k };

  return smallerPngResponse(
    new ImageResponse(
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: BRAND.felt,
          borderRadius: kind === 'apple' ? 0 : size * 0.22,
        }}
      >
        <div style={{ display: 'flex', position: 'relative', width: 32 * k, height: 34 * k }}>
          <div
            style={{
              ...card,
              position: 'absolute',
              top: 2 * k,
              right: 0,
              background: BRAND.card,
              transform: 'rotate(10deg)',
            }}
          />
          <div
            style={{
              ...card,
              position: 'absolute',
              top: 2 * k,
              left: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: BRAND.lime,
              color: BRAND.onLime,
              fontFamily: 'Big Shoulders',
              fontWeight: 900,
              fontSize: 13 * k,
              transform: 'rotate(-6deg)',
            }}
          >
            {showsInitials(icon) ? initialsOf(profile.name) : null}
          </div>
        </div>
      </div>,
      {
        width: size,
        height: size,
        fonts: [{ name: 'Big Shoulders', data: display900, weight: 900, style: 'normal' }],
      },
    ),
  );
}
