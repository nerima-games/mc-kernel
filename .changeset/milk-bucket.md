---
"@nerima-games/mc-kernel": minor
---

Add the `milk_bucket` item, appended to `ITEM_TYPES` (id 313) with a stack limit of 1. It is a consumable without a food component: it takes 1.6 seconds to drink, clears every status effect and leaves a `bucket`. `ItemUseComponents.food` is now `FoodComponent | undefined`.
