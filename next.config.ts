import type { NextConfig } from 'next';

/**
 * Static export for GitHub Pages at https://techcatchers.github.io/, the owner's user
 * site (the repo is techcatchers.github.io), so at the root. It was under /Portfolio/
 * until 2026-12-21; public/Portfolio/index.html forwards the old address.
 * NEXT_PUBLIC_BASE_PATH serves it under a sub-path instead, if it ever needs one.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  typedRoutes: true,
  // Bundles the page's own script at build time (src/lib/site-script.ts).
  serverExternalPackages: ['esbuild'],
};

export default nextConfig;
