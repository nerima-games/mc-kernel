---
"@nerima-games/mc-kernel": minor
---

Enchantment `applicableItems` now follow the Java Edition 26.3 `supported_items` item tags for every item the kernel defines, so gold, leather, diamond and netherite equipment, axes and shovels accept their enchantments. Rules gain `primaryItems` from vanilla `primary_items`: `thorns` is primary on chestplates only, and `sharpness`, `smite` and `bane_of_arthropods` on swords only. `shears` keeps `fortune` and `silk_touch`, which vanilla does not allow.

The order of `applicableItems` now follows `ITEM_TYPES`.
