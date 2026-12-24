export interface Note { responsive: string; a11y: string; keys?: Record<string, string>; /** What moves, and why. */ motion?: string; /** When to use it, and when not. */ use?: string }
/** Behavior by source file: how it adapts, and how it works without a mouse or a screen. */
export const NOTES: Record<string, Note> = {
  'agent-avatar': {
    responsive: 'Scales with `size`. A group counts the agents that do not fit.',
    a11y: 'Read as the name and the state. Set `decorative` when the name stands beside it, so it is not read twice.',
  },
  'agent-status': {
    responsive: 'Long text is cut at the end. The capsule is 44 px high under a finger.',
    a11y: 'Each state has its own shape, color and word, so color is never the only sign. The spinning ring stops with reduced motion.',
  },
  'agent-profile': {
    responsive: 'Below 448 px the picture stands above the text and the numbers use two columns.',
    a11y: 'The profile is an article with the name as its heading. Facts are a description list.',
  },
  'agent-switcher': {
    responsive: 'The list is at most as wide as the screen. The name of the chosen agent is cut, never the button.',
    a11y: 'The button says which agent is chosen. The chosen agent is marked with `aria-current`.',
    keys: { 'Enter, Space': 'Open the list, choose an agent', 'Up, Down': 'Move in the list', Escape: 'Close' },
  },
  'agent-activity': {
    responsive: 'Text wraps, the time stays on the right.',
    a11y: 'A list. Every time carries a machine readable date.',
  },
  'agent-timeline': {
    responsive: 'Clock times disappear below 448 px, durations stay. Runs with many steps fold.',
    a11y: 'An ordered list. The running step has `aria-current="step"`, and each title is followed by its state for screen readers.',
    keys: { 'Enter, Space': 'Open or select a step' },
  },
  'agent-execution-card': {
    responsive: 'Facts use two columns, four from 448 px. Use the compact card in lists and on phones.',
    a11y: 'State changes are announced politely. Pause, stop and retry are real buttons with names.',
  },
  'agent-state': {
    responsive: 'Buttons stand below the text and wrap.',
    a11y: 'A status region. A failure is an alert and is read at once.',
  },
  'agent-handoff': {
    responsive: 'The two agents stand below each other under 384 px, and the line turns.',
    a11y: 'One group that is read as "Handoff from A to B, done". Nothing pulses with reduced motion.',
  },
  'agent-response': {
    responsive: 'Sources stand side by side from 576 px.',
    a11y: 'Reasoning, answer and sources are read in that order.',
  },
  'agent-workflow': {
    responsive:
      'In a box narrower than 448 px the steps are shown as a list. The canvas can be opened there too, and answers to pinch and drag.',
    a11y: 'Everything that can be done by dragging can also be done with keys and buttons. Each step is read with its state and what follows.',
    keys: {
      'Arrow keys': 'Go to the nearest step in that direction',
      'Enter, Space': 'Select, or finish a connection',
      C: 'Start a connection from this step',
      '+ and -': 'Zoom',
      '0': 'Show everything',
      Escape: 'Stop connecting',
    },
  },
  'workflow-patterns': {
    responsive: 'Steps, lanes and branches stack in a narrow box and stand side by side in a wide one.',
    a11y: 'Ordered and unordered lists with states in words. Skipped ways keep readable contrast.',
  },
  'agent-routing': {
    responsive: 'Members use two columns from 512 px.',
    a11y: 'The chosen agent is marked with an icon that is read as "Chosen".',
  },
  'execution-playback': {
    responsive: 'The time line moves to its own row below 448 px.',
    a11y: 'The time line is a native slider. Every event is announced as it happens.',
    keys: { 'Left, Right': 'Move through time', Space: 'Play or pause, on the play button' },
  },
  chat: {
    responsive:
      'The column is at most 720 px wide. In a narrow box the agent name moves above the text. The field keeps clear of the home bar of a phone.',
    a11y: 'Messages are a log. While text arrives only "Writing an answer" is announced, then "Answer complete".',
    keys: { Enter: 'Send', 'Shift and Enter': 'New line' },
  },
  'streaming-text': {
    responsive: 'Long words and addresses break. Code scrolls inside its own block.',
    a11y: 'Announces start and end, not every word. HTML in the text is never run, and only web, mail and page links become links.',
  },
  'thinking-indicator': {
    responsive: 'One line that is cut at the end.',
    a11y: 'A status region. The time is hidden from screen readers.',
  },
  'prompt-input': {
    responsive: 'Text is 16 px on phones, so the browser does not zoom in. Buttons are 44 px under a finger.',
    a11y: 'The field has a name and says how Enter works. Enter does not send while a Japanese, Chinese or Korean word is being written.',
    keys: { Enter: 'Send', 'Shift and Enter': 'New line' },
  },
  'citation-card': {
    responsive: 'The passage is cut after three lines.',
    a11y: 'A link when the source has a web address, plain text otherwise.',
  },
  'message-actions': {
    responsive: 'Always visible, because touch screens have no hover.',
    a11y: 'The chosen thumb is marked as pressed. Copying is announced.',
  },
  'tool-call': {
    responsive: 'The duration hides below 320 px. Data scrolls inside its own box.',
    a11y: 'The card is read with kind, name and state. Errors are alerts.',
    keys: { 'Enter, Space': 'Open or close the details' },
  },
  approval: {
    responsive: 'Buttons fill two equal columns below 384 px. Labels stand above values.',
    a11y: 'No answer is chosen in advance, and nothing is approved by Enter alone. Once decided, the buttons are gone and the answer stays.',
  },
  'action-confirmation': {
    responsive: 'A sheet from the bottom on phones, a dialog above.',
    a11y: 'Focus stays inside and returns to the button. Holding has an equal for the keyboard: press twice within five seconds.',
    keys: { Escape: 'Cancel', Enter: 'Press the focused button' },
  },
  'human-review': {
    responsive: 'Text wraps, the time stays at the end of the line.',
    a11y: 'An ordered list. Round pictures are people, square ones are agents, and the name is always written.',
  },
  metric: {
    responsive: 'The small course hides below 180 px.',
    a11y: 'Screen readers hear the final number, not the counting. "Up" and "Down" are read with the change.',
  },
  chart: {
    responsive: 'Drawn at the real width. Labels on the axis thin out when there is less room.',
    a11y: 'Every chart can be shown as a table. Colors were checked for color blindness in both themes, and the values can be read with the arrow keys.',
    keys: { 'Left, Right': 'Read the values', Escape: 'Stop reading' },
  },
  'pie-chart': {
    responsive: 'The list of parts moves below the circle under 384 px.',
    a11y: 'All shares are in the name of the picture, in the list, and in the table.',
  },
  heatmap: {
    responsive: 'Cells share the width. Labels on the axis thin out.',
    a11y: 'One color from light to strong. Values can be read with the arrow keys or in the table.',
    keys: { 'Arrow keys': 'Read the cells' },
  },
  'agent-analytics': {
    responsive: 'Tiles and groups of bars stack in a narrow box.',
    a11y: 'The same frame as all charts: a table is one press away.',
  },
  'code-block': {
    responsive: 'Long lines scroll, or wrap when you choose so.',
    a11y: 'The code can be focused and scrolled with the keyboard. Copying is announced.',
  },
  'json-viewer': {
    responsive: 'Long values break. Text of more than 240 characters opens on request.',
    a11y: 'A tree whose branches are buttons with an open or closed state.',
    keys: { 'Enter, Space': 'Open or close a branch' },
  },
  terminal: {
    responsive: 'Lines wrap in place of scrolling sideways.',
    a11y: 'A log region that can be focused and scrolled.',
  },
  'log-viewer': {
    responsive: 'Time and source hide in a narrow box. They are shown when a line is opened.',
    a11y: 'A list box. Levels are written, not only colored.',
    keys: { 'Up, Down': 'Go from line to line' },
  },
  'event-inspector': {
    responsive:
      'List and content stand side by side from 576 px. Below that, content replaces the list, with a way back.',
    a11y: 'The open event is marked with `aria-current`.',
  },
  'execution-trace': {
    responsive: 'In a narrow box each bar moves below its name.',
    a11y: 'Each part is a button that tells start and share in words.',
  },
  'api-viewer': {
    responsive: 'Addresses break at any place.',
    a11y: 'Headers are a description list. Values of secret headers are never shown.',
  },
  button: {
    responsive: 'At least 44 px high under a finger.',
    a11y: 'A native button. `loading` keeps the width, sets `aria-busy` and blocks presses.',
    keys: { 'Enter, Space': 'Press' },
  },
  input: {
    responsive: 'Text is 16 px on phones, so the browser does not zoom in.',
    a11y: 'Field connects label, hint and error. The border has less than 3:1 contrast by default and gets stronger when the device asks for more contrast.',
  },
  select: {
    responsive: 'The list keeps inside the screen. Items are 44 px high under a finger.',
    a11y: 'Built on Radix Select.',
    keys: { 'Enter, Space': 'Open and choose', 'Up, Down': 'Move', Letters: 'Jump to an item', Escape: 'Close' },
  },
  combobox: {
    responsive: 'The list is as wide as the field.',
    a11y: 'Follows the combobox pattern with an active descendant: focus stays in the field.',
    keys: { 'Up, Down': 'Move', Enter: 'Choose', Escape: 'Close' },
  },
  menu: {
    responsive: 'Keeps inside the screen. A long press opens the context menu on touch screens.',
    a11y: 'Built on Radix menus.',
    keys: { 'Up, Down': 'Move', Enter: 'Run the action', Escape: 'Close' },
  },
  dialog: {
    responsive: 'Rises from the bottom on phones, where the buttons fill the width and stack.',
    a11y: 'Built on Radix Dialog. Focus stays inside and returns when it closes.',
    keys: { Escape: 'Close', Tab: 'Next control inside' },
  },
  popover: {
    responsive: 'Never wider than the screen. Turns to the side with room.',
    a11y: 'Built on Radix Popover. The panel has a name.',
    keys: { Escape: 'Close' },
  },
  tooltip: {
    responsive: 'Does not show on touch screens. Never put anything important in it.',
    a11y: 'Also shows on keyboard focus.',
    keys: { Escape: 'Hide' },
  },
  tabs: {
    responsive: 'The bar scrolls sideways when there are more tabs than room.',
    a11y: 'Tabs are built on Radix. The segmented control is a radio group.',
    keys: { 'Left, Right': 'Change the view' },
  },
  badge: { responsive: 'Long text is cut at the end.', a11y: 'Plain text. The color only repeats what the word says.' },
  avatar: { responsive: 'Scales with `size`.', a11y: 'Read as the name of the person.' },
  card: {
    responsive: 'It is the container that components inside measure.',
    a11y: 'A section, article or div. The title is a heading.',
  },
  table: {
    responsive: 'Below 448 px each row becomes a small list.',
    a11y: 'A real table with a caption. Sort buttons say the direction.',
    keys: { Enter: 'Open a row, sort a column' },
  },
  toast: {
    responsive: 'Always at the bottom on phones, above the home bar.',
    a11y: 'Status messages are polite, errors are alerts and stay until closed.',
  },
  progress: { responsive: 'Fills its container.', a11y: 'A progress bar with a name and a value in words.' },
  skeleton: { responsive: 'Fills its container.', a11y: 'Read once as "Loading".' },
  'empty-state': {
    responsive: 'Centered, with a short line length.',
    a11y: 'An error state is an alert. Technical text is folded away.',
  },
  'command-menu': {
    responsive: 'Fills the top of a phone screen, floats on larger ones.',
    a11y: 'Focus stays in the field, the active action is announced.',
    keys: { 'Ctrl K, Command K': 'Open', 'Up, Down': 'Move', Enter: 'Run', Escape: 'Close' },
  },
  navigation: {
    responsive: 'Use the sidebar on large screens and the bar at the bottom on phones.',
    a11y: 'The open page has `aria-current="page"`. Icons alone keep their names.',
  },
  pagination: {
    responsive: 'Shows "3 of 12" below 384 px.',
    a11y: 'A navigation region. Every number is read as "Page 3".',
  },
  switch: {
    responsive: 'The whole row can be pressed.',
    a11y: 'Built on Radix Switch. The label belongs to the control.',
    keys: { Space: 'Turn on or off' },
  },
  collapsible: {
    responsive: 'The line is 44 px high under a finger.',
    a11y: 'The button says if it is open. Closed content cannot be focused.',
    keys: { 'Enter, Space': 'Open or close' },
  },
  'error-boundary': {
    responsive: 'The message fills the place of the broken part.',
    a11y: 'The message is an alert with a button to try again.',
  },
  icon: {
    responsive: 'Scales with `size`. Lines get slightly thicker below 18 px.',
    a11y: 'Hidden from screen readers until it gets a `label`.',
  },
  'resizable-panels': {
    responsive: 'Below 768 px one panel is open and a switch goes to the others.',
    a11y: 'Each border is a separator that can be focused and moved.',
    keys: { 'Left, Right': 'Move the border' },
  },
  toolbar: {
    responsive: 'Measures its width and moves what does not fit into a menu, in the same order.',
    a11y: 'A toolbar with a name. Actions in the menu keep their names and states.',
  },
};
