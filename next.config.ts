import type { NextConfig } from 'next';

/**
 * Static export for GitHub Pages at https://techcatchers.github.io/Portfolio/.
 * Set NEXT_PUBLIC_BASE_PATH="" when the site moves to a custom domain.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '/Portfolio';

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  typedRoutes: true,
};

export default nextConfig;
