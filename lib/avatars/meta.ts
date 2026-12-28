import type { AvatarMeta, CharacterType, Pack } from './types';
/* id | name | type | colors | tags | what it is. One line for each avatar. A new avatar is a line here and a drawing in packs/. */
const T: Record<string, CharacterType> = { a: 'Agent', r: 'Robot', c: 'Creature', n: 'Animal', o: 'Object', m: 'Man', s: 'Shape' };
const LIST: Record<Pack, string> = {
  solid: `pomo|Pomo|c|8fbf3a|glazed,fruit,pear,garden|A pear with short arms and all the time in the world.
grum|Grum|c|a9abb9 6ea35a|clay,stone,moss,calm|Three stones that found their balance. Moss included.
dune|Dune|c|e8a04b c8452f|soft,hood,scarf,desert|A hooded wanderer with a scarf for sandy days.
nib|Nib|o|f2b632 ee7d86|plastic,pencil,writing,school|A pencil that would rather draw than write.
tuft|Tuft|c|ff8f7a 7a2d5c|fur,fluffy,antlers,forest|All fluff, two small antlers and no comb.
bolo|Bolo|o|d9a441 7a4a2a|metal,bell,alert,gold|A bell that only rings when it matters.
kelp|Kelp|c|2fa98c f6c945|plastic,sea,feelers,wave|A sea sprout that waves back.
mitt|Mitt|o|d8564a fff1e2|soft,wool,winter,warm|One half of a pair. He is still looking.
loaf|Loaf|o|d08a45 f5d9a8|clay,bread,baker,morning|Fresh since five in the morning.
quip|Quip|o|6c63e8 f9c74f|plastic,chat,speech,message|A speech bubble that finally speaks for itself.
rook|Rook|o|e7e3da d8b04a|plastic,chess,tower,plan|A chess piece that always thinks in straight lines.
umber|Umber|c|6f4fc0 ffd98f|plastic,mushroom,forest,shade|A mushroom who lends out his shade.
tusk|Tusk|n|5c7f9e|plastic,walrus,sea,ice|A walrus with impeccable manners at dinner.
cask|Cask|o|a96a3a d5d9df|clay,barrel,wood,cellar|A barrel that gets better with age.
plume|Plume|n|2e7fd0 f25c54|soft,bird,feathers,crest|A bird with a crest and an opinion.
pret|Pretz|o|b3652c|clay,snack,knot,salt|Twisted, salted, and proud of it.
orrin|Orrin|m|d9443a 33567a|clay,beard,hat,sailor|A bearded man who knits his own hats.
bram|Bram|m|c9a15b 5a6b3c|clay,cap,moustache,driver|He drives, he parks, he says little.
magma|Magma|c|2b2230 ff5a14|lava,volcano,fire,warm|A small volcano with a long temper.
skipp|Skipp|c|f4f0ea ff8a4c|plastic,comet,space,fast|A comet that is always just leaving.`,
  isometric: `wick|Wick|m|3566c9 b06f35|postman,letters,bag,delivery|Brings letters, also the ones nobody wants.
basil|Basil|m|f4f2ee c98458|chef,cook,hat,kitchen|A cook. His hat is half of him.
lander|Lander|m|e8ecf4 ff8a4c|astronaut,space,helmet,explorer|Has just landed and has questions.
moss|Moss|m|7fae4d e2b155|gardener,plants,straw hat,green|Talks to plants. They answer.
flint|Flint|m|f3b52f c8553d|miner,pickaxe,lamp,work|Works where it is dark and likes it there.
carton|Carton|n|d9a066|cat,box,delivery,home|A cat that found a box and became one.
snax|Snax|o|e0406a ffd56b|vending machine,snacks,office,food|Sells snacks and small talk.
waddle|Waddle|n|2b3a55 ffab3d|penguin,ice,bow tie,evening|Dressed for the evening since morning.
fir|Fir|o|2b7d59 ffd056|tree,winter,forest,snow|Holds a little snow all year.
lacto|Lacto|o|eef4ff 4c86ff|milk,carton,breakfast,fresh|Always fresh, never spilled.
spike|Spike|o|4ea65c d77a4a|cactus,plant,desert,pot|Wants a hug and knows it is difficult.
girder|Girder|m|ff8a2b e2574c|builder,helmet,construction,beam|Carries more than he should.
flurry|Flurry|c|eef5fd d9444f|snowman,winter,scarf,hat|Is fine as long as it is cold.
crest|Crest|m|a7b2c6 7b3fc0|knight,shield,armor,guard|Guards a door that nobody uses.
gale|Gale|o|f7e6cc c5673f|windmill,wind,energy,field|Turns with every opinion of the wind.
route|Route|o|ffc233 2c3e63|bus,travel,city,transport|Stops for everyone.
fader|Fader|m|6a43d9 ffcf3d|dj,music,headphones,party|Knows what you want to hear next.
arcade|Arcade|o|2f4fd0 ff5d8f|game,machine,joystick,screen|One more round, always.
gable|Gable|o|d9604a ffe3c2|house,home,chimney,door|Keeps a light on for you.
woolly|Woolly|n|f7f1e6 5d5060|sheep,wool,farm,soft|Soft on the outside, softer inside.`,
  bots: `relay|Relay|a|3d7bff ff4f55|wings,communication,mail,messages,inbox|Sorts your messages and answers the easy ones.
syntax|Syntax|a|ff9a1f 2a1f66|coding,developer,code,braces|Writes code between two braces and closes both.
folio|Folio|a|17a289 fff4dc|research,reading,book,sources|Reads everything and tells you where it was.
hue|Hue|a|f3dcc0 ff5d5d|creative,design,color,paint|Mixes colors until one of them is right.
cron|Cron|a|ff7a3d fff3e6|automation,schedule,clock,time|Does the same thing every morning, gladly.
pivot|Pivot|a|2f7bff eef4ff|data,analysis,chart,numbers|Has a chart where others have hair.
scribe|Scribe|a|5b45c9 f4c65d|writing,text,ink,copy|A drop of ink with something to say.
ledger|Ledger|a|f6c24d|finance,money,invoice,accounting|Counts it twice and is happy when it matches.
beacon|Beacon|a|e5484d fff1b8|alerts,monitoring,light,warning|Sees trouble long before it arrives.
patch|Patch|a|5fbf5a 23443a|debugging,bug,repair,tests|A bug that changed sides.
vault|Vault|a|33415c 77f0c5|security,lock,privacy,access|Knows every secret and tells none.
pinpoint|Pinpoint|a|ee4b7b|maps,location,travel,delivery|Always knows where it stands.
murmur|Murmur|a|8f6dff|voice,speech,sound,calls|Listens first. Then it talks.
sift|Sift|a|f2a93b e6f6ff|search,find,magnifier,lookup|Looks at the world through its own face.
tempo|Tempo|a|b9612f ffe9cf|planning,calendar,rhythm,meetings|Keeps the beat of your week.
merge|Merge|a|ff8a5c 4e7dff|versions,git,team,review|Two halves that have agreed.
nimbus|Nimbus|a|b9d6ff ff9ec4|cloud,deployment,launch,hosting|Takes your work up and keeps it there.
prism|Prism|a|8a6bff ff4f7b|glass,rainbow,vision,images,light,recognition|Takes light in and gives colors back.
concierge|Concierge|a|b52d49 f4c65d|support,service,help,hotel|Takes your bags and your questions.
loom|Loom|a|26224a ff6f91|workflow,automation,connections,threads|Threads go in tangled and leave in order.`,
  robots: `hatch|Hatch|r|f2efe8 ff7b45|helper,antenna,screen,friendly|Halfway out of the egg, curious about everything.
tread|Tread|r|3558c9 ff9d5c|vehicle,wheels,scout,slow|Low, wide, and impossible to tip over.
tripod|Tripod|r|c3ccd8 ff6b4a|legs,lens,survey,outdoor|Stands anywhere and stares at everything.
peri|Peri|r|2f8f83 f7c548|neck,lookout,guard,tall|Has a neck for seeing over things.
orbit|Orbit|r|6b5bd6 e8d7a8|space,ring,floating,satellite|Runs rings around itself.
kettle|Kettle|r|b5573a ffcf7a|copper,kitchen,tea,steam,home|Whistles while it works.
toast|Crumb|r|dfe5ec ff6b4a|kitchen,toaster,breakfast,home|Pops up with good ideas at breakfast.
hammer|Hammond|r|e2574c 2a2e38|builder,wide,workshop,strong|A wide head for wide problems.
lantern|Lantern|r|ff9a1a 23343f|flame,glass,light,night,camping,warm|Keeps the night at arm's length.
fathom|Fathom|r|c98d3d 10222b|diving,sea,brass,explorer|Goes deeper than anyone asked for.
rover|Rover|r|e9ecf1 4c9bff|vehicle,space,antenna,explorer|Brings back stones and stories.
stack|Stack|r|ef6f5a 59b894|rings,toy,colorful,balance|Built from the top down by a child.
lensie|Focus|r|2a2e38 d9dee6|camera,photo,lens,picture|Never blinks at the wrong moment.
dish|Dish|r|53b7a8 e9ecf1|antenna,radio,signal,listening|Listens to very far away.
pincer|Pincer|r|ff7a59 2a2e38|crab,claws,sea,sorting|Sorts small things with great care.
bulk|Bulk|r|3f6fd1 f3b52f|strong,guard,heavy,lifting|Opens jars. All of them.
scope|Scope|r|c98d3d e9ecf1|telescope,space,stars,brass|Saw it first, a long time ago.
lift|Lift|r|f28c38 2a2e38|forklift,warehouse,delivery,logistics|Puts everything where it belongs.
hive|Hive|r|f2b632 2a2e38|bee,swarm,honey,team|One of many, and glad about it.
anvil|Anvil|r|6d7788 ff7b45|smith,metal,workshop,solid|Takes a hit and carries on.`,
  abstract: `terra|Terra|s|0b5c6b ffe6b0|layers,map,shore,organic|The layers of one shore, seen from above.
nastro|Nastro|s|ff4f8b ff8a5c|ribbon,gradient,loop,motion|One ribbon that never finds its end.
mercur|Mercur|s|9fb0d8|liquid,drop,metal,fluid|A drop, caught in the moment of falling apart.
onda|Onda|s|a03bff ff5fa2|wave,bars,sound,rhythm|Bars that breathe in turn.
fibon|Fibon|s|ffb84d ff4f8b|beads,dots,spiral,seeds,growth|Two hundred beads and one angle.
duetto|Duetto|s|ff6a4d 2f7bff|circles,overlap,pair,color|Two thoughts, one of them see-through.
agata|Agate|s|6d3f8f ffc7b8|stone,rings,mineral,layers|A stone a river worked on for a long time.
polvo|Polvo|s|2f5bff 12a594|dots,halftone,print,dust|Dots that agree on a form from far away.
quarto|Quarto|s|ff7a3d ffe9a8|squares,turn,paper,layers|Sheets, turned one by one.
trefol|Trefol|s|7a5cf0 2fa3c9|chrome,metal,knot,loop,line,endless|A knot with three loops and no beginning.
fumo|Fumo|s|5b6bff ffd0ea|smoke,air,floating,soft|Smoke that decided to stay.
penombra|Penombra|s|f0468a 5b2bd0|gradient,light,glow,evening|Light from behind a corner.
corda|Corda|s|2b1c5c ff5f6d|threads,lines,circle,tension|Threads pulled tight across a ring.
cascata|Cascata|s|1c6be0 bfe4ff|water,splash,blue,layers|Water, a moment after the stone.
trama|Trama|s|ff3d6e ff9a3d|grid,check,bulge,pattern|A grid that somebody leaned on.
ingoio|Ingoio|s|b4dc2c 23380a|blob,soft,round,organic|Something soft that swallowed something round.
scala|Scala|s|21406b 8fe0ff|steps,stairs,bars,blue|A stair that goes up on both sides.
orbita|Orbita|s|6b4dff 37c9a5|moons,orbit,space,turning|Eight moons and their host.
duna|Duna|s|e56d48 572a5e|landscape,sun,waves,desert|A desert that dreams of the sea.
piega|Piega|s|ffcf5a d98a14|paper,fold,facets,origami|Paper, folded until it had a character.`,
  geometric: `strix|Strix|n|4a35b0 ff9d2e|wood,owl,bird,night,wise|An owl from the turning lathe. Best after dark.
tuco|Tuco|n|141a33 ff7a3c|lacquer,toucan,bird,bill,jungle|His bill is larger than his opinion.
toro|Toro|n|c2452d ffc73a|bull,horns,farm,strong|A bull that is mostly forehead.
aries|Aries|n|f6ecdc c98f38|ram,horns,mountain,wool|A ram with two spirals made of quarters.
baleen|Baleen|n|1f5fe0 9fd0ff|lacquer,whale,sea,water,large|Fills the room and says sorry for it.
testu|Testu|n|58b87f 2c6b4f|turtle,shell,slow,garden|In no hurry, and usually right.
scarab|Scarab|n|1aa39a 1c2340|beetle,insect,wings,jewel|A beetle in evening dress.
gallo|Gallo|n|fff4e0 e5383b|rooster,bird,farm,morning|Starts the day on time. Everybody's day.
igel|Igel|n|7a5040 f6d7b0|hedgehog,spikes,garden,shy|Corners outside, curves inside.
helix|Helix|n|e2486d ffc46b|snail,shell,slow,garden|Carries a target and is never hit.
tembo|Tembo|n|a9b8cc f0b7b0|elephant,trunk,memory,large|Remembers your birthday and your password hint.
leo|Leo|n|ee7a1c d9a566|wood,lion,sun,mane,warm|A lion made of midday.
granchio|Granchio|n|ff6b4a|crab,claws,sea,cheerful|Applauds himself, and rightly so.
airone|Airone|n|5d7fb5 ffb52e|heron,bird,water,patient|One leg, one idea at a time.
cinghi|Cinghi|n|7b5f57 e9a69a|boar,tusks,forest,polite|A boar with excellent manners.
rana|Rana|n|5fbf4a d8f2a6|frog,pond,green,patient|Waits for the right word.
pipi|Pipi|n|7a58b5 ffa8c5|bat,night,wings,cave|Hangs around, politely upright.
pesce|Pesce|n|ffb52e e5533a|fish,sea,stripes,water|Swims in one direction only: his own.
orso|Orso|n|a4643a e5484d|bear,forest,scarf,strong|A bear built like a front door.
camale|Camale|n|2fb58a ff8a5c|chameleon,lizard,colors,jungle|Chose every color at once.`,
  pixel: `merlo|Merlo|m|5b3fd1 f4f1ff|wizard,magic,beard,staff|Level 60, and still loses his glasses.
rolf|Rolf|m|aab4c8 d9682c|viking,helmet,beard,north|Came for the gold and stayed for the soup.
kage|Kage|m|2c3354 e5485a|ninja,mask,stealth,night|You did not see him. Good.
gunner|Gunnar|m|29263d c43a45|pirate,eye patch,sea,hat|Has a map and no idea how to read it.
dusty|Dusty|m|a8683a 3f6fb5|cowboy,hat,sheriff,west|Tips his hat before every fight.
tut|Tut|c|e9ddc0 ffe27a|mummy,egypt,bandage,old|Well rested after four thousand years.
ember|Ember|c|e5533f ffd9a0|dragon,fire,wings,fantasy|Lights candles. Mostly on purpose.
slimo|Slimo|c|3fc98a|slime,monster,soft,fantasy|The first enemy of every game, and the nicest.
mixtape|Mixtape|o|ff8a4c fff3dc|cassette,music,eighties,tape|Side B is better.
save|Floppy|o|3f78e0 f6f8ff|disk,save,computer,memory|Holds 1.44 megabytes and every memory.
slot|Slot|o|8b8f9f 7fdbb8|cartridge,game,console,play|Blow on it once, then it works.
tube|Telly|o|c98f56 57d0c4|television,screen,antenna,retro|Three channels, and one of them is him.
stick|Stick|o|6a5fd6 e5485a|joystick,game,arcade,control|Up, up, down, down, and so on.
bones|Bones|c|f4eedd ff8a4c|skeleton,skull,dungeon,spooky|No stomach for violence.
cobble|Cobble|c|8f94a8 59e0ff|golem,stone,guard,rune|Slow to wake, slower to anger.
grib|Grib|c|8bc34a 8a5a34|goblin,ears,thief,fantasy|Will give it back. Later.
ugg|Ugg|m|4a2c22 e8963a|caveman,club,stone age,beard|Invented the wheel, then the queue.
ronin|Ronin|m|d9b25c 3a4a7a|samurai,straw hat,sword,travel|Walks alone and in a straight line.
yeti|Yeti|c|dfeaf7 8db4e6|snow,mountain,fur,monster|Does not believe in you either.
elix|Elix|o|d65ad9 cfe8f5|potion,bottle,magic,health|Restores 50 points of good mood.`,
  illustrated: `anselm|Anselm|m|4c7a4a f6f3ec|gardener,white beard,bald,older|Has a beard for every season. This is winter.
idris|Idris|m|e6a43a 7b4a30|architect,flat top,turtleneck,tall|Draws houses with too many windows.
matteo|Matteo|m|8c2f3c 3b2118|barber,moustache,vest,classic|His moustache was there first.
kenji|Kenji|m|2f4f7a d9caa6|traveler,bucket hat,glasses,calm|Reads every sign twice, for fun.
viktor|Viktor|m|26263a c43a55|collector,monocle,bow tie,older|Collects clocks. None of them agree.
tunde|Tunde|m|ef5a44|bust,producer,headphones,dreadlocks,beard,music|Hears the bass before it starts.
olaf|Olaf|m|3f7fe0|bust,fisherman,braided beard,wool hat,north|Two braids, one boat.
rafi|Rafi|m|ef7d3c f0e6d4|engineer,turban,beard,elegant|Fixes it, then explains it kindly.
dario|Dario|m|5a49c9 e5485a|courier,cap,stubble,sporty|Backwards cap, forward thinking.
hugo|Hugo|m|1fa37e|bust,consultant,glasses,tie,quiff|Has a slide for that.
bao|Bao|m|c8553d ffd08a|baker,big ears,cheerful,young|Hears a kettle from two rooms away.
emil|Emil|m|7a8a4a e2574c|student,curls,freckles,scarf|Late, but with a good story.
samir|Samir|m|2a3a6a e9ecf2|painter,beret,beard,stripes|Paints the sea from memory.
walt|Walt|m|8a6a4a e6e3df|professor,thick glasses,moustache,older|Remembers when this was a book.
noel|Noel|m|2f8f83 8a5638|climber,hood,beard,outdoor|Checks the weather, then goes anyway.
tariq|Tariq|m|f2a51f|bust,poet,afro,round glasses,beard|Knows four words for blue.
piotr|Piotr|m|40304f e2574c|magician,bowler hat,moustache,suit|Your watch is in his other pocket.
lars|Lars|m|d9dde6 ecc66a|sailor,blond,long face,quiet|Says two sentences a day. Both count.
kofi|Kofi|m|1f7f6b c8553d|teacher,cap,goatee,colorful|Every question is a good one.
finn|Finn|m|2c4d8f fbfbf7|captain,sailor cap,beard,stripes|Knows the harbor by its smell.`,
};
/** What the library opens with: the best of every pack, one after the other. */
const FIRST = 'pomo hatch trefol lander strix nimbus tariq merlo magma kettle prism carton tuco fibon olaf ronin tuft fathom relay arcade baleen nastro hugo slimo umber lantern syntax gable leo agata tunde tube orrin concierge kelp route rolf idris toro rover sift fader ember mercur quip dish hue elix kenji penombra plume hive cobble rafi granchio'.split(' ');
export const AVATARS: readonly AvatarMeta[] = Object.entries(LIST).flatMap(([pack, l]) => l.split('\n').map((r): AvatarMeta => { const [id, name, t, c, g, note] = r.trim().split('|'), at = FIRST.indexOf(id); return { id, name, pack: pack as Pack, type: T[t], colors: c.split(' ').map((x) => `#${x}`), tags: g.split(','), note, added: '2026-12-28', ...(at < 0 ? {} : { featured: at + 1 }) }; }));
export const AVATAR_MAP: ReadonlyMap<string, AvatarMeta> = new Map(AVATARS.map((a) => [a.id, a]));
