import { pipe } from 'fp-ts/lib/function.js';
import { map as arrayMap } from 'fp-ts/lib/ReadonlyArray.js';
import { flatMap, map, of, Task } from 'fp-ts/lib/Task.js';

import { RawTableRow } from '../utilities/table.js';
import { loadFile } from '../atoms/loadFile.js';
import { CellParser, RowParser } from '../atoms/parseRow.js';
import { parseTable } from '../atoms/parseTable.js';

export const loadAndParseTable = <C extends CellParser, P extends RowParser<C>>(parser: P) => (filePath: string): Task<readonly ReturnType<P>[]> => pipe(
	of(filePath),
	flatMap(loadFile),
	map(parseTable),
	map(arrayMap<RawTableRow, ReturnType<P>>(parser as any)),
);
