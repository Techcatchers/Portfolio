import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { profile, publications } from '@/content';
import { BRAND } from '@/lib/brand';
import { smallerPngResponse } from '@/lib/png';
import { PREVIEW_IMAGE, previewFacts } from '@/lib/preview';

/**
 * The link preview (LinkedIn, WhatsApp, X, Slack, search results): the hero in one
 * picture, made at build time from the content files. Who, what and how long, the
 * headline, the paper, and the photo as a playing card with the three numbers. Same
 * lamp-lit felt, lime and fonts as the site.
 *
 * A route handler, not Next's Open Graph image file convention: a static export writes
 * that one without an extension, and GitHub Pages would serve it as a download. This
 * one is out/og.png. The layout's metadata points at it (PREVIEW_IMAGE). smallerPng
 * then makes it about 70% smaller, with no difference anyone can see.
 */
export const dynamic = 'force-static';

const fontFile = (family: string, weight: number) =>
  readFile(
    join(
      process.cwd(),
      'node_modules/@fontsource',
      family,
      'files',
      `${family}-latin-${String(weight)}-normal.woff`,
    ),
  );

export async function GET() {
  const facts = previewFacts(profile, publications, new Date());
  const [display800, display900, sans400, sans600, photo] = await Promise.all([
    fontFile('big-shoulders', 800),
    fontFile('big-shoulders', 900),
    fontFile('hanken-grotesk', 400),
    fontFile('hanken-grotesk', 600),
    readFile(join(process.cwd(), 'public/images/rishabh.jpg')),
  ]);
  const display = 'Big Shoulders';
  const sans = 'Hanken Grotesk';
  const corner = { fontFamily: display, fontWeight: 900, fontSize: 26, color: BRAND.onLime };

  return smallerPngResponse(
    new ImageResponse(
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          padding: '48px 64px',
          // The lamp over the table, as on the page: lit felt falling off to the dark rim.
          // Lit from above, so every row is one colour and the PNG stays small (a round
          // pool, as on the page, takes it past the 300 KB the link previews allow).
          backgroundColor: BRAND.night,
          backgroundImage: `linear-gradient(180deg, ${BRAND.lamp} 0%, ${BRAND.lampMid} 40%, ${BRAND.night} 100%)`,
          color: BRAND.card,
          fontFamily: sans,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ display: 'flex', position: 'relative', width: 50, height: 54 }}>
              <div
                style={{
                  position: 'absolute',
                  left: 16,
                  top: 2,
                  width: 34,
                  height: 48,
                  borderRadius: 8,
                  background: BRAND.card,
                  transform: 'rotate(8deg)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 2,
                  width: 34,
                  height: 48,
                  borderRadius: 8,
                  background: BRAND.lime,
                  color: BRAND.onLime,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: display,
                  fontWeight: 900,
                  fontSize: 20,
                  transform: 'rotate(-6deg)',
                }}
              >
                {facts.initials}
              </div>
            </div>
            <div style={{ fontFamily: display, fontWeight: 800, fontSize: 42, letterSpacing: 0.4 }}>
              {facts.name}
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              padding: '8px 20px',
              borderRadius: 999,
              border: `2px solid ${BRAND.line}`,
              color: BRAND.mist,
              fontSize: 21,
              fontWeight: 600,
            }}
          >
            {facts.place}
          </div>
        </div>

        <div style={{ display: 'flex', flex: 1, gap: 64, marginTop: 34 }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              flex: 1,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ fontSize: 22, fontWeight: 600, color: BRAND.lime }}>{facts.role}</div>
              <div
                style={{
                  fontFamily: display,
                  fontWeight: 800,
                  fontSize: 84,
                  lineHeight: 0.92,
                }}
              >
                {facts.headline}
              </div>
            </div>
            {facts.paper && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  padding: '16px 24px',
                  borderRadius: 20,
                  background: BRAND.night,
                  border: `2px solid ${BRAND.line}`,
                }}
              >
                <div style={{ fontSize: 18, fontWeight: 600, color: BRAND.lime }}>
                  {facts.paper.label}
                </div>
                <div style={{ fontFamily: display, fontWeight: 800, fontSize: 32, lineHeight: 1 }}>
                  {facts.paper.title}
                </div>
              </div>
            )}
          </div>

          {/* The hero's playing card: my photo, the initials in two corners, a lime frame. */}
          <div style={{ display: 'flex', alignItems: 'center', width: 344 }}>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                width: 330,
                padding: '50px 30px 44px',
                borderRadius: 22,
                background: BRAND.card,
                color: BRAND.ink,
                border: `5px solid ${BRAND.lime}`,
                transform: 'rotate(3deg)',
              }}
            >
              <div style={{ ...corner, position: 'absolute', left: 14, top: 10 }}>
                {facts.initials}
              </div>
              <div
                style={{
                  ...corner,
                  position: 'absolute',
                  right: 14,
                  bottom: 10,
                  transform: 'rotate(180deg)',
                }}
              >
                {facts.initials}
              </div>
              {/* The photo as a background: the renderer takes a JPEG data URL (not WebP). */}
              <div
                style={{
                  display: 'flex',
                  width: '100%',
                  height: 196,
                  borderRadius: 12,
                  backgroundImage: `url(data:image/jpeg;base64,${photo.toString('base64')})`,
                  backgroundRepeat: 'no-repeat',
                  // The square photo at the card's width, moved up to frame the face.
                  backgroundSize: '260px 260px',
                  backgroundPosition: '0 -30px',
                }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', marginTop: 6 }}>
                {facts.stats.map((stat, index) => (
                  <div
                    key={stat.label}
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      justifyContent: 'space-between',
                      padding: '8px 2px',
                      borderTop: index === 0 ? 'none' : `2px solid ${BRAND.rule}`,
                    }}
                  >
                    <div style={{ fontSize: 19, color: BRAND.inkMuted }}>{stat.label}</div>
                    <div style={{ fontFamily: display, fontWeight: 800, fontSize: 32 }}>
                      {stat.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>,
      {
        width: PREVIEW_IMAGE.width,
        height: PREVIEW_IMAGE.height,
        fonts: [
          { name: display, data: display800, weight: 800 },
          { name: display, data: display900, weight: 900 },
          { name: sans, data: sans400, weight: 400 },
          { name: sans, data: sans600, weight: 600 },
        ],
      },
    ),
  );
}
