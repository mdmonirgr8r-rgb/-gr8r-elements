/** Movements chosen after the redraw, one for each object: the part that moves in life is the part that moves here. */
const T = `star pop|plus grow-in|mail flap:d|download land:o0-1|upload launch:o0-1|microphone pulse:b|users hop:o|user pop|loader chase:o|wifi chase:o|rss chase:o|phone-call chase:o|radio-tower chase:o3-6|volume chase:o|live chase:o|nfc chase:d
tap-to-pay chase:o|satellite-dish chase:o1-2|hearing-aid chase:o|voice-wave chase:o|motion-sensor chase:o0-1|router chase:o1-2|wifi-hotspot chase:o|cell-tower chase:s|fiber-optic chase:g|server chase:f|server-rack chase:f|traffic-light chase:f
building chase:d|skyscraper chase:d|hospital chase:d|firework chase:o|party chase:o|sprinkler chase:o1-5|spray-can chase:g|spray-bottle chase:o|magic-wand chase:g|volcano chase:o|lidar chase:o|smoke-detector chase:o|air-purifier chase:o|home-hub chase:d
network-switch chase:d|cpu chase:o|coffee float-part:o|clock hands:d|watch hands:d|pomodoro hands:d|waiting-room hands:d|punch-clock hands:d
more seq:g|more-vertical seq:g|drag-handle seq:g|paste land:d|printer-3d slide:d1:2|unit-test seq:d|binary swap-in:o0-1:o2-3|iris-scan pulse:f|scatter-chart seq:g|braille keys:g|keyboard-nav keys:b|warehouse seq:d|constellation chase:g|wind-turbine turn:b+o0-2:12,9.25|zoom-out grow-in:d|fan turn:b:12.3,12.25|steering-wheel twist:d:12,12|washing-machine turn:d0:12,13.95|cement-mixer roll:b+d|archery-bow loose:o2-4|globe revolve:d1-2:12|globe-stand revolve:d|cassette pulse:s|lamp flash:b|bath drip:o4|camp-stove flicker:s|donut-chart turn|at-sign draw:o|arrow-up-left go-ul|radiation turn:f:12,12`;
export const PLAY = new Map(T.split(/[|\n]/).map((l) => l.trim().split(' ') as [string, string]));
/** Small symbols and statuses that move the way their full-size icon does. */
export const PLAY_MARK: Record<string, string> = { plus: 'grow-in', down: 'land', up: 'launch', star: 'pop', wifi: 'chase', volume: 'chase', users: 'hop' };
/** Clocks whose two hands were drawn as one line. */
export const CLOCKS = new Set(['clock', 'watch', 'pomodoro', 'waiting-room', 'punch-clock']);
/** Objects that have a sound of their own and used to borrow one. */
export const VOICE = new Map<string, string>(Object.entries({ xylophone: 'xylophone', maracas: 'maracas', tambourine: 'tambourine', harmonica: 'harmonica', accordion: 'accordion', violin: 'violin', 'table-tennis': 'ping-pong', 'archery-bow': 'bow', blender: 'blender', microwave: 'microwave', 'sewing-machine': 'sewing', jackhammer: 'jackhammer' }));
