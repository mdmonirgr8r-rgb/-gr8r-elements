import { Compositions } from '@/components/gallery/compositions';
import { Kinds } from '@/components/gallery/gallery';
import { PageHead } from '@/components/ui';
import { BLOCKS } from '@/lib/content/agentic';
export const metadata = { title: 'Blocks' };
export default function Page() { return <><PageHead title="Blocks" note="Larger parts of a product, ready to use. Each one lists the components it is made of." /><div className="mb-5"><Kinds at="blocks" /></div><Compositions list={BLOCKS} /></>; }
