# d2-loot-simulator

This library provides utilities for simulating D2 loot generation, for mod testing or stochastic drop chance verification. Generated loot can be exported for use in character editors for offline play.

## Usage

Simulating loot generation requires a local data file that captures all loot generation rules.
This can be created from the game data files in .txt format.
When working on a mod locally, this data file should be re-generated whenever you change game data tables that could impact loot generation.

### Generating data file

First, extract the game data locally and generate the .txt files in `data/global/excel`.
Note the path of the root `data` directory (containing `global/excel`) and run the following command:

```bash
npx parse path/to/data > output.json
```

### Simulating loot

With the data file in hand, drops can be tested by running

```bash
cat output.json | npx roll
```

## Roadmap

- [ ] Generation
	- [x] Capture TreasureClassEx
	- [x] Capture ItemTypes
	- [x] Capture Weapon, Armor, Misc
	- [ ] Capture ItemRatio
	- [ ] Capture MagicPrefix, MagicSuffic, RarePrefix, RareSuffix, Automagic
	- [ ] Capture Uniques, Sets
- [ ] Simulation
	- [x] Treasure classes
	- [ ] Gold
	- [x] Misc items
	- [ ] Auto treasure classes (armo3)
	- [ ] Item rarity
	- [ ] Magic/rare affixes
	- [ ] Unique/set items
	- [ ] Parameters: MF%, target, level, terrorized?
	- [ ] Reverse drop (calculate drop chance and sources for specific item)
- [ ] Export
- [ ] GUI
	- [ ] Target monster drop (e.g. Andariel x 500)
	- [ ] Area drop (e.g. Terrorized Chaos x 100)
	- [ ] Full game clear
