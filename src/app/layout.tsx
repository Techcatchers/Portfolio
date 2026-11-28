import type { Metadata, Viewport } from 'next';
import { Chakra_Petch, Geist, Geist_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import { profile } from '@/content';
import { fillYears } from '@/lib/career';
import { yearsSince } from '@/lib/dates';
import { bootScript } from '@/lib/game-store';
import { SITE_URL } from '@/lib/structured-data';
import './globals.css';

const display = Chakra_Petch({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-chakra',
  display: 'swap',
});
const sans = Geist({ subsets: ['latin'], variable: '--font-geist-sans', display: 'swap' });
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });

const title = `${profile.name}, ${profile.title}`;
// Filled at build time; the monthly rebuild keeps it current (see deploy.yml).
const description = `${fillYears(profile.summary, yearsSince(profile.careerStart))} ${profile.location}, ${profile.availability.toLowerCase()}.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s | ${profile.name}` },
  description,
  alternates: { canonical: './' },
  authors: [{ name: profile.name, url: SITE_URL }],
  openGraph: {
    type: 'profile',
    url: SITE_URL,
    title,
    description: profile.headline,
    siteName: profile.name,
  },
  twitter: { card: 'summary_large_image', title, description: profile.headline },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0d1015',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      data-mode="game"
      // The boot script sets the mode, the skin and `js` before React hydrates.
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript() }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
