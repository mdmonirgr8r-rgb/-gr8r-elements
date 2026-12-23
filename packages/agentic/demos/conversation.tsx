'use client';
import { useState } from 'react';
import { AgentModelIndicator } from '@/components/gr8r/agent-status';
import { AgentSwitcher } from '@/components/gr8r/agent-switcher';
import { AgentMessage, ChatInterface, UserMessage } from '@/components/gr8r/chat';
import { CitationCard } from '@/components/gr8r/citation-card';
import { CopyResponse, Feedback, MessageActions, Regenerate } from '@/components/gr8r/message-actions';
import { AttachmentPreview, ContextIndicator, PromptInput, PromptSuggestions, type Attachment } from '@/components/gr8r/prompt-input';
import { StreamingText } from '@/components/gr8r/streaming-text';
import { ReasoningSummary, ThinkingIndicator } from '@/components/gr8r/thinking-indicator';
import { useTypewriter } from '@/lib/gr8r/hooks';
import type { ChatMessage } from '@/lib/gr8r/types';
import { answer, longText, sources, team, writer } from '@/demos/data';
import { bool, demo, num, pick, text } from '@/demos/kit';

export default {
  'chat-interface': demo({ start: pick(['conversation', 'empty', 'failed']) }, (v) => {
    const [messages, setMessages] = useState<ChatMessage[]>(v.start === 'empty' ? [] : [{ id: 'm1', role: 'user', content: 'How much did grid batteries grow last year?' }, { id: 'm2', role: 'agent', content: answer, status: v.start === 'failed' ? 'error' : 'success' }]);
    const [running, setRunning] = useState(false);
    const send = (content: string) => {
      const id = `m${messages.length + 1}`;
      setMessages((all) => [...all, { id, role: 'user', content }, { id: `${id}a`, role: 'agent', content: '', status: 'thinking' }]);
      setRunning(true);
      // Replace this with the stream of your agent.
      setTimeout(() => {
        setMessages((all) => all.map((m) => (m.id === `${id}a` ? { ...m, content: 'This is a local sample answer. Connect your own agent here.', status: 'success' } : m)));
        setRunning(false);
      }, 1200);
    };
    return (
      <div className="h-[560px] overflow-hidden rounded-g-lg border border-g-line">
        <ChatInterface agent={writer} messages={messages} running={running} onSend={send} onStop={() => setRunning(false)} onRetry={() => {}} onAttach={() => {}} suggestions={['Summarize the storage report', 'Which numbers are uncertain?']} renderActions={(m) => <MessageActions text={m.content} onRegenerate={() => {}} onFeedback={() => {}} />} />
      </div>
    );
  }, { width: 820, states: { Empty: { start: 'empty' }, Failed: { start: 'failed' } } }),
  'user-message': demo({ text: text('Which numbers in the report are uncertain?'), file: bool() }, (v) => <UserMessage attachments={v.file ? [{ id: 'f', name: 'storage-report.pdf', size: 482000 }] : undefined}>{v.text}</UserMessage>, { width: 620, states: { 'With a file': { file: true }, 'Long text': { text: longText }, 'One long word': { text: 'https://example.com/a/very/long/address/that/has/no/spaces/at/all/and/keeps/going?with=parameters&and=more' } } }),
  'agent-message': demo({ status: pick(['success', 'thinking', 'streaming', 'error', 'cancelled']), text: text('Two totals are uncertain. Both count projects that are **not finished**.') }, (v) => <AgentMessage agent={writer} status={v.status} onRetry={() => {}}>{v.status === 'thinking' ? '' : v.text}</AgentMessage>, { width: 620, states: { Thinking: { status: 'thinking' }, Writing: { status: 'streaming' }, Failed: { status: 'error' }, Stopped: { status: 'cancelled' }, 'Long text': { text: `${longText}. ${longText}.` } } }),
  'streaming-text': demo({ speed: num(90, 10, 400, 10), playing: bool(true) }, (v) => {
    const { text, done } = useTypewriter(answer, { speed: v.speed, playing: v.playing });
    return <StreamingText text={text} streaming={!done} />;
  }, { width: 620, states: { Paused: { playing: false } } }),
  'thinking-indicator': demo({ label: text('Comparing two totals') }, (v) => <ThinkingIndicator label={v.label} />, { width: 420, states: { 'Long text': { label: longText } } }),
  'reasoning-summary': demo({ open: bool(true), thinking: bool() }, (v) => <ReasoningSummary defaultOpen={v.open} thinking={v.thinking} duration={4200}>The two totals differ because one source counts projects under construction. I used the lower number and said so.</ReasoningSummary>, { width: 560, states: { Closed: { open: false }, Thinking: { thinking: true } } }),
  'prompt-input': demo({ placeholder: text('Ask an agent to do something'), running: bool(), files: bool(true), tools: bool(true), disabled: bool() }, (v) => {
    const [files, setFiles] = useState<Attachment[]>([{ id: 'f1', name: 'storage-report-final-version-3.pdf', size: 482000 }, { id: 'f2', name: 'figures.csv', progress: 0.6 }]);
    return <PromptInput placeholder={v.placeholder} running={v.running} disabled={v.disabled} onSend={() => {}} onStop={() => {}} attachments={v.files ? files : []} onAttach={(list) => setFiles((all) => [...all, ...list.map((f) => ({ id: f.name, name: f.name, size: f.size }))])} onRemoveAttachment={(id) => setFiles((all) => all.filter((f) => f.id !== id))} tools={v.tools ? <><AgentSwitcher agents={team} className="border-0" /><AgentModelIndicator model="your-model" /></> : undefined} />;
  }, { width: 680, states: { Plain: { files: false, tools: false }, Running: { running: true, files: false }, Disabled: { disabled: true, files: false } } }),
  'prompt-suggestions': demo({ layout: pick(['wrap', 'stack']) }, (v) => <PromptSuggestions layout={v.layout} onPick={() => {}} items={[{ label: 'Summarize the report', prompt: 'Summarize the storage report in five sentences', icon: 'file-text' }, { label: 'Find what is uncertain', prompt: 'Which numbers are uncertain, and why?', icon: 'search' }, 'Compare two regions']} />, { width: 560, states: { Stacked: { layout: 'stack' } } }),
  'attachment-preview': demo({ name: text('storage-report-final-version-3.pdf'), progress: num(1, 0, 1, 0.05), error: text('') }, (v) => <AttachmentPreview file={{ id: 'f', name: v.name, size: 482000, progress: v.progress, error: v.error || undefined }} onRemove={() => {}} />, { width: 320, states: { Uploading: { progress: 0.45 }, Failed: { error: 'Larger than 20 MB' }, Picture: { name: 'site-plan.png' } } }),
  'citation-card': demo({ index: num(1, 1, 20), quote: bool(true) }, (v) => <CitationCard index={v.index} source={v.quote ? sources[0] : { ...sources[0], quote: undefined }} />, { width: 420, states: { 'Without passage': { quote: false } } }),
  'message-actions': demo({ again: bool(true), feedback: bool(true) }, (v) => <MessageActions text={answer} onRegenerate={v.again ? () => {} : undefined} onFeedback={v.feedback ? () => {} : undefined} onComment={() => {}} />, { states: { 'Copy only': { again: false, feedback: false } } }),
  regenerate: demo({ labelled: bool(true), running: bool() }, (v) => <Regenerate labelled={v.labelled} running={v.running} onRegenerate={() => {}} />, { states: { 'Icon only': { labelled: false }, Running: { running: true } } }),
  'copy-response': demo({ text: text('Two totals are uncertain.') }, (v) => <CopyResponse text={v.text} />),
  feedback: demo({ value: pick(['none', 'up', 'down']) }, (v) => {
    const [value, setValue] = useState<'up' | 'down' | ''>(v.value === 'none' ? '' : v.value);
    return <Feedback value={value} onChange={setValue} onComment={() => {}} />;
  }, { width: 420, states: { Helpful: { value: 'up' }, 'Not helpful': { value: 'down' } } }),
  'context-indicator': demo({ used: num(84000, 0, 200000, 1000), compact: bool() }, (v) => <ContextIndicator used={v.used} total={200000} compact={v.compact} parts={[{ label: 'Conversation', tokens: 52000 }, { label: 'Files', tokens: 32000 }]} />, { states: { 'Getting full': { used: 158000 }, 'Almost full': { used: 188000 }, Compact: { compact: true } } }),
};
