import { readFileSync } from 'node:fs';

/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
];

/** Articles moved from the WordPress root (/slug) to /blog/slug; the old URLs are still indexed. */
const BLOG_POSTS = JSON.parse(readFileSync(new URL('./data/blogPosts.json', import.meta.url), 'utf8'));

const nextConfig = {
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  // Hide the floating Next.js "N" dev indicator
  devIndicators: false,
  // Next 16: empty turbopack block silences webpack/turbopack mismatch
  turbopack: {},
  // Keep file tracing away from migration dumps and Airlift CSS caches
  outputFileTracingExcludes: {
    '*': [
      './13utopiaaaaaaaa/**/*',
      './.planning/**/*',
      './docs/**/*',
      './scripts/**/*',
      './public/wp-content/uploads/al_opt_content/**/*',
    ],
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '13utopia.com',
      },
      {
        protocol: 'https',
        hostname: '13utopia.ca',
      },
      {
        protocol: 'https',
        hostname: '*.wp.com',
      },
    ],
  },
  async headers() {
    const longCache = [
      {
        key: 'Cache-Control',
        value: 'public, max-age=31536000, immutable',
      },
    ];
    const monthCache = [
      {
        key: 'Cache-Control',
        value: 'public, max-age=2592000, stale-while-revalidate=86400',
      },
    ];
    const htmlCache = [
      {
        key: 'Cache-Control',
        value: 'public, max-age=0, must-revalidate',
      },
    ];
    return [
      {
        source: '/:path*',
        headers: [...securityHeaders, ...htmlCache],
      },
      { source: '/css/:path*', headers: longCache },
      { source: '/js/:path*', headers: longCache },
      { source: '/cdn/:path*', headers: longCache },
      { source: '/fonts/:path*', headers: longCache },
      { source: '/img/:path*', headers: monthCache },
      { source: '/wp-content/uploads/:path*', headers: monthCache },
    ];
  },
  async redirects() {
    const blogRedirects = BLOG_POSTS.flatMap(({ legacySlug, slug }) => [
      { source: `/${legacySlug}`, destination: `/blog/${slug}`, permanent: true },
      { source: `/${legacySlug}/`, destination: `/blog/${slug}`, permanent: true },
    ]);
    return [
      ...blogRedirects,
      { source: '/xmlrpc.php', destination: '/', permanent: true },
      // /work is the portfolio; the older /portfolio page duplicated it
      { source: '/portfolio', destination: '/work', permanent: true },
      { source: '/portfolio/', destination: '/work', permanent: true },
      { source: '/feed', destination: '/blog', permanent: true },
      { source: '/feed/', destination: '/blog', permanent: true },
      { source: '/comments/feed', destination: '/blog', permanent: true },
      { source: '/comments/feed/', destination: '/blog', permanent: true },
    ];
  },
  async rewrites() {
    // Scrape CSS/HTML still points at deleted plugin paths
    return [
      {
        source: '/wp-content/plugins/click-to-chat-for-whatsapp/:path*',
        destination: '/img/whatsapp-logo.svg',
      },
      {
        source: '/wp-content/plugins/elementor/assets/lib/eicons/fonts/:file*',
        destination: '/fonts/eicons/:file*',
      },
      {
        source: '/wp-content/plugins/elementor/assets/lib/font-awesome/webfonts/:file*',
        destination: '/fonts/font-awesome/:file*',
      },
      {
        source: '/wp-content/plugins/arolax-essential/assets/images/btn-image.webp',
        destination: '/img/arolax/btn-image.webp',
      },
    ];
  },
  // Used when running `next dev --webpack`
  webpack: (config) => {
    config.watchOptions = {
      ...(config.watchOptions || {}),
      ignored: ['**/node_modules/**', '**/13utopiaaaaaaaa/**', '**/.git/**', '**/.next/**'],
    };
    return config;
  },
};

export default nextConfig;
