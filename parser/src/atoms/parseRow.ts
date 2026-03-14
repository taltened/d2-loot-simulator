import { flow, identity } from 'fp-ts/lib/function.js';
import { asUnit, map, Option } from 'fp-ts/lib/Option.js';

import { RawTableRow } from '../utilities/table.js';
import { parseNumberCell } from './parseNumberCell.js';

type PropDef<K extends string = string, T = unknown> = readonly [key: K, parser: (a: Option<string>) => Option<T>];
type TupleToObject<T extends readonly (readonly [PropertyKey, any])[]> = {
	readonly [K in Exclude<T[number][0], ''>]: ReturnType<Extract<T[number], readonly [K, any]>[1]>;
};

export type CellParser = readonly [...PropDef[]];
export type RowParser<C extends CellParser> = (row: RawTableRow) => TupleToObject<C>;

export const customColumn = <T>(f: (a: Option<string>) => Option<T>) => <K extends PropertyKey>(name: K) => [name, f] as const;
export const booleanColumn = customColumn(flow(parseNumberCell, map(n => n > 0)));
export const numberColumn = customColumn(parseNumberCell);
export const stringColumn = customColumn(identity<Option<string>>);
export const voidColumn = ['', asUnit] as const;

export const parseRow = <C extends CellParser>(definitions: C) => (row: RawTableRow): TupleToObject<C> =>
	definitions.reduce((v,x,i) => ({ ...v, [x[0]]: x[1](row[i]) }), {} as TupleToObject<C>);
