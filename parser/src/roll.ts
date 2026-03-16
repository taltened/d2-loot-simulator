#!/usr/bin/env node
import { pipe } from 'fp-ts/lib/function.js';
import { ap, map, of } from 'fp-ts/lib/Task.js';

import { Data } from './utilities/lootTable.js';
import { readPipedJsonInput } from './molecules/readPipedJsonInput.js';
import { generateLoot } from './organisms/generateLoot.js';

pipe(
	readPipedJsonInput<Data>(),
	map(generateLoot),
	ap(of({ treasureClass: 'Countess (H) Desecrated A', level: 91 }))
)().then(console.log);
