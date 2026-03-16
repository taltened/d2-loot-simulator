import { booleanColumn, numberColumn, parseRow, stringColumn, voidColumn } from '../atoms/parseRow.js';
import { loadAndParseTable } from './loadAndParseTable.js';

const parseWeapons = parseRow([
	stringColumn('name'),
	stringColumn('type'),
	stringColumn('type2'),
	stringColumn('code'),
	voidColumn,
	voidColumn,
	voidColumn,
	voidColumn,
	numberColumn('rarity'),
	booleanColumn('spawnable'),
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
	numberColumn('level'),
] as const);

export const loadAndParseWeapons = loadAndParseTable(parseWeapons);
export type WeaponsRow = ReturnType<typeof parseWeapons>;
