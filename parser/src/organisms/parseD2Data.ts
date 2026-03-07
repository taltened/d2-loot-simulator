import path from 'path';
import { pipe } from 'fp-ts/lib/function.js';
import { flatMap, map, of } from 'fp-ts/lib/Task.js';

import { loadAndParseTreasureClassEx } from '../molecules/loadAndParseTreasureClassEx.js';

export const parseD2Data = (rootDataDirPath: string) => pipe(
	of(rootDataDirPath),
	map(dir => path.join(dir, 'global', 'excel', 'treasureclassex.txt')),
	flatMap(loadAndParseTreasureClassEx),
);
