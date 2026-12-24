import { Compositions } from '@/components/gallery/compositions';
import { Kinds } from '@/components/gallery/gallery';
import { PageHead } from '@/components/ui';
import { SCREENS } from '@/lib/content/agentic';
export const metadata = { title: 'Screens' };
export default function Page() { return <><PageHead title="Screens" note="One sample product, page by page, from the first setup to the invoice. The menus lead from screen to screen. Open one to use it at any size." /><div className="mb-5"><Kinds at="screens" /></div><Compositions list={SCREENS} /></>; }
