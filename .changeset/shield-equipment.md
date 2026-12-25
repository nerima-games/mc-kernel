---
"@nerima-games/mc-kernel": minor
---

Make `shield` a piece of equipment: it fits either hand, has a maximum durability of 336 and a stack limit of 1. Before, `EQUIPMENT_CATALOG` and `ITEM_DURABILITY_CATALOG` had no `shield`, and it stacked to 64 without durability.

A stored stack of two or more shields no longer passes `isItemStack`, so a consumer that persists stacks has to split them before decoding.
