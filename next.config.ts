import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const traceExclude = [
  'node_modules/@huggingface/transformers/**',
  'node_modules/onnxruntime-node/**',
  'node_modules/onnxruntime-web/**',
  'node_modules/onnxruntime-common/**',
  'node_modules/onnxruntime-*/**',
]

const nextConfig: NextConfig = {
  // Vercel system env vars are not in the browser bundle unless mapped here (AGENTS.md: literal process.env names).
  env: {
    NEXT_PUBLIC_SENTRY_ENVIRONMENT: process.env.VERCEL_ENV,
    NEXT_PUBLIC_SENTRY_RELEASE: process.env.VERCEL_GIT_COMMIT_SHA,
  },
  serverExternalPackages: ['pg', 'sharp', '@huggingface/transformers', 'onnxruntime-node'],
  outputFileTracingExcludes: {
    '/scan': traceExclude,
    '/(site)/scan': traceExclude,
    '/binder': traceExclude,
    '/api/admin/**': ['node_modules/@img/*linuxmusl*/**'],
  },
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1600],
    imageSizes: [48, 64, 96, 128, 160, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        port: '',
        pathname: '/images/**',
      },
    ],
  },
  async headers() {
    const securityHeaders = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      {
        key: 'Permissions-Policy',
        value: 'camera=(self), microphone=(), geolocation=()',
      },
      { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
    ]
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      {
        source: '/models/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ]
  },
  async redirects() {
    return [
      { source: "/admin", destination: "/studio", permanent: false },
      { source: "/admin/:path*", destination: "/studio/:path*", permanent: false },
      { source: "/more", destination: "/other", permanent: false },
      { source: "/more/:model", destination: "/other/:model", permanent: false },
    ];
  },
};

const uploadSourceMaps = Boolean(process.env.SENTRY_AUTH_TOKEN);

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !uploadSourceMaps,
  telemetry: false,
  sourcemaps: {
    disable: !uploadSourceMaps,
  },
  widenClientFileUpload: uploadSourceMaps,
  errorHandler(err) {
    console.warn(`Sentry source maps upload skipped: ${err.message}`);
  },
  bundleSizeOptimizations: {
    excludeDebugStatements: true,
    excludeTracing: true,
    excludeReplayIframe: true,
    excludeReplayShadowDom: true,
    excludeReplayWorker: true,
  },
});
