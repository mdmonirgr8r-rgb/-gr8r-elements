import type { NextConfig } from 'next';
const headers = [
  { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' }, { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];
export default {
  transpilePackages: ['@gr8rstudio/core'], serverExternalPackages: ['mongodb', 'mongodb-memory-server-core', 'typescript-5', 'prettier'], outputFileTracingExcludes: { '/**': ['./node_modules/mongodb-memory-server-core/**'] }, outputFileTracingIncludes: { '/api/email/**': ['./public/email/**'], '/api/mcp/email': ['./public/email/**'] }, poweredByHeader: false, agentRules: false, devIndicators: false,
  /** Every address from before the menu was shortened still leads somewhere. */
  redirects: async () => ([['/components/html', '/components'], ['/illustrations', '/gradients'], ['/marketing/designs', '/marketing/emails'], ['/marketing/recent', '/marketing/emails'], ['/marketing/drafts', '/marketing/emails?show=draft'], ['/marketing/setup', '/marketing/connections'], ['/marketing/integrations', '/marketing/connections'], ['/marketing/graphics', '/graphics']] as const).map(([source, destination]) => ({ source, destination, permanent: false })),
  headers: async () => [{ source: '/:path*', headers }, { source: '/r/:path*', headers: [{ key: 'Access-Control-Allow-Origin', value: '*' }] }, { source: '/sounds/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] }],
} satisfies NextConfig;
