import type { Category } from './index';
export const CORE: Partial<Record<Category, string>> = {
  core: `
work-progress|Work Progress|signature|work-progress|WorkProgress|Progress that looks like the work: pages are marked, beads moved, strands braided.|loading,bar|a||3.0.0
quiet-hours|Quiet Hours|signature|quiet-hours|QuietHours|A time without agents. Pull both ends along the way of the sun.|range,do not disturb,schedule|i||3.0.0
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
woven-ground|Woven Ground|core-more|weave|Weave|A ground of fine woven dots for the space behind a card. Every name gives another picture.|background,dither|a||2.2.0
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
breadcrumb|Breadcrumb|core-more|basics|Breadcrumb|The way back up. Long paths fold their middle away.|path|i||2.0.0
checkbox|Checkbox|core-more|form-controls|Checkbox|One thing that can be chosen on its own, or partly.||i||2.0.0
color-picker|Color Picker|core-more|form-controls|ColorPicker|A color from a short list, by its hex value, or with the system picker.|swatches|i||2.0.0
date-picker|Date Picker|core-more|date-picker|DatePicker,Calendar|One day, by mouse, finger or keyboard.|calendar|i||2.0.0
date-range-picker|Date Range Picker|core-more|date-picker|DateRangePicker|From one day to another, with the usual ranges in one press.|period|i||2.0.0
dropzone|Dropzone|core-more|form-controls|Dropzone|Files by drop or dialog, with progress and a reason when one is refused.|file upload|i||2.0.0
filter-menu|Filter Menu|core-more|overlays|FilterMenu|Several filters behind one button. What is on stands beside it.|facets|i||2.0.0
form-field|Form Field|core-more|input|Field|Label, hint and error around any input, wired up for screen readers.|label|i||2.0.0
hover-card|Hover Card|core-more|overlays|HoverCard|More about a link before it is opened.|preview card|i||2.0.0
kbd|Kbd|core-more|basics|Kbd|Keys as they stand on the keyboard.|shortcut|s||2.0.0
notification-stack|Notification Stack|core-more|notices|NotificationStack|Several notices in the room of one, that fan out when opened.|alerts|i||2.0.0
number-input|Number Input|core-more|form-controls|NumberInput|A number with buttons and arrow keys for one step.|stepper|i||2.0.0
otp-input|OTP Input|core-more|form-controls|OtpInput|A code from a message, that can be typed or pasted.|verification code|i||2.0.0
profile-menu|Profile Menu|core-more|overlays|ProfileMenu|Who is signed in, and what belongs to the account.|account menu|i||2.0.0
progress-tracker|Progress Tracker|core-more|stepper|ProgressTracker|Where something stands in a fixed order.|steps|s||2.0.0
project-card|Project Card|core-more|notices|ProjectCard|One project: what it is, who works on it, how far it is.||s||2.0.0
rating|Rating|core-more|form-controls|Rating|How good something was, as stars that work like radio buttons.|stars|i||2.0.0
reaction-bar|Reaction Bar|core-more|toggle-group|ReactionBar|Short answers to a message, with counts.|emoji|i||2.0.0
scroll-area|Scroll Area|core-more|basics|ScrollArea|A region that scrolls, with soft edges that show there is more.||i||2.0.0
segmented-control|Segmented Control|core-more|tabs|Segmented|A choice between a few settings.|switcher|i||2.0.0
separator|Separator|core-more|basics|Separator|Divides two groups, with or without a word.|divider|s||2.0.0
setup-guide|Setup Guide|core-more|stepper|SetupGuide|The first steps in a new product, with the next one unfolded.|checklist,onboarding|i||2.0.0
spinner|Spinner|core-more|basics|Spinner|Something short is loading.|loader|a||2.0.0
stepper-form|Stepper Form|core-more|stepper|StepperForm|A long form in parts, with a check before each step.|wizard|i||2.0.0
tag-input|Tag Input|core-more|form-controls|TagInput|Several short words in one field.|chips|i||2.0.0
time-picker|Time Picker|core-more|date-picker|TimePicker|A time of day, typed or from a list.|clock|i||2.0.0
tips-panel|Tips Panel|core-more|notices|TipsPanel|Short hints, one at a time.|hints|i||2.0.0
toggle-group|Toggle Group|core-more|toggle-group|ToggleGroup|Several settings that can each be on or off.||i||2.0.0
tree-view|Tree View|core-more|tree-view|TreeView|Things inside things: folders, scopes, categories.|file tree|i||2.0.0
app-shell|App Shell|core-more|app-shell|AppShell|The frame of an app in four forms: flat, floating, inset and island.|layout,sidebar|i||2.0.0
settings-section|Settings Section|core-more|app-shell|SettingsSection,SettingRow|One topic of a settings page, with its words beside its controls.|preferences|s||2.0.0
`,
};
