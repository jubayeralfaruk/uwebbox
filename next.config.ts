import type { NextConfig } from 'next';

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://accounts.google.com https://challenges.cloudflare.com https://connect.facebook.net https://www.googletagmanager.com https://www.google-analytics.com https://va.vercel-scripts.com",
  "style-src 'self' 'unsafe-inline' https://accounts.google.com https://fonts.googleapis.com",
  "img-src 'self' data: blob: https://res.cloudinary.com https://*.googleusercontent.com https://www.facebook.com https://connect.facebook.net https:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "connect-src 'self' https://api.uwebbox.com wss://api.uwebbox.com https://uwebbox.com https://app.uwebbox.com http://localhost:3000 ws://localhost:3000 http://localhost:3001 http://localhost:3002 https://accounts.google.com https://oauth2.googleapis.com https://challenges.cloudflare.com https://api.cloudinary.com https://res.cloudinary.com https://connect.facebook.net https://www.facebook.com https://graph.facebook.com https://www.google-analytics.com https://region1.google-analytics.com https://vitals.vercel-insights.com",
  "frame-src 'self' https://accounts.google.com https://challenges.cloudflare.com",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://accounts.google.com",
].join('; ');

const nextConfig: NextConfig = {
  ...(process.env.NEXT_BUILD_DIR ? { distDir: process.env.NEXT_BUILD_DIR } : {}),
  reactStrictMode: true,
  compress: true,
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
    formats: ['image/avif', 'image/webp'],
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
          source: '/products',
          destination: '/services',
          permanent: true,
        },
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
          source: '/software',
          destination: '/web-development',
          permanent: true,
        },
        {
          source: '/services/software-engineering',
          destination: '/web-development',
          permanent: true,
        },
        {
          source: '/services/web-commerce',
          destination: '/web-development',
          permanent: true,
        },
        {
          source: '/work',
          destination: '/web-development',
          permanent: true,
        },
        {
          source: '/products/3d-studio',
          destination: '/web-development',
          permanent: true,
        },
        {
          source: '/3d-animation',
          destination: '/web-development',
          permanent: true,
        },
        {
          source: '/ar-vr-environment',
          destination: '/web-development',
          permanent: true,
        },
        {
          source: '/services/commerce-intelligence',
          destination: '/services/fraud-tracking',
          permanent: true,
        },
        {
          source: '/courier-check',
          destination: '/services/fraud-tracking',
          permanent: true,
        },
        {
          source: '/services/ai-calling',
          destination: '/services/ai-automation',
          permanent: true,
        },
        {
          source: '/ai-lab',
          destination: '/services/ai-automation',
          permanent: true,
        },
        {
          source: '/developers',
          destination: '/services/ai-automation',
          permanent: true,
        },
        {
          source: '/f-commerce',
          destination: '/services/ai-automation',
          permanent: true,
        },
        {
          source: '/insights',
          destination: '/',
          permanent: true,
        },
        {
          source: '/portal',
          destination: 'https://app.uwebbox.com',
          permanent: true,
        },
      ];
    },
    async headers() {
    return [
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/assets/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: CONTENT_SECURITY_POLICY },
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
