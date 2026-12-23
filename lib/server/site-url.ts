import { headers } from 'next/headers';
import { PUBLIC_URL } from './origin';
/** The address in install commands: the public one, or the one that was asked, so the command also works on a local copy. */
export async function siteUrl() {
  if (PUBLIC_URL) return PUBLIC_URL.replace(/\/$/, '');
  const host = (await headers()).get('host') ?? 'localhost:3000';
  return /^[a-z0-9.-]+(:\d+)?$/i.test(host) ? `${/^(localhost|127\.)/.test(host) ? 'http' : 'https'}://${host}` : 'http://localhost:3000';
}
