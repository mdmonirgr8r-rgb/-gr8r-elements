'use client';
import { useState } from 'react';
import { ContextRibbon, type ContextItem } from '@/components/gr8r/context-ribbon';
import { CostWaterline } from '@/components/gr8r/cost-waterline';
import { GrowthRings } from '@/components/gr8r/growth-rings';
import { LayerStack } from '@/components/gr8r/layer-stack';
import { PromptMap } from '@/components/gr8r/prompt-map';
import { QuietHours } from '@/components/gr8r/quiet-hours';
import { RunScore } from '@/components/gr8r/run-score';
import { ScoreComets } from '@/components/gr8r/score-comets';
import { SourceArc } from '@/components/gr8r/source-arc';
import { SpendReceipt } from '@/components/gr8r/spend-receipt';
import { StatusHorizon } from '@/components/gr8r/status-horizon';
import { SurfaceStage } from '@/components/gr8r/surface-stage';
import { ThoughtTree } from '@/components/gr8r/thought-tree';
import { WorkProgress } from '@/components/gr8r/work-progress';
import { arcClaims, arcSources, contextItems, growthRings, pictureParts, releaseNames, releaseScores, runCosts, scoreVoices, spendRows } from '@/demos/data';
import { bool, demo, num, pick } from '@/demos/kit';

function Message({ room, files = true }: { room: number; files?: boolean }) {
  const [list, setList] = useState<ContextItem[]>(files ? contextItems : []);
  /* The size of a file is only a guess at its tokens. Count them on your server. */
  return <ContextRibbon items={list} room={room} onRemove={(id) => setList(list.filter((f) => f.id !== id))} onAdd={(add) => setList([...list, ...add.map((f, i): ContextItem => ({ id: `${f.name}${list.length + i}`, name: f.name, kind: f.type.startsWith('image') ? 'image' : 'text', tokens: Math.max(400, Math.round(f.size / 4)) }))])} onSend={() => {}} />;
}
function Limit({ limit }: { limit: number }) { const [saved, setSaved] = useState(0.8); return <CostWaterline title="How much one run may cost" description="148 runs of Scout, from the cheapest to the dearest" runs={runCosts} max={2} defaultValue={limit} saved={saved} onSave={setSaved} />; }
/* The example waits a moment and shows another picture from the library. Yours calls a model. */
const again = () => new Promise<string>((ok) => setTimeout(() => ok('/library/images/jug.webp'), 2400));
const WORK = [['read', 'Reading the reports', '18 of 39 pages', 46], ['count', 'Adding up the tables', '212 of 460 rows', 58], ['join', 'Joining the notes', 'three strands into one', 37], ['draw', 'Drawing the cover', 'getting sharper', 64], ['write', 'Writing the draft', 'section 2 of 5', 52], ['send', 'Sending the results', '7 of 15 people', 47]] as const;
const SKY = [['idle', 'Nothing to do', 'Scout is awake and waits for a task', '09:14'], ['reading', 'Reading', 'Annual outlook, page 4 of 6', '2 min'], ['writing', 'Writing section 2', 'Prices by region', '4 min'], ['waiting', 'Needs you', 'May the report go to 14 people?', 'since 09:31'], ['done', 'Report is ready', 'Four pages, six sources', '09:42']] as const;

export default {
  'context-ribbon': demo({ files: bool(true), room: num(120000, 40000, 200000, 10000) }, (v) => <Message key={`${v.files}${v.room}`} files={v.files} room={v.room} />, { width: 560, states: { 'Too much': { room: 60000 }, 'No files': { files: false } } }),
  'cost-waterline': demo({ limit: num(0.65, 0, 2, 0.05) }, (v) => <Limit key={v.limit} limit={v.limit} />, { width: 520, states: { 'Too tight': { limit: 0.3 }, 'Room to spare': { limit: 1.5 } } }),
  'growth-rings': demo({ selected: pick(['sep', 'mar', 'may', 'jul']) }, (v) => <GrowthRings key={v.selected} title="Scout, ring by ring" unit="reports" rings={growthRings} defaultSelected={v.selected} />, { width: 640, states: { 'A quiet month': { selected: 'jul' } } }),
  'prompt-map': demo({}, () => <PromptMap parts={pictureParts} image="/library/images/vases.webp" alt="A white vase with reeds, a blue pot and a clay bowl on a pale shelf" onRedraw={again} />, { width: 520, card: 0.55 }),
  'run-score': demo({ place: num(0.52, 0, 1, 0.01) }, (v) => <RunScore key={v.place} title="How much storage was added in 2025?" description="Three agents, one answer" voices={scoreVoices} defaultAt={v.place} />, { width: 720, states: { 'At the start': { place: 0.03 }, 'When it failed': { place: 0.49 } } }),
  'surface-stage': demo({ place: pick(['page', 'phone', 'corner', 'mail', 'terminal', 'voice']) }, (v) => <SurfaceStage key={v.place} label="Where people meet Scout" defaultValue={v.place} question="Did prices fall?" answer="Yes, for the third year in a row. Most of all in the South, by 11 percent." options={[{ id: 'page', surface: 'page', title: 'A page of its own', note: 'For long work' }, { id: 'phone', surface: 'phone', title: 'Messages', note: 'On the way' }, { id: 'corner', surface: 'corner', title: 'Your website', note: 'Beside what people read' }, { id: 'mail', surface: 'mail', title: 'Mail', note: 'For answers that can wait' }, { id: 'terminal', surface: 'terminal', title: 'Terminal', note: 'For developers' }, { id: 'voice', surface: 'voice', title: 'Phone call', note: 'Hands stay free' }]} />, { width: 720, states: { Messages: { place: 'phone' }, Terminal: { place: 'terminal' }, 'Phone call': { place: 'voice' } } }),
  'score-comets': demo({ release: num(5, 1, 8) }, (v) => <ScoreComets key={v.release} title="What each release changed" description="Ten tests, score from 0 to 100" releases={releaseNames} tests={releaseScores} target={70} defaultRelease={v.release} />, { width: 560, states: { 'A good release': { release: 6 }, Latest: { release: 8 } } }),
  'status-horizon': demo({ weather: pick(['reading', 'idle', 'writing', 'waiting', 'done']) }, (v) => { const s = SKY.find((x) => x[0] === v.weather)!; return <StatusHorizon weather={s[0]} headline={s[1]} note={s[2]} aside={s[3]} />; }, { width: 400, states: { Writing: { weather: 'writing' }, 'Needs a person': { weather: 'waiting' }, Done: { weather: 'done' } } }),
  'layer-stack': demo({ selected: pick(['take', 'sort', 'join', 'say']) }, (v) => <LayerStack key={v.selected} title="How a report comes about" defaultSelected={v.selected} layers={[{ id: 'take', title: 'Everything is taken in', figure: '214 files', text: 'Mail, reports, tables and pictures, in any order and any language.', art: 'pile' }, { id: 'sort', title: 'Most of it falls through', figure: '1,904 claims', text: 'Only what can be proved goes on. Everything else is kept, but not used.', art: 'sieve' }, { id: 'join', title: 'What belongs together is joined', figure: '61 facts', text: 'Two sources for each fact. When they disagree, a person is asked.', art: 'weave' }, { id: 'say', title: 'One clear page is left', figure: '4 pages', text: 'Every sentence knows where it came from.', art: 'page' }]} />, { width: 680, states: { 'Only the best': { selected: 'sort' }, 'The page': { selected: 'say' } } }),
  'source-arc': demo({ selected: pick(['none', 'growth', 'price', 'permits', 'risk', 'next']) }, (v) => <div className="g-plate p-5"><SourceArc key={v.selected} label="What the answer rests on" sources={arcSources} claims={arcClaims} defaultSelected={v.selected === 'none' ? '' : v.selected} /></div>, { width: 640, states: { 'One sentence': { selected: 'price' } } }),
  'spend-receipt': demo({ footer: bool(true) }, (v) => <SpendReceipt title="Scout and Verity" note="1 to 12 March" groups={spendRows} footer={v.footer ? '38 reports. $4.83 each.' : undefined} />, { width: 320, bare: true, free: true }),
  'thought-tree': demo({ level: pick(['light', 'steady', 'deep', 'deepest'], 'deep') }, (v) => <ThoughtTree key={v.level} defaultValue={v.level} levels={[{ id: 'light', label: 'Light', note: 'about 5 s', text: 'One thought, straight to the answer. For small questions.' }, { id: 'steady', label: 'Steady', note: 'about 20 s', text: 'Looks at two or three ways. Fits most work.' }, { id: 'deep', label: 'Deep', note: 'about 2 min', text: 'Follows many ways and checks them against each other.' }, { id: 'deepest', label: 'Deepest', note: 'up to 10 min', text: 'Everything it can think of. For questions that have no easy answer.' }]} />, { width: 360, states: { Light: { level: 'light' }, Deepest: { level: 'deepest' } } }),
  'quiet-hours': demo({ start: num(540, 360, 900, 15), hours: num(3, 1, 7) }, (v) => <QuietHours key={`${v.start}${v.hours}`} label="Time without agents" defaultValue={[v.start, v.start + v.hours * 60]} note="Questions wait until the end. Only a stop that costs money comes through." />, { width: 380, states: { 'A long evening': { start: 900, hours: 6 } } }),
  'work-progress': demo({ kind: pick(['read', 'count', 'join', 'draw', 'write', 'send']), value: num(46) }, (v) => { const w = WORK.find((x) => x[0] === v.kind)!; return <WorkProgress kind={w[0]} label={w[1]} detail={v.value >= 100 ? 'finished' : w[2]} value={v.value} />; }, { width: 420, states: Object.fromEntries(WORK.slice(1).map((w) => [w[1], { kind: w[0], value: w[3] }])) }),
};
