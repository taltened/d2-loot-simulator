import { Applicative, getOrElse, isSome, match } from 'fp-ts/lib/Option.js';
import { ItemTypesRow } from './loadAndParseItemTypes.js';
import { identity, pipe } from 'fp-ts/lib/function.js';
import * as A from 'fp-ts/lib/ReadonlyArray.js';

export interface ItemRarityEligibility {
	/** Forces the item to be at least magic */
	readonly magic: boolean;
	/** Allows the item to be rare */
	readonly rare: boolean;
	/** Forces the item to be no better than normal */
	readonly normal: boolean;
}

type ItemTypeTableKey = string;
interface ItemTypeTableEntry extends ItemRarityEligibility {
	readonly parents: readonly string[];
}
export type ItemTypeTable = Record<ItemTypeTableKey, ItemTypeTableEntry>;

export const overrideItemRarityEligibility = <T extends ItemRarityEligibility>(bottom: T, top: T): T => ({
	...bottom,
	magic: !top.normal && (top.magic || bottom.magic),
	rare: !top.normal && (top.rare || bottom.rare),
	normal: !top.magic && !top.rare && (top.normal || bottom.normal),
});

const inheritFromParent = (key: ItemTypeTableKey) => identity<ItemTypeTable>
// (table: ItemTypeTable): ItemTypeTable => pipe(
// 	table[key],
// 	(entry) => pipe(
// 		entry.parents,
// 		A.map(inheritFromParent),
// 		A.reduce(table, (v, x) => x(v)),
// 		(newTable) => pipe(
// 			entry.parents,
// 			A.map(parentKey => newTable[parentKey]),
// 			(list) => ([...list, entry]),
// 			A.reduce({ ...entry, normal: false, magic: false, rare: false }, overrideItemRarityEligibility<ItemTypeTableEntry>),
// 			(newEntry) => ({ ...newTable, [key]: newEntry }),
// 		)
// 	)
// );

export const itemTypesToRarityEligibility = (itemTypes: readonly ItemTypesRow[]) => pipe(
	itemTypes
	.filter(({ code }) => isSome(code))
	.reduce(
		(v, { code, equiv1, equiv2, magic, rare, normal }) => pipe(code, match(
			() => v,
			(key) => ({ ...v, [key]: {
				parents: pipe(A.sequence(Applicative)([equiv1, equiv2].filter(isSome)), getOrElse<readonly string[]>(() => [])),
				magic: pipe(magic, getOrElse(() => false)),
				rare: pipe(rare, getOrElse(() => false)),
				normal: pipe(normal, getOrElse(() => false)),
			}}),
		)),
		{} as ItemTypeTable,
	),
	(table) => pipe(
		Object.keys(table),
		A.reduce(table, (v, key) => inheritFromParent(key)(v)),
	),
);
