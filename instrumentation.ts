/** Says at startup what is missing, before the first person loses anything. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return; const { NO_STORAGE, storageMode } = await import('./lib/server/db'); if (storageMode() === 'missing') console.error(`[gr8r] STARTED WITHOUT STORAGE. ${NO_STORAGE}`);
}
