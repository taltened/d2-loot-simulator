import { numberColumn, parseRow, stringColumn, voidColumn } from '../atoms/parseRow.js';
import { loadAndParseTable } from './loadAndParseTable.js';

const parseTreasureClassEx = parseRow([
	stringColumn('treasureClass'),
	numberColumn('group'),
	numberColumn('level'),
	numberColumn('picks'),
	numberColumn('unique'),
	numberColumn('set'),
	numberColumn('rare'),
	numberColumn('magic'),
	numberColumn('noDrop'),
	stringColumn('item1'), numberColumn('prob1'),
	stringColumn('item2'), numberColumn('prob2'),
	stringColumn('item3'), numberColumn('prob3'),
	stringColumn('item4'), numberColumn('prob4'),
	stringColumn('item5'), numberColumn('prob5'),
	stringColumn('item6'), numberColumn('prob6'),
	stringColumn('item7'), numberColumn('prob7'),
	stringColumn('item8'), numberColumn('prob8'),
	stringColumn('item9'), numberColumn('prob9'),
	stringColumn('item10'), numberColumn('prob10'),
	voidColumn,
	voidColumn,
	voidColumn,
	voidColumn,
	voidColumn,
	numberColumn('noAlwaysSpawn'),
	voidColumn,
] as const);

export const loadAndParseTreasureClassEx = loadAndParseTable(parseTreasureClassEx);

export type TreasureClassExRow = ReturnType<typeof parseTreasureClassEx>;
