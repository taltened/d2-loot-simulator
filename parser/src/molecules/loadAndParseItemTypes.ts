import { booleanColumn, parseRow, stringColumn, voidColumn } from '../atoms/parseRow.js';
import { loadAndParseTable } from './loadAndParseTable.js';

const parseItemTypes = parseRow([
	stringColumn('name'),
	stringColumn('code'),
	stringColumn('equiv1'),
	stringColumn('equiv2'),
	voidColumn,
	voidColumn,
	voidColumn,
	voidColumn,
	voidColumn,
	voidColumn,
	voidColumn,
	voidColumn,
	voidColumn,
	voidColumn,
	booleanColumn('magic'),
	booleanColumn('rare'),
	booleanColumn('normal'),
] as const);

export const loadAndParseItemTypes = loadAndParseTable(parseItemTypes);
export type ItemTypesRow = ReturnType<typeof parseItemTypes>;
