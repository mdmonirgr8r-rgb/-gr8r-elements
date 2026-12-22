/** Public address: set by hand, or the production domain Vercel gives the project. */
export const PUBLIC_URL = process.env.APP_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
