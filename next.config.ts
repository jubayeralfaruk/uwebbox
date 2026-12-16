import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  ...(process.env.NEXT_BUILD_DIR ? { distDir: process.env.NEXT_BUILD_DIR } : {}),
  reactStrictMode: true,
  serverExternalPackages: [
    'mongoose',
    'mongodb',
    'bcryptjs',
    'jsonwebtoken',
    'nodemailer',
  ],
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
    async redirects() {
      return [
        {
          source: '/products/eye-chart',
          destination: '/eye-chart',
          permanent: true,
        },
        {
          source: '/software/eye-chart',
          destination: '/eye-chart',
          permanent: true,
        },
        {
          source: '/products/3d-studio',
          destination: '/software',
          permanent: true,
        },
        {
          source: '/3d-animation',
          destination: '/software',
          permanent: true,
        },
        {
          source: '/ar-vr-environment',
          destination: '/software',
          permanent: true,
        },
        {
          source: '/services/web-commerce',
          destination: '/web-development',
          permanent: true,
        },
      ];
    },
    async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self';" },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains',
          },
        ],
      },
    ];
  },
  ...(process.env.NEXT_OUTPUT_STANDALONE === 'true'
    ? { output: 'standalone' as const }
    : {}),
  transpilePackages: ['motion'],
  webpack: (config, { dev }) => {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modify—file watching is disabled to prevent flickering during agent edits.
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = {
        ignored: /.*/,
      };
    }
    return config;
  },
};

export default nextConfig;
