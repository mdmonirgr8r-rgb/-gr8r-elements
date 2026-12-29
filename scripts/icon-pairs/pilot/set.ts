import { poly, type Drawing } from '../kit';
const rect = (x: number, y: number, w: number, h: number, r: number) => poly([[x, y, r], [x + w, y, r], [x + w, y + h, r], [x, y + h, r]]);
const house = (l: number, r: number, top: number): string => poly([[12, 2.2, 2.3], [21.25, 8.9, 2.25], [21.25, 21.25, 2.25], [r, 21.25], [r, top, 1], [l, top, 1], [l, 21.25], [2.75, 21.25, 2.25], [2.75, 8.9, 2.25]]);
const sheet = poly([[8.5, 2.75, 2.5], [17.25, 2.75, 1.25], [20.5, 6, 1.25], [20.5, 16.25, 2.5], [8.5, 16.25, 2.5]]);
const files = (lines: string): Drawing => ({ shell: [rect(3.5, 7.75, 12, 13.5, 2), sheet], stroke: sheet + 'M8.5 7.75H5.5A2 2 0 0 0 3.5 9.75V19.25A2 2 0 0 0 5.5 21.25H13.5A2 2 0 0 0 15.5 19.25V16.25', lines });
const mailbox: Drawing = { shell: ['M2.75 14.25V11A4.25 4.25 0 0 1 7 6.75H17A4.25 4.25 0 0 1 21.25 11V14.25A1.25 1.25 0 0 1 20 15.5H4A1.25 1.25 0 0 1 2.75 14.25Z'], bars: 'M11.25 15.5V21.25M16 6.75V2.75H19', lines: 'M7 6.75A4.25 4.25 0 0 1 11.25 11V15.5M5.75 11.5H8.25' };
const database = (mid: number): Drawing => ({ shell: ['M4 5.75A8 3 0 0 1 20 5.75V18.25A8 3 0 0 1 4 18.25Z'], lines: `M4 5.75A8 3 0 0 0 20 5.75M4 ${mid}A8 3 0 0 0 20 ${mid}` });
const box = rect(2.75, 2.75, 18.5, 18.5, 4.5), P = 'M9 17V7H12.5A3.25 3.25 0 0 1 12.5 13.5H9', small = 'M7.25 14.75V6.25H10.5A2.5 2.5 0 0 1 10.5 11.25H7.25';
export const SET: [string, Drawing, string?][] = [
  ['database', database(12)], ['mailbox', mailbox], ['garage', { shell: [house(7, 17, 12.25)], bars: 'M7 15.75H17M7 19.25H17' }], ['files', files('M12.25 8H16.75M12.25 11.5H14.75')], ['parking', { shell: [box], lines: P, whole: P }],
  ['database-check', database(11), 'check'], ['mailbox-down', mailbox, 'down'], ['garage-star', { shell: [house(5.75, 11.5, 13.25)], bars: 'M5.75 16.42H11.5M5.75 19.58H11.5' }, 'star'], ['files-lock', files('M12.25 8H16.75'), 'lock'], ['parking-plus', { shell: [box], lines: small, whole: small }, 'plus'], ['parking-play', { shell: [box], lines: small, whole: small }, 'play'],
];
