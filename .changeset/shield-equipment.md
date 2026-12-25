---
"@nerima-games/mc-kernel": minor
---

Make `shield` a piece of equipment: it fits either hand, has a maximum durability of 336 and a stack limit of 1. Before, `EQUIPMENT_CATALOG` and `ITEM_DURABILITY_CATALOG` had no `shield`, and it stacked to 64 without durability.

A consumer that persists stacks has to split and rebuild old shields before decoding. A saved stack keeps its own components, so a shield saved with a `maxStackSize` of 64, such as a renamed one, still passes `isItemStack` with a count of two or more and has no `maxDamage`.
