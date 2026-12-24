import { Compositions } from '@/components/gallery/compositions';
import { Kinds } from '@/components/gallery/gallery';
import { PageHead } from '@/components/ui';
import { SCREENS } from '@/lib/content/agentic';
export const metadata = { title: 'Screens' };
export default function Page() { return <><PageHead title="Screens" note="Whole screens for agentic products, each made for one job. Open one to use it at any size." /><div className="mb-5"><Kinds at="screens" /></div><Compositions list={SCREENS} /></>; }
