import type { StyleId } from '@gr8rstudio/core';
import type { Kind } from '../client/app';
/** Editorial sets. Chosen by hand, so they are labelled as picks and never as usage data. */
export const CURATED: { id: string; title: string; note: string; style: StyleId; colors: [string, string]; tone: string; icons: string[] }[] = [
  { id: 'first-run', title: 'First run', note: 'Welcome screens, setup steps and small wins', style: 'layered', colors: ['#625BEE', '#F59EC4'], tone: '#F1F0FE', icons: ['rocket', 'user-plus', 'checklist', 'signpost', 'party', 'lightbulb', 'compass', 'trophy', 'gift'] },
  { id: 'checkout-flow', title: 'Checkout flow', note: 'Cart to delivered, including the awkward parts', style: '3d', colors: ['#F2553D', '#FFC24B'], tone: '#FFF1EA', icons: ['bag', 'cart', 'coupon', 'credit-card', 'shield-check', 'package', 'truck', 'receipt', 'refresh'] },
  { id: 'ship-it', title: 'Ship it', note: 'Repositories, reviews, tests and releases', style: 'glass', colors: ['#12A594', '#2F7BFF'], tone: '#E6F7F4', icons: ['git-merge', 'terminal', 'bug', 'unit-test', 'container', 'webhook', 'server', 'api', 'git-branch'] },
  { id: 'money-matters', title: 'Money matters', note: 'Balances, transfers and reports', style: 'duotone', colors: ['#0D7A57', '#0D7A57'], tone: '#ECF8F1', icons: ['wallet', 'bank', 'piggy-bank', 'exchange', 'line-chart', 'coins', 'calculator', 'safe', 'percent'] },
  { id: 'care-plan', title: 'Care plan', note: 'Appointments, vitals and treatment', style: 'soft', colors: ['#E5489B', '#8C7BFF'], tone: '#FDF0F7', icons: ['heart-pulse', 'stethoscope', 'pill', 'calendar', 'first-aid', 'thermometer', 'activity', 'dna', 'hospital'] },
  { id: 'weekend-away', title: 'Weekend away', note: 'Bookings, maps and good weather', style: 'color', colors: ['#2F7BFF', '#FFC24B'], tone: '#EAF3FF', icons: ['suitcase', 'plane-ticket', 'beach', 'cloud-sun', 'map', 'tent', 'passport', 'binoculars', 'island'] },
];
export const STAFF: { id: string; style: StyleId; by: string }[] = [
  { id: 'umbrella', style: 'layered', by: 'Overlapping panels' }, { id: 'camera', style: 'glass', by: 'Frosted front plate' }, { id: 'gamepad', style: '3d', by: 'Extruded body' }, { id: 'cactus', style: 'color', by: 'Three flat tones' }, { id: 'planet', style: 'halftone', by: 'Dots that fade with light' }, { id: 'ghost', style: 'pixel', by: 'Redrawn on a 24 cell grid' }, { id: 'headphones', style: 'duotone', by: 'One color, two weights' }, { id: 'mushroom', style: 'fill-duo', by: 'Split fills' },
];
export const EDITOR: { kind: Kind; id: string; why: string }[] = [
  { kind: 'illustration', id: 'floating-cards', why: 'Works behind a headline without fighting it.' }, { kind: '3d', id: 'glass-orb', why: 'Drop your brand color into the core.' }, { kind: 'palette', id: 'harbor', why: 'Quiet enough for tables and forms.' }, { kind: 'illustration', id: 'warm-welcome', why: 'A friendly start for a sign up page.' },
];
export const RELEASE: { kind: Kind; id: string }[] = [
  { kind: '3d', id: 'rocket' }, { kind: 'illustration', id: 'block-city' }, { kind: 'avatar', id: 'pomo' }, { kind: 'illustration', id: 'open-signal' }, { kind: '3d', id: 'laptop' }, { kind: 'palette', id: 'kiln' }, { kind: 'illustration', id: 'deep-bloom' }, { kind: '3d', id: 'chat-bubbles' },
];
