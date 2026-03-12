import path from 'path';
import { pipe } from 'fp-ts/lib/function.js';
import * as A from 'fp-ts/lib/ReadonlyArray.js';
import { ApplicativeSeq, flatMap, map, of } from 'fp-ts/lib/Task.js';

import { LootTable } from '../utilities/lootTable.js';
import { loadAndParseTreasureClassEx } from '../molecules/loadAndParseTreasureClassEx.js';
import { populateLootTableFromMisc, populateLootTableFromTreasureClassEx } from '../molecules/populateLootTable.js';
import { loadAndParseMisc } from '../molecules/loadAndParseMisc.js';

const parseTreasureClassEx = (rootDataDirPath: string) => pipe(
	of(rootDataDirPath),
	map(dir => path.join(dir, 'global', 'excel', 'treasureclassex.txt')),
	flatMap(loadAndParseTreasureClassEx),
	map(populateLootTableFromTreasureClassEx),
);

const parseMisc = (rootDataDirPath: string) => pipe(
	of(rootDataDirPath),
	map(dir => path.join(dir, 'global', 'excel', 'misc.txt')),
	flatMap(loadAndParseMisc),
	map(populateLootTableFromMisc),
);

export const parseD2Data = (rootDataDirPath: string) => pipe(
	A.sequence(ApplicativeSeq)([
		parseMisc(rootDataDirPath),
		parseTreasureClassEx(rootDataDirPath),
	]),
	map(A.reduce({} as LootTable, (v, x) => x(v))),
	// flatMap(table => pipe(parseMisc(rootDataDirPath), flap(table))),
	// flatMap(table => pipe(parseTreasureClassEx(rootDataDirPath), flap(table))),
	map((table) => JSON.stringify(table, undefined, 2)),
);
