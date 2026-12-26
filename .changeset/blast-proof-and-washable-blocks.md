---
"@nerima-games/mc-kernel": patch
---

Correct block and damage values that disagreed with vanilla.

- `blastResistance` now holds the vanilla value for every block of resistance 100 or more: water, lava, anvil, enchanting table, ender chest, end portal, end portal frame, and end gateway. Explosions used to destroy them. Bedrock and obsidian stay at Infinity, and all other blocks stay at 0.
- `brokenByWaterFlow` is now true for cobweb, lever, stone button, repeater, comparator, fire, lily pad, end rod, chorus plant, chorus flower, and the wither skeleton skull, and false for the pressure plate, sugar cane, and cactus.
- `ender_pearl` damage no longer counts as reduced by armor.
