
//////////////////////////////////////////////////////////////////////////////

export interface ItemRarityEligibility {
	/** Forces the item to be at least magic */
	readonly magic: boolean;
	/** Allows the item to be rare */
	readonly rare: boolean;
	/** Forces the item to be no better than normal */
	readonly normal: boolean;
}

export type ItemTypeTableKey = string;
interface ItemTypeTableEntry extends ItemRarityEligibility {
	readonly parents: readonly string[];
}
export type ItemTypeTable = Record<ItemTypeTableKey, ItemTypeTableEntry>;

//////////////////////////////////////////////////////////////////////////////

export type LootTableKey = string;

interface SimpleLootTableEntry {
	readonly type: 'simple';
	readonly name: string;
	readonly itemTypes: readonly ItemTypeTableKey[];
}

interface GoldLootTableEntry {
	readonly type: 'gold';
	readonly multiplier: number;
}

/** Picks a number of items randomly */
interface TreasureClassRandomLootTableEntry {
	readonly type: 'treasureClassRandom';
	/** Number of times to roll on the table */
	readonly rollCount: number;
	/** Total weight for nothing will drop, unmodified by player count. */
	readonly noDropWeight: number;
	/** Total weight for something to drop. */
	readonly dropWeight: number;
	/** Sorted list of drops. */
	readonly drops: readonly {
		/** In order, if the roll is less than this, this entry was chosen. */
		readonly next: number;
		/** The key of the resulting loot table entry. */
		readonly key: LootTableKey;
	}[];
	/**
	 * [0-1024] Scales odds of rolling at least this quality level,
	 * with 1024 guaranteeing this quality or better
	 * and 0 making no change to the odds.
	 */
	readonly qualityScale: readonly [unique: number, set: number, rare: number, magic: number];
}

/** Picks from all of a list of other entries in order. */
interface TreasureClassFixedLootTableEntry {
	readonly type: 'treasureClassFixed';
	/** Ordered list of other keys to pick from. */
	readonly keys: readonly LootTableKey[];
}

/** Picks from the best eligible entry in the group based on target level. */
export interface TreasureClassGroupLootTableEntry {
	readonly type: 'treasureClassGroup';
	/** Sorted descending by level. */
	readonly classes: readonly {
		/** The lowest level of monster/area that can drop this treasure class. */
		readonly level: number;
		/** The key of the resulting loot table entry. */
		readonly key: LootTableKey;
	}[];
}

export type LootTableEntry =
| SimpleLootTableEntry
| GoldLootTableEntry
| TreasureClassRandomLootTableEntry
| TreasureClassFixedLootTableEntry
| TreasureClassGroupLootTableEntry
;

export interface LootTable {
	readonly [key: string]: LootTableEntry;
}

export const matchLootTableEntry = <T>(
	matchers: {
		gold: (entry: Extract<LootTableEntry, { type: 'gold' }>) => T;
		simple: (entry: Extract<LootTableEntry, { type: 'simple' }>) => T;
		treasureClassRandom: (entry: Extract<LootTableEntry, { type: 'treasureClassRandom' }>) => T;
		treasureClassFixed: (entry: Extract<LootTableEntry, { type: 'treasureClassFixed' }>) => T;
		treasureClassGroup: (entry: Extract<LootTableEntry, { type: 'treasureClassGroup' }>) => T;
	}
) => (entry: LootTableEntry): T => {
	switch (entry.type) {
		case 'gold': return matchers.gold(entry);
		case 'simple': return matchers.simple(entry);
		case 'treasureClassRandom': return matchers.treasureClassRandom(entry);
		case 'treasureClassFixed': return matchers.treasureClassFixed(entry);
		case 'treasureClassGroup': return matchers.treasureClassGroup(entry);
	}
};

//////////////////////////////////////////////////////////////////////////////

export interface Data {
	readonly lootTable: LootTable;
	readonly itemTypes: ItemTypeTable;
}