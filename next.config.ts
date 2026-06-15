/** @type {import('next').NextConfig} */
const nextConfig = {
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