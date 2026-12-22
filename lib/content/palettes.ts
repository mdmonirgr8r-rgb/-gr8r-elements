export const PALETTES = [
  { id: 'iris', name: 'Iris', use: 'Product and SaaS', colors: ['#171440', '#4C45D6', '#8C86F5', '#F59EC4', '#F4F3FF'] }, { id: 'harbor', name: 'Harbor', use: 'Finance and tools', colors: ['#0B2239', '#1B5FC1', '#5FA8F5', '#F2B84B', '#F1F6FC'] },
  { id: 'grove', name: 'Grove', use: 'Health and food', colors: ['#10291F', '#0D7A57', '#57C79C', '#FFD35C', '#EFF8F2'] }, { id: 'kiln', name: 'Kiln', use: 'Editorial and craft', colors: ['#2B1512', '#B5372B', '#F0806B', '#FFC24B', '#FFF4EE'] },
  { id: 'orchid', name: 'Orchid', use: 'Beauty and culture', colors: ['#2C1029', '#A3277E', '#E77BBF', '#8C7BFF', '#FDF1F9'] }, { id: 'graphite', name: 'Graphite', use: 'Developer tools', colors: ['#111318', '#3D4663', '#8790AB', '#5FE0B4', '#F3F4F7'] },
  { id: 'citrus', name: 'Citrus', use: 'Events and campaigns', colors: ['#26230A', '#8A6A00', '#F5C518', '#FF6B3D', '#FFFBEA'] }, { id: 'tide', name: 'Tide', use: 'Travel and wellness', colors: ['#06292B', '#0B7377', '#4CC0BC', '#FF9B85', '#ECF9F8'] },
] as const;
const lum = (h: string) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
export const readable = (bg: string) => (contrast(bg, '#ffffff') >= contrast(bg, '#171717') ? '#ffffff' : '#171717');
