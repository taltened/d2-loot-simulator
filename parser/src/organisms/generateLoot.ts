import { identity, pipe } from 'fp-ts/lib/function.js';
import { Applicative, fromNullable, map, match } from 'fp-ts/lib/Option.js';
import * as A from 'fp-ts/lib/ReadonlyArray.js';

import { Data, ItemTypeTable, LootTableEntry, LootTableKey, matchLootTableEntry } from '../utilities/lootTable.js'
import { overrideItemRarityEligibility } from '../molecules/itemTypesToRarityEligibility.js';

export interface LootRequest {
	readonly treasureClass: LootTableKey;
	readonly level: number;
}

/** Hard-coded maximum number of drops. */
const MAX_PICKS = 6;

type Pick = string;

const pickFromTableRef = (data: Data, level: number) => (ref: { readonly key: LootTableKey } | undefined): ((picked: readonly Pick[]) => readonly Pick[]) => pipe(
	fromNullable(ref),
	map(({ key }) => ({ treasureClass: key, level })),
	match(
		() => identity<readonly Pick[]>,
		pickFrom(data),
	),
);

const generateItemAndRarity = (itemTypes: ItemTypeTable, entry: Extract<LootTableEntry, { type: 'simple' }>): Pick => pipe(
	entry.itemTypes
	.map((type) => itemTypes[type])
	.reduce(overrideItemRarityEligibility, { normal: true, magic: false, rare: false }),
	({ normal, magic, rare }) => normal ? entry.name : `${entry.name} (rarity)`,
);

const pickFrom = (data: Data) => (request: LootRequest): ((picked: readonly Pick[]) => readonly Pick[]) => pipe(
	fromNullable(data.lootTable[request.treasureClass]),
	match(
		() => (picked) => picked.length < MAX_PICKS ? [...picked, request.treasureClass] : picked,
		matchLootTableEntry({
			gold: (entry) => (picked) => picked.length < MAX_PICKS ? [...picked, `${entry.multiplier}x gold`] : picked,
			simple: (entry) => (picked) => picked.length < MAX_PICKS ? [...picked, generateItemAndRarity(data.itemTypes, entry)] : picked,
			treasureClassGroup: (entry) => pipe(
				entry.classes.findLast(({ level }) => level <= request.level),
				pickFromTableRef(data, request.level),
			),
			treasureClassFixed: (entry) => (picked) => entry.keys.reduce(
				(v, x) => v.length < MAX_PICKS ? pipe({ treasureClass: x, level: request.level }, pickFrom(data))(v) : v, picked),
			treasureClassRandom: (entry) => (picked) => pipe(
				Array.from({ length: entry.rollCount }, () => Math.random() * (entry.noDropWeight + entry.dropWeight))
				.reduce((v, x) => v.length < MAX_PICKS && x < entry.dropWeight ? pipe(
					entry.drops.find(d => x < d.next),
					pickFromTableRef(data, request.level),
				)(v) : v, picked),
			),
		})
	),
);

export const generateLoot = (data: Data) => (request: LootRequest) => pipe(
	request,
	pickFrom(data),
	(pickFunc) => pickFunc([]),
);
