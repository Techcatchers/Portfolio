import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { profile, publications } from '@/content';
import { BRAND } from '@/lib/brand';
import { PREVIEW_IMAGE, previewFacts } from '@/lib/preview';

/**
 * The link preview (LinkedIn, WhatsApp, X, Slack, search results): the hero in one
 * picture, made at build time from the content files. Who, what and how long, the
 * headline, the paper, and the photo card with the three numbers. Same felt green,
 * lime and fonts as the site.
 *
 * A route handler, not Next's Open Graph image file convention: a static export writes
 * that one without an extension, and GitHub Pages would serve it as a download. This
 * one is out/og.png. The layout's metadata points at it (PREVIEW_IMAGE).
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
  const [display700, display800, sans400, sans500, mono500, photo] = await Promise.all([
    fontFile('bricolage-grotesque', 700),
    fontFile('bricolage-grotesque', 800),
    fontFile('dm-sans', 400),
    fontFile('dm-sans', 500),
    fontFile('dm-mono', 500),
    readFile(join(process.cwd(), 'public/images/rishabh.jpg')),
  ]);
  const display = 'Bricolage Grotesque';

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        padding: '52px 64px',
        background: BRAND.felt,
        color: BRAND.card,
        fontFamily: 'DM Sans',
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
                fontWeight: 800,
                fontSize: 17,
                transform: 'rotate(-6deg)',
              }}
            >
              {facts.initials}
            </div>
          </div>
          <div style={{ fontFamily: display, fontWeight: 800, fontSize: 34, letterSpacing: -0.5 }}>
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
            fontWeight: 500,
          }}
        >
          {facts.place}
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, gap: 56, marginTop: 40 }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            flex: 1,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div
              style={{
                fontFamily: 'DM Mono',
                fontWeight: 500,
                fontSize: 19,
                letterSpacing: 1.2,
                textTransform: 'uppercase',
                color: BRAND.lime,
              }}
            >
              {facts.role}
            </div>
            <div
              style={{
                fontFamily: display,
                fontWeight: 800,
                fontSize: 64,
                lineHeight: 1.02,
                letterSpacing: -2.4,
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
                padding: '18px 24px',
                borderRadius: 20,
                background: BRAND.feltDeep,
                border: `2px solid ${BRAND.line}`,
              }}
            >
              <div
                style={{
                  fontFamily: 'DM Mono',
                  fontWeight: 500,
                  fontSize: 16,
                  letterSpacing: 1,
                  textTransform: 'uppercase',
                  color: BRAND.lime,
                }}
              >
                {facts.paper.label}
              </div>
              <div style={{ fontFamily: display, fontWeight: 700, fontSize: 27, lineHeight: 1.15 }}>
                {facts.paper.title}
              </div>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', position: 'relative', width: 372 }}>
          <div
            style={{
              position: 'absolute',
              top: 14,
              right: -10,
              bottom: 0,
              left: 18,
              borderRadius: 26,
              background: BRAND.lime,
              transform: 'rotate(4deg)',
            }}
          />
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
              padding: 16,
              borderRadius: 26,
              background: BRAND.card,
              color: BRAND.ink,
            }}
          >
            {/* The photo as a background: the renderer takes a JPEG data URL (not WebP). */}
            <div
              style={{
                display: 'flex',
                width: '100%',
                height: 226,
                borderRadius: 16,
                backgroundImage: `url(data:image/jpeg;base64,${photo.toString('base64')})`,
                backgroundRepeat: 'no-repeat',
                // The square photo at the card's width, moved up to frame the face.
                backgroundSize: '340px 340px',
                backgroundPosition: '0 -44px',
              }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', marginTop: 8 }}>
              {facts.stats.map((stat, index) => (
                <div
                  key={stat.label}
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    padding: '11px 4px',
                    borderTop: index === 0 ? 'none' : `2px solid ${BRAND.rule}`,
                  }}
                >
                  <div style={{ fontSize: 20, color: BRAND.inkMuted }}>{stat.label}</div>
                  <div style={{ fontFamily: display, fontWeight: 800, fontSize: 27 }}>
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
        { name: display, data: display700, weight: 700 },
        { name: display, data: display800, weight: 800 },
        { name: 'DM Sans', data: sans400, weight: 400 },
        { name: 'DM Sans', data: sans500, weight: 500 },
        { name: 'DM Mono', data: mono500, weight: 500 },
      ],
    },
  );
}
