import path from 'path';
import { pipe } from 'fp-ts/lib/function.js';
import * as A from 'fp-ts/lib/ReadonlyArray.js';
import { ApplicativeSeq, flatMap, map, of, Task } from 'fp-ts/lib/Task.js';

import { LootTable } from '../utilities/lootTable.js';
import { loadAndParseTreasureClassEx } from '../molecules/loadAndParseTreasureClassEx.js';
import { populateLootTableFromArmor, populateLootTableFromMisc, populateLootTableFromTreasureClassEx, populateLootTableFromWeapons } from '../molecules/populateLootTable.js';
import { loadAndParseMisc } from '../molecules/loadAndParseMisc.js';
import { loadAndParseItemTypes } from '../molecules/loadAndParseItemTypes.js';
import { itemTypesToRarityEligibility } from '../molecules/itemTypesToRarityEligibility.js';
import { loadAndParseWeapons } from '../molecules/loadAndParseWeapons.js';
import { loadAndParseArmor } from '../molecules/loadAndParseArmor.js';

const parseTreasureClassEx = (rootDataDirPath: string) => pipe(
	of(rootDataDirPath),
	map(dir => path.join(dir, 'global', 'excel', 'treasureclassex.txt')),
	flatMap(loadAndParseTreasureClassEx),
	map(populateLootTableFromTreasureClassEx),
);

const parseWeapons = (rootDataDirPath: string) => pipe(
	of(rootDataDirPath),
	map(dir => path.join(dir, 'global', 'excel', 'weapons.txt')),
	flatMap(loadAndParseWeapons),
	map(populateLootTableFromWeapons),
);

const parseArmor = (rootDataDirPath: string) => pipe(
	of(rootDataDirPath),
	map(dir => path.join(dir, 'global', 'excel', 'armor.txt')),
	flatMap(loadAndParseArmor),
	map(populateLootTableFromArmor),
);

const parseMisc = (rootDataDirPath: string) => pipe(
	of(rootDataDirPath),
	map(dir => path.join(dir, 'global', 'excel', 'misc.txt')),
	flatMap(loadAndParseMisc),
	map(populateLootTableFromMisc),
);

const parseItemTypes = (rootDataDirPath: string) => pipe(
	of(rootDataDirPath),
	map(dir => path.join(dir, 'global', 'excel', 'itemtypes.txt')),
	flatMap(loadAndParseItemTypes),
	map(itemTypesToRarityEligibility),
)

export const parseD2Data = (rootDataDirPath: string) => pipe(
	A.sequence(ApplicativeSeq)([
		pipe(
			A.sequence(ApplicativeSeq)([
				parseWeapons(rootDataDirPath),
				parseArmor(rootDataDirPath),
				parseMisc(rootDataDirPath),
				parseTreasureClassEx(rootDataDirPath),
			]),
			map(A.reduce({} as LootTable, (v, x) => x(v))),
		),
		parseItemTypes(rootDataDirPath),
	] as Task<unknown>[]),
	map(([lootTable, itemTypes]) => ({ lootTable, itemTypes })),
	map((data) => JSON.stringify(data, undefined, 2)),
);
