import type { NextConfig } from 'next';
const headers = [
  { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' }, { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];
export default {
  transpilePackages: ['@gr8rstudio/core'], serverExternalPackages: ['@electric-sql/pglite', 'pg'], outputFileTracingIncludes: { '/api/email/**': ['./public/email/**'], '/api/mcp/email': ['./public/email/**'] }, poweredByHeader: false, agentRules: false, devIndicators: false,
  headers: async () => [{ source: '/:path*', headers }, { source: '/sounds/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] }],
} satisfies NextConfig;
