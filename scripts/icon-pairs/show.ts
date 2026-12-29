import { drawing } from './library';
for (const id of process.argv[2].split(',')) console.log(id, JSON.stringify(drawing(id)));
