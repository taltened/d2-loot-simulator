interface GoldItem {
	readonly type: 'gold';
	readonly color: '0xfff';
	readonly quantity: number;
}

interface NormalItem {
	readonly type: 'normal';
	readonly color: '0xfff';
	readonly name: string;
	readonly baseItem: {
		readonly name: string;
	};
}

export type Item =
| GoldItem
;
