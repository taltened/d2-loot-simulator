import path from 'path';
import { pipe } from 'fp-ts/lib/function.js';
import { ap, flatMap, map, of } from 'fp-ts/lib/Task.js';

import { LootTable } from '../utilities/lootTable.js';
import { loadAndParseTreasureClassEx } from '../molecules/loadAndParseTreasureClassEx.js';
import { populateLootTableFromTreasureClassEx } from '../molecules/populateLootTable.js';

export const parseD2Data = (rootDataDirPath: string) => pipe(
	of(rootDataDirPath),
	map(dir => path.join(dir, 'global', 'excel', 'treasureclassex.txt')),
	flatMap(loadAndParseTreasureClassEx),
	map(populateLootTableFromTreasureClassEx),
	ap(of({} as LootTable)),
	map(table => JSON.stringify(table, undefined, 2)),
);
