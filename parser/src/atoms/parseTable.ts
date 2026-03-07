import { none, some } from 'fp-ts/lib/Option.js';

import { RawTable } from '../utilities/table.js';

export const parseTable = (fileContent: string): RawTable =>
	// Take all but the first row
	fileContent.split('\n').slice(1).filter(x => x.length > 0).map(
		// And make it an array of options
		row => row.split('\t').map(cell => !!cell ? some(cell) : none)
	);
