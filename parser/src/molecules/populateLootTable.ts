import { flow, identity, pipe } from 'fp-ts/lib/function.js';
import { Ord } from 'fp-ts/lib/number.js';
import { Applicative, getOrElse, getOrElseW, isSome, map, match, Option } from 'fp-ts/lib/Option.js';
import { contramap } from 'fp-ts/lib/Ord.js';
import { map as arrayMap, partition, replicate, sequence, sort } from 'fp-ts/lib/ReadonlyArray.js';

import type { LootTable, LootTableEntry, LootTableKey } from '../utilities/lootTable.js';
import { TreasureClassExRow } from './loadAndParseTreasureClassEx.js';
import { MiscRow } from './loadAndParseMisc.js';
import { WeaponsRow } from './loadAndParseWeapons.js';
import { ArmorRow } from './loadAndParseArmor.js';

/** Returns a function that adds an entry to a loot table. */
const populateLootTable = (key: LootTableKey, value: LootTableEntry) => (table: LootTable): LootTable => ({ ...table, [key]: value });

const extractTreasureClassPicks = (picks: readonly (readonly [Option<string>, Option<number>])[]): readonly [LootTableKey, number][] => 
	picks.length === 0 ? [] : pipe(
		picks,
		([[keyO, countO], ...rest]) => pipe(
			keyO,
			match(
				() => [],
				(key) => pipe(
					countO,
					getOrElse(() => 0),
					(count) => [[key, count], ...extractTreasureClassPicks(rest)],
				)
			)
		)
	);
/** Consolidates all pickable item fields of a treasure class row into a weighted list. */
const extractTreasureClassPicksFromRow = (row: TreasureClassExRow) =>
	extractTreasureClassPicks([
		[row.item1, row.prob1],
		[row.item2, row.prob2],
		[row.item3, row.prob3],
		[row.item4, row.prob4],
		[row.item5, row.prob5],
		[row.item6, row.prob6],
		[row.item7, row.prob7],
		[row.item8, row.prob8],
		[row.item9, row.prob9],
		[row.item10, row.prob10],
	]);

const populateLootTableFromFixedTreasureClassRow = (row: TreasureClassExRow) => pipe(
	row.treasureClass,
	match(
		() => identity<LootTable>,
		(key) => pipe(
			extractTreasureClassPicksFromRow(row),
			(picks) => picks.flatMap(([key, length]) => replicate(length, key)),
			(flatPicks: readonly LootTableKey[]) => pipe(
				row.picks,
				getOrElse(() => 0 - flatPicks.length),
				(negCount) => 0 - negCount,
				(count) => flatPicks.slice(0, count),
				(keys) => keys.length ? populateLootTable(key, { type: 'treasureClassFixed', keys }) : identity<LootTable>,
			),
		),
	),
);

const populateLootTableFromRandomTreasureClassRow = (row: TreasureClassExRow) => pipe(
	row.treasureClass,
	match(
		() => identity<LootTable>,
		(key) => pipe(
			extractTreasureClassPicksFromRow(row),
			(drops) => drops.length ? pipe(
				[row.unique, row.set, row.rare, row.magic].map(getOrElse(() => 0)) as unknown as readonly [number, number, number, number],
				(qualityScale) => pipe(
					row.picks,
					getOrElse(() => 1),
					(rollCount) => pipe(
						row.noDrop,
						getOrElse(() => 0),
						(noDropWeight) => populateLootTable(key, {
							type: 'treasureClassRandom',
							rollCount,
							qualityScale,
							noDropWeight,
							dropWeight: drops.reduce((sum, [_, count]) => sum+count, 0),
							drops: drops.map(((sum) => ([key, count]) => ({ key, next: sum += count }))(0))
						})
					),
				)
			) : identity<LootTable>,
		),
	),
);

export const populateLootTableFromTreasureClassExRow = (row: TreasureClassExRow) => pipe(
	row.picks,
	getOrElse(() => 1),
	(picks) => picks < 0 ?
		populateLootTableFromFixedTreasureClassRow(row) :
		populateLootTableFromRandomTreasureClassRow(row),
);

const getGroupedKey = (treasureClass: Option<string>) => pipe(treasureClass, map(a => `grouped:${a}`));

const mapOne = <T, K extends keyof T>(obj: T, k: K, f: (a: T[K]) => T[K]): T => ({ ...obj, [k]: f(obj[k]) });
const multiPartition = <A, B extends PropertyKey = PropertyKey>(f: (a: A) => B) => (arr: readonly A[]): Record<B, readonly A[]> =>
	arr.reduce((v, x) => mapOne(v, f(x), (a) => [...(a ?? []), x]), {} as Record<B, readonly A[]>)

export const populateLootTableFromTreasureClassEx = (rows: readonly TreasureClassExRow[]) => pipe(
	rows.filter(({ treasureClass }) => isSome(treasureClass)),
	partition(({ group }) => isSome(group)),
	({ left: ungrouped, right: grouped }) => ({
		rows: [...ungrouped, ...grouped.map(x => mapOne(x, 'treasureClass', getGroupedKey))],
		...pipe(
			grouped,
			multiPartition(({ group }) => pipe(group, getOrElseW(() => 0))),
			Object.entries<readonly TreasureClassExRow[]>,
			(entries) => ({
				groups: Object.fromEntries(
					entries.map(([groupKey, groupRows]) =>
						[groupKey, {
							originalRowKeys: groupRows.map(x => pipe(x.treasureClass, getOrElse(() => ''))),
							group: {
								type: 'treasureClassGroup',
								classes: pipe(
									groupRows,
									arrayMap((row) => pipe(
										row.level,
										getOrElse(() => 0),
										(level) => pipe(
											row.treasureClass,
											getGroupedKey,
											getOrElse(() => ''),
											(key) => ({ level, key }),
										)
									)),
									sort(pipe(Ord, contramap((a: { readonly key: PropertyKey, readonly level: number }) => a.level))),
								)
							} as LootTableEntry,
						}] as const
					)
				),
			}),
		),
	}),
	({ rows, groups }) => flow(
		[
			...rows.map(row => pipe(
				row.picks,
				getOrElse(() => 1),
				(picks) => picks < 0 ?
					populateLootTableFromFixedTreasureClassRow(row) :
					populateLootTableFromRandomTreasureClassRow(row),
			)),
			...Object.entries(groups).map(([_, { group, originalRowKeys }]) => (table: LootTable) => ({
				...table,
				...Object.fromEntries(originalRowKeys.map((key) => [key, group])),
			}))
		].reduce((v, x) => (a) => x(v(a)), identity<LootTable>),
	)
);

export const populateLootTableFromWeapons = (rows: readonly WeaponsRow[]) => (
	rows
		.filter(({ name, code }) => isSome(name) && isSome(code))
		.map(({ name, code, type, type2 }) => populateLootTable(
			pipe(code, getOrElse(() => '')),
			{
				type: 'simple',
				name: pipe(name, getOrElse(() => '')),
				itemTypes: pipe(
					sequence(Applicative)([type, type2].filter(isSome)),
					getOrElse((): readonly string[] => [])
				),
			},
		))
		.reduce((v, x) => (a) => x(v(a)), identity<LootTable>)
);

export const populateLootTableFromArmor = (rows: readonly ArmorRow[]) => (
	rows
		.filter(({ name, code }) => isSome(name) && isSome(code))
		.map(({ name, code, type, type2 }) => populateLootTable(
			pipe(code, getOrElse(() => '')),
			{
				type: 'simple',
				name: pipe(name, getOrElse(() => '')),
				itemTypes: pipe(
					sequence(Applicative)([type, type2].filter(isSome)),
					getOrElse((): readonly string[] => [])
				),
			},
		))
		.reduce((v, x) => (a) => x(v(a)), identity<LootTable>)
);

export const populateLootTableFromMisc = (rows: readonly MiscRow[]) => (
	rows
	.filter(({ name, code }) => isSome(name) && isSome(code))
	.map(({ name, code, type, type2 }) => populateLootTable(
		pipe(code, getOrElse(() => '')),
		{
			type: 'simple',
			name: pipe(name, getOrElse(() => '')),
			itemTypes: pipe(
				sequence(Applicative)([type, type2].filter(isSome)),
				getOrElse((): readonly string[] => [])
			),
		},
	))
	.reduce((v, x) => (a) => x(v(a)), identity<LootTable>)
);
