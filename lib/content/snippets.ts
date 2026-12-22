export const SNIPS = [
  { id: 'button', name: 'Icon button with a label', lang: 'tsx', code: `import { Trash } from '@gr8rstudio/icons';

<button aria-label="Delete project" onClick={remove}>
  <Trash size={18} />
</button>` },
  { id: 'nav', name: 'Active link in a filled style', lang: 'tsx', code: `import { Home } from '@gr8rstudio/icons';

<a href="/" aria-current={active ? 'page' : undefined}>
  <Home size={20} variant={active ? 'fill' : 'line'} />
  Home
</a>` },
  { id: 'motion', name: 'Motion on hover, off for reduced motion', lang: 'tsx', code: `import { Bell } from '@gr8rstudio/icons';

// Uses the icon's own ring motion. People who ask for reduced motion see a still icon.
<Bell size={24} animate trigger="hover" />` },
  { id: 'dynamic', name: 'Icon chosen at runtime', lang: 'tsx', code: `import { DynamicIcon } from '@gr8rstudio/icons/dynamic';

<DynamicIcon name={item.icon} size={20} fallback={<span className="skeleton" />} />` },
  { id: 'theme', name: 'Two-tone icons from CSS variables', lang: 'tsx', code: `import { Folder } from '@gr8rstudio/icons';

// Single-color styles follow text color. Rich styles take hex values.
<span style={{ color: 'var(--brand)' }}>
  <Folder variant="duotone" />
</span>
<Folder variant="layered" color="#625BEE" color2="#F59EC4" />` },
] as const;
