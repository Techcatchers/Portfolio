import type { Metadata, Viewport } from 'next';
import { Hanken_Grotesk } from 'next/font/google';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { profile, publications, site } from '@/content';
import { fillYears } from '@/lib/career';
import { yearsSince } from '@/lib/dates';
import { siteIcons } from '@/lib/icons';
import { NEW_TAB_NOTE_ID } from '@/lib/links';
import { previewImage } from '@/lib/preview';
import { bootScript } from '@/lib/progress';
import { siteScript } from '@/lib/site-script';
import { SITE_URL } from '@/lib/structured-data';
import './globals.css';

// Big Shoulders for headings and card indices (800, and 900 for the indices); Hanken
// Grotesk for text. No mono web font: the replay story's drawing uses the system's.
// Big Shoulders comes from the @fontsource files the link preview draws with: Next has
// no stored metrics for it, but it measures a local file, so the fallback shown until
// it loads is sized to match and the headline doesn't jump when it swaps in.
const display = localFont({
  src: [
    {
      path: '../../node_modules/@fontsource/big-shoulders/files/big-shoulders-latin-800-normal.woff2',
      weight: '800',
      style: 'normal',
    },
    {
      path: '../../node_modules/@fontsource/big-shoulders/files/big-shoulders-latin-900-normal.woff2',
      weight: '900',
      style: 'normal',
    },
  ],
  variable: '--font-big-shoulders',
  display: 'swap',
});
const sans = Hanken_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-hanken',
  display: 'swap',
});

// What a shared link shows. Search results have their own title and description, in site.json.
const title = `${profile.name}, ${profile.title}`;
const image = previewImage(profile, publications, new Date());
// Filled at build time; the monthly rebuild keeps it current (see deploy.yml).
const description = fillYears(site.search.description, yearsSince(profile.careerStart));

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: site.search.title, template: `%s | ${profile.name}` },
  description,
  alternates: { canonical: './' },
  authors: [{ name: profile.name, url: SITE_URL }],
  openGraph: {
    type: 'profile',
    url: SITE_URL,
    title,
    description: profile.headline,
    siteName: profile.name,
    images: [image],
  },
  twitter: { card: 'summary_large_image', title, description: profile.headline, images: [image] },
  // Lets Google show the link preview large in results and Discover, not as a thumbnail.
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
  icons: siteIcons(),
  // Google Search Console ownership, for the URL-prefix property of SITE_URL (2026-12-21).
  // Keep it: without the tag, Google stops treating the site as verified.
  verification: { google: 'leof_WATOXjm723WFSvuBA4Kl6i2A2VLwBbG0i8E9y0' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  // The header's colour, the table's dark rim (--color-night).
  themeColor: '#072419',
  colorScheme: 'dark',
};

/**
 * `data-site` marks our own two scripts: the build takes every other one, Next.js's, out
 * of the finished page (src/lib/static-html.ts).
 */
export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      // The boot script adds `js` to <html> before React hydrates.
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable}`}
    >
      <head>
        <script data-site="boot" dangerouslySetInnerHTML={{ __html: bootScript() }} />
      </head>
      <body className="antialiased">
        {children}
        {/* Read out with every link that leaves the site (src/lib/links.ts). */}
        <span id={NEW_TAB_NOTE_ID} hidden>
          Opens in a new tab
        </span>
        <script
          type="module"
          data-site="main"
          dangerouslySetInnerHTML={{ __html: await siteScript() }}
        />
      </body>
    </html>
  );
}
