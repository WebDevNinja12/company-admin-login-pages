/** @type {import('next').NextConfig} */

const CONSTRUCTION =
  (process.env.CONSTRUCTION_API_URL || 'https://buildforge-construction.vercel.app').replace(
    /\/$/,
    ''
  );

const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'raw.githubusercontent.com',
      },
    ],
  },
  async rewrites() {
    // Serve the real Construction admin (HTML, JS, /api/admin) under this domain.
    // Browser stays on company-admin-login-pages; Vercel proxies to BuildForge.
    return [
      {
        source: '/admin',
        destination: `${CONSTRUCTION}/admin`,
      },
      {
        source: '/admin/:path*',
        destination: `${CONSTRUCTION}/admin/:path*`,
      },
      {
        source: '/api/admin/:path*',
        destination: `${CONSTRUCTION}/api/admin/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(self), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
