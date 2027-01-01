import type { NextConfig } from 'next';

const contentSecurityPolicyReportOnly = [
  "default-src 'self'",
  // Next.js inline scripts and styles, plus the Vercel preview toolbar.
  "script-src 'self' 'unsafe-inline' https://vercel.live",
  "style-src 'self' 'unsafe-inline'",
  // Backend images, WhatsApp link previews, data/blob for canvas and uploads.
  "img-src 'self' data: blob: https://napstertec-os-backend.onrender.com https://wa.me https://vercel.live",
  // next/font is self-hosted at build time.
  "font-src 'self' data:",
  "connect-src 'self' https://napstertec-os-backend.onrender.com https://wa.me https://vercel.live wss://ws-us3.pusher.com",
  // Three.js / React Three Fiber may use WebGL and blob workers.
  "worker-src 'self' blob:",
  "child-src 'self' blob:",
  "media-src 'self' blob:",
  "frame-src 'self' https://vercel.live",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://wa.me",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // The site never needs to be framed. DENY is stronger than SAMEORIGIN and matches frame-ancestors 'none'.
  { key: 'X-Frame-Options', value: 'DENY' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()',
  },
  { key: 'Content-Security-Policy-Report-Only', value: contentSecurityPolicyReportOnly },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      {
        // Private API responses behind the /api/* rewrite must not be indexed.
        source: '/api/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
      },
    ];
  },
  async rewrites() {
    return [
      {
        // Whenever the frontend calls /api/:path, Vercel securely routes it to Render behind the scenes
        source: '/api/:path*',
        destination: 'https://napstertec-os-backend.onrender.com/api/:path*',
      },
    ];
  },
};

module.exports = nextConfig;
