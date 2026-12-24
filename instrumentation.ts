/** Says at startup what is missing, before the first person loses anything. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return; const { NO_STORAGE, storageMode } = await import('./lib/server/db'); /* On a preview this is expected, so it is a note there and an error everywhere else. */
  if (storageMode() === 'missing') (process.env.VERCEL_ENV === 'preview' ? console.info : console.error)(`[gr8r] STARTED WITHOUT STORAGE. ${NO_STORAGE}`);
}
