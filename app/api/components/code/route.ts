import { z } from 'zod';
import { exampleCode } from '@/lib/site/example';
import { byId } from '@/lib/site/registry';

const Body = z.object({
  id: z.string().max(60),
  values: z
    .record(z.string().max(40), z.union([z.string().max(2000), z.number(), z.boolean()]))
    .refine((v) => Object.keys(v).length <= 20)
    .optional(),
});
/** Example code for the settings of the playground. The demo comes from our own catalog, only its values from outside. */
export async function POST(req: Request) {
  const b = Body.safeParse(await req.json().catch(() => null)),
    i = b.success ? byId.get(b.data.id) : undefined;
  if (!b.success || !i) return Response.json({ error: 'Unknown component or settings' }, { status: 400 });
  try {
    return Response.json({ code: b.data.values ? await exampleCode(i.example, b.data.values) : i.code.Default });
  } catch {
    return Response.json({ error: 'These settings could not be written as code' }, { status: 422 });
  }
}
