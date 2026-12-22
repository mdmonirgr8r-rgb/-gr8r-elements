# Icon library audit

Counted from the source by `npm run audit`, after `npm run batches` validated every icon.

| Measure | Count |
| --- | --- |
| Unique icons | 10,451 |
| Original drawings | 943 |
| Symbol inside a frame, such as a tooth in a calendar | 5,461 |
| Drawing with a status, such as a locked folder | 4,047 |
| Combinations left out for looking like another icon | 314 |
| Visual styles | 13 |
| SVG assets validated | 135,863 |
| Identical SVG assets | 0 |
| Code exports validated | 156,765 |
| Categories | 77 |
| Icons with a motion | 10,451 |
| Movements in use | 128 |
| Distinct keyframe sets | 3,066 |
| Icons that keep moving while Motion is on | 9,869 |
| Icons with a sound | 10,451 |
| Synthesized sounds in use | 309 |
| Icons with separate sounds for two states | 31 |
| Layer names in use | 17,207 |
| Errors | 0 |

## How assets are classed

| Class | Count | Counted as unique icons |
| --- | --- | --- |
| Original drawings | 943 | Yes |
| Meaningful combinations | 9,508 | Yes, each has its own meaning and artwork |
| Style variants | 135,863 files, 13 per icon | No |
| Colour and size variants | Made on request, none stored | No |
| Near-duplicates | 314 found | No, left out of the library |
| Incomplete or invalid | 0 | No |

## What the strict audit removed

850 of the 10,508 icons counted before this audit were removed for weak meaning, not for broken artwork.

- 756 symbols in objects that added nothing: a mug, a trophy cup, a parachute, a postage stamp and a thought bubble, plus most symbols in a hexagon, an octagon and a seal.
- 94 status versions of animals and plants, such as a cat with a plus sign.

They were replaced by 97 new drawings and 20 new symbols. How to judge what is left: a combination stays when a product team could name the screen it belongs on, such as a tooth in a calendar for a dental appointment.

## How it was checked

- Every icon was rendered in the line style at 30 px and looked at on five contact sheets. The other 12 styles were looked at in samples and checked by code in full.
- Every pair of icons was compared at 24 px. Any two with fewer than 6 different pixels count as too close.
- A browser test watched every original drawing and a sample of the combinations move, in two styles each. All 10,451 animations were checked by code. The 943 originals were also swept in four styles, which found four animations that barely moved. All four were changed.

## Per category

| Category | Total | Original | In a frame | With a status |
| --- | --- | --- | --- | --- |
| Interface | 77 | 30 | 0 | 47 |
| Arrows | 31 | 31 | 0 | 0 |
| Actions | 28 | 28 | 0 | 0 |
| Communication | 120 | 20 | 0 | 100 |
| Files & Documents | 301 | 20 | 0 | 281 |
| Business | 218 | 20 | 0 | 198 |
| Finance | 259 | 20 | 0 | 239 |
| E-commerce | 223 | 20 | 0 | 203 |
| Technology | 223 | 20 | 0 | 203 |
| Development | 93 | 20 | 0 | 73 |
| Devices | 309 | 20 | 0 | 289 |
| Security | 81 | 20 | 0 | 61 |
| Healthcare | 86 | 20 | 0 | 66 |
| Education | 146 | 20 | 0 | 126 |
| Media | 170 | 20 | 0 | 150 |
| Social | 20 | 20 | 0 | 0 |
| Charts | 70 | 20 | 0 | 50 |
| Navigation | 102 | 20 | 0 | 82 |
| Weather | 32 | 20 | 0 | 12 |
| Nature | 20 | 20 | 0 | 0 |
| Food | 156 | 20 | 0 | 136 |
| Travel | 131 | 20 | 0 | 111 |
| Transport | 210 | 20 | 0 | 190 |
| Home | 166 | 20 | 0 | 146 |
| Tools | 68 | 20 | 0 | 48 |
| Design | 40 | 20 | 0 | 20 |
| Productivity | 117 | 20 | 0 | 97 |
| Accessibility | 20 | 20 | 0 | 0 |
| Science | 20 | 20 | 0 | 0 |
| Gaming | 109 | 20 | 0 | 89 |
| Smart Home | 222 | 12 | 0 | 210 |
| AI & Automation | 103 | 12 | 0 | 91 |
| Robotics | 75 | 12 | 0 | 63 |
| Audio Equipment | 108 | 12 | 0 | 96 |
| Video Conferencing | 33 | 12 | 0 | 21 |
| Cloud & Data | 62 | 12 | 0 | 50 |
| Privacy | 53 | 12 | 0 | 41 |
| Digital Payments | 53 | 12 | 0 | 41 |
| Logistics | 58 | 12 | 0 | 46 |
| Energy | 33 | 12 | 0 | 21 |
| Engineering | 37 | 12 | 0 | 25 |
| Architecture | 54 | 12 | 0 | 42 |
| Professional Services | 16 | 16 | 0 | 0 |
| Sports | 44 | 20 | 0 | 24 |
| Agriculture | 34 | 20 | 0 | 14 |
| Photography | 121 | 10 | 0 | 111 |
| Industrial Equipment | 44 | 12 | 0 | 32 |
| Clothing & Fashion | 52 | 16 | 0 | 36 |
| Kitchen | 57 | 12 | 0 | 45 |
| Networking | 29 | 8 | 0 | 21 |
| Space | 8 | 8 | 0 | 0 |
| Kids & Toys | 8 | 8 | 0 | 0 |
| Beauty & Care | 8 | 8 | 0 | 0 |
| Camping & Outdoors | 8 | 8 | 0 | 0 |
| Holidays | 8 | 8 | 0 | 0 |
| Sea Life | 8 | 8 | 0 | 0 |
| Musical Instruments | 8 | 8 | 0 | 0 |
| File Types | 133 | 0 | 133 | 0 |
| Folders | 121 | 0 | 121 | 0 |
| Calendar & Events | 143 | 0 | 143 | 0 |
| Map Markers | 118 | 0 | 118 | 0 |
| Topics & Messages | 148 | 0 | 148 | 0 |
| Insurance & Protection | 108 | 0 | 108 | 0 |
| Apps & Screens | 1,090 | 0 | 1090 | 0 |
| Records & Cards | 579 | 0 | 579 | 0 |
| Shipments | 295 | 0 | 295 | 0 |
| Tickets | 95 | 0 | 95 | 0 |
| Giving & Care | 251 | 0 | 251 | 0 |
| Symbols & Badges | 370 | 0 | 370 | 0 |
| Awards | 90 | 0 | 90 | 0 |
| Signs & Flags | 389 | 0 | 389 | 0 |
| Systems | 305 | 0 | 305 | 0 |
| Containers | 208 | 0 | 208 | 0 |
| Merchandise | 65 | 0 | 65 | 0 |
| Places | 389 | 0 | 389 | 0 |
| Learning & Talks | 288 | 0 | 288 | 0 |
| Discovery | 276 | 0 | 276 | 0 |
