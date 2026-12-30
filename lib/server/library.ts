import { emptyLibrary, librarySchema, type Library } from '@/lib/email/library';
import { col } from './db';
export async function libraryOf(id: string): Promise<Library> { const r = await (await col('email_library')).findOne({ _id: id }), p = librarySchema.safeParse(r?.data ?? {}); return p.success ? p.data : emptyLibrary(); }
