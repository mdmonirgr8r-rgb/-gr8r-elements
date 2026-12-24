import type { Category } from './index';
export const CORE: Partial<Record<Category, string>> = {
  core: `
code-block|Code Block|developer|code-block|CodeBlock|Code with colors, line numbers, marked lines, wrap and copy.||i|
syntax-highlight|Syntax Highlighting|developer|code-block|SyntaxHighlight|Only the colored code, for use inside other components.||i|
code-tabs|Code Tabs|developer|code-block|CodeTabs|Several files in one place.||i|
copy-command|Copy Command|developer|code-block|CopyCommand|One line for the terminal, for four package managers.||i|
button|Button|core|button|Button|The main control. Five looks, three sizes.||i|
icon-button|Icon Button|core|button|IconButton|A button that shows only an icon. The name is required.||i|
input|Text Field|core|input|Input,Field|One line of text, with label, hint and error through Field.|Input|i|
textarea|Text Area|core|input|Textarea|Several lines. Grows with the text.|Textarea|i|
select|Select|core|select|Select|One choice from a short list.||i|
combobox|Combobox|core|combobox|Combobox|One choice from a long list that filters while you type.||i|
dropdown|Dropdown Menu|core|menu|Dropdown|Actions behind a button.|Dropdown|i|
dialog|Dialog|core|dialog|Dialog,DialogClose|A question or form above the page. Rises from the bottom on phones.||i|
popover|Popover|core|popover|Popover|More details beside a control.||i|
tooltip|Tooltip|core|tooltip|Tooltip|A short explanation on hover and focus.||i|
tabs|Tabs|core|tabs|Tabs,Segmented|Views of the same thing, and a control for a few settings.||i|
badge|Badge|core|badge|Badge|A short label.||s|
avatar|Avatar|core|avatar|Avatar|A person, as a picture or initials.||s|
card|Card|core|card|Card|The container of the library.||s|
table|Data Table|core|table|Table|A sortable table that becomes a list in a narrow box.|Table|i|
menu|Context Menu|core|menu|Menu|Actions on right click, the menu key or a long press.|Menu|i|
toast|Toaster|core|toast|Toaster,toast|A message that comes and goes. Errors stay until they are closed.|Toast|i|
progress|Progress Bar|core|progress|Progress|How far something is, or that it goes on.||a|
skeleton|Skeleton|core|skeleton|Skeleton|Holds the place of content that is loading.||a|
empty-state|Empty State|core|empty-state|EmptyState|What to do when there is nothing yet.||s|
error-state|Error State|core|empty-state|ErrorState|What went wrong and a way on.||i|
command-menu|Command Menu|core|command-menu|CommandMenu|Finds any action by name.||i|
navigation|Navigation|core|navigation|Navigation|Links in groups. Works with the link of your router.||i|
pagination|Pagination|core|pagination|Pagination|Page numbers, or "3 of 12" in a narrow box.||i|
switch|Switch|core|switch|Switch|Turns a setting on or off at once.||i|
collapsible|Collapsible|core|collapsible|Collapsible|One line that opens to more.||i|
error-boundary|Error Boundary|core|error-boundary|ErrorBoundary|Keeps one broken part from taking the page with it.||i|
icon|Icon|core|icon|Icon|120 line icons drawn by Gr8r Studio.||s|
desktop-sidebar|Desktop Sidebar|patterns|navigation|DesktopSidebar|The column of a desktop app. Folds to a rail of icons.||i|
mobile-navigation|Mobile Navigation|patterns|navigation|MobileNavigation|Main pages along the bottom of a phone, the rest behind a button.||i|
command-palette|Command Palette|patterns|command-menu|CommandPalette|Pages and actions behind Ctrl K.||i|
bottom-sheet|Bottom Sheet|patterns|dialog|BottomSheet|Rises from the bottom at any size.||i|
mobile-dialog|Mobile Dialog|patterns|dialog|MobileDialog|Fills a phone screen, a normal dialog on large ones.||i|
drawer|Drawer|patterns|dialog|Drawer|Slides in from the side, for details.||i|
resizable-panels|Resizable|patterns|resizable-panels|ResizablePanels|Panels with borders that can be dragged. One at a time in a narrow box.|Resizable Panels|i|
responsive-toolbar|Responsive Toolbar|patterns|toolbar|ResponsiveToolbar|Shows the actions that fit. The rest move into a menu.||i|
floating-action-button|Floating Action Button|patterns|toolbar|FloatingActionButton|The main action of a phone screen, near the thumb.||i|
`,
};
