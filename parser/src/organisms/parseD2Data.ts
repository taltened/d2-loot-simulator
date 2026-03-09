import path from 'path';
import { pipe } from 'fp-ts/lib/function.js';
import { ap, flatMap, map, of } from 'fp-ts/lib/Task.js';

import { loadAndParseTreasureClassEx } from '../molecules/loadAndParseTreasureClassEx.js';
import { populateLootTableFromTreasureClassEx } from '../molecules/populateLootTable.js';
import { LootTable } from '../utilities/lootTable.js';
import { writeFile } from 'fs/promises';

export const parseD2Data = (rootDataDirPath: string, outPath = './') => pipe(
	of(rootDataDirPath),
	map(dir => path.join(dir, 'global', 'excel', 'treasureclassex.txt')),
	flatMap(loadAndParseTreasureClassEx),
	map(populateLootTableFromTreasureClassEx),
	ap(of({} as LootTable)),
	flatMap(table => () => writeFile(path.join(outPath, 'test.json'), JSON.stringify(table, undefined, 2))),
);
