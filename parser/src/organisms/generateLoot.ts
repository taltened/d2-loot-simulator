import { identity, pipe } from 'fp-ts/lib/function.js';
import { fromNullable, map, match } from 'fp-ts/lib/Option.js';

import { LootTable, LootTableKey, matchLootTableEntry } from '../utilities/lootTable.js'

export interface LootRequest {
	readonly treasureClass: LootTableKey;
	readonly level: number;
}

/** Hard-coded maximum number of drops. */
const MAX_PICKS = 6;

type Pick = string;

const pickFromTableRef = (table: LootTable, level: number) => (ref: { readonly key: LootTableKey } | undefined): ((picked: readonly Pick[]) => readonly Pick[]) => pipe(
	fromNullable(ref),
	map(({ key }) => ({ treasureClass: key, level })),
	match(
		() => identity<readonly Pick[]>,
		pickFrom(table),
	),
);

const pickFrom = (table: LootTable) => (request: LootRequest): ((picked: readonly Pick[]) => readonly Pick[]) => pipe(
	fromNullable(table[request.treasureClass]),
	match(
		() => (picked) => picked.length < MAX_PICKS ? [...picked, request.treasureClass] : picked,
		matchLootTableEntry({
			gold: (entry) => (picked) => picked.length < MAX_PICKS ? [...picked, `${entry.multiplier}x gold`] : picked,
			simple: (entry) => (picked) => picked.length < MAX_PICKS ? [...picked, entry.name] : picked,
			treasureClassGroup: (entry) => pipe(
				entry.classes.findLast(({ level }) => level <= request.level),
				pickFromTableRef(table, request.level),
			),
			treasureClassFixed: (entry) => (picked) => entry.keys.reduce(
				(v, x) => v.length < MAX_PICKS ? pipe({ treasureClass: x, level: request.level }, pickFrom(table))(v) : v, picked),
			treasureClassRandom: (entry) => (picked) => pipe(
				Array.from({ length: entry.rollCount }, () => Math.random() * (entry.noDropWeight + entry.dropWeight))
				.reduce((v, x) => v.length < MAX_PICKS && x < entry.dropWeight ? pipe(
					entry.drops.find(d => x < d.next),
					pickFromTableRef(table, request.level),
				)(v) : v, picked),
			),
		})
	),
);

export const generateLoot = (table: LootTable) => (request: LootRequest) => pipe(
	request,
	pickFrom(table),
	(pickFunc) => pickFunc([]),
);
