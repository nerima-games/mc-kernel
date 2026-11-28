---
"@nerima-games/mc-kernel": minor
---

Change the meaning of the block property `hardness` from the hand-made 0-100 reference scale to the vanilla Java Edition destroy time as a float (stone 1.5, dirt 0.5, obsidian 50). The values are generated from pinned upstream files (PrismarineJS/minecraft-data 26.1 for hardness, misode/mcmeta for the `mineable/*` tags) by `pnpm generate:block-hardness`, and a test compares every registered block with the generated fixture. This is breaking for consumers that read `hardness`:

- Consumers that computed break time from the old scale must drop their rescaling and use the vanilla formula directly. Under the old scale, bare-hand stone (25) took 125 s in a vanilla-float formula.
- `BLOCK_PROPERTY_DEFAULTS.hardness` is now `1.5` (was `8`).
- Unbreakable blocks (`bedrock`, `end_portal_frame`, `end_portal_frame_filled`, `end_portal`, `nether_portal`, `end_gateway`) are now `-1` (`UNBREAKABLE_HARDNESS`) instead of 100, 9000 or 0. `water` and `lava` carry the source value 100.
- `harvestTool.category` is now set for many blocks that had `'none'`, taken from the `mineable/*` tags (`chest` is now `'axe'`). `minTier` is unchanged. An existing category is never overridden: `oak_leaves` stays `'shears'` although the vanilla tag says hoe.
- Consumers that treated `hardness` as explosion resistance (mc-host-web) must read `blastResistance`. Consumers that compared `hardness` with the 100 or 9000 sentinels (mc-sim) must test `hardness < 0`.
