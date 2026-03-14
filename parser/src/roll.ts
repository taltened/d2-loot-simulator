#!/usr/bin/env node
import { pipe } from 'fp-ts/lib/function.js';
import { ap, map, of } from 'fp-ts/lib/Task.js';

import { LootTable } from './utilities/lootTable.js';
import { readPipedJsonInput } from './molecules/readPipedJsonInput.js';
import { generateLoot } from './organisms/generateLoot.js';
import { ItemTypeTable } from './molecules/itemTypesToRarityEligibility.js';

interface Data {
	readonly lootTable: LootTable;
	readonly itemTypes: ItemTypeTable;
}

pipe(
	readPipedJsonInput<Data>(),
	map(({ lootTable }) => lootTable),
	map(generateLoot),
	ap(of({ treasureClass: 'Countess (H) Desecrated A', level: 91 }))
)().then(console.log);
