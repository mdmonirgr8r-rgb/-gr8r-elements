/** Single source for plan limits. The server enforces these; the UI only reads them. */
export const LIMITS = { free: { collections: 3, batch: 25, sharing: false, api: false, archive: false }, pro: { collections: Infinity, batch: Infinity, sharing: true, api: true, archive: true } } as const;
export type Plan = keyof typeof LIMITS;
export const PRO_PRICE = 12;
export const PRO_FEATURES = [
  ['Unlimited collections', 'Free accounts keep up to 3.'], ['Unlimited batch export', 'Free exports stop at 25 icons per file.'], ['Full library archive', 'Every icon in a chosen style as one ZIP, sorted by category.'],
  ['Share links', 'Publish a collection as a read-only page and revoke it whenever you like.'], ['REST API and MCP access', 'Create keys for your build scripts and AI tools.'],
  ['Email Studio Pro', 'All 50 templates, MJML and ZIP export, advanced blocks, campaigns and up to 50 brand kits.'],
] as const;
/** Email Studio limits. Checked on the server when a template is opened, a file is exported or a campaign is sent. */
export const EMAIL_LIMITS = {
  free: { premium: false, formats: ['html', 'text', 'json'], kits: 1, blocks: 20, advanced: false, campaigns: false, storage: 50e6 },
  pro: { premium: true, formats: ['html', 'text', 'json', 'mjml', 'zip', 'figma', 'tokens', 'framer'], kits: 50, blocks: 500, advanced: true, campaigns: true, storage: 1e9 },
} as const;
