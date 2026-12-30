# @nerima-games/mc-kernel

## 0.26.2

### Patch Changes

- Restore full collision for snow blocks.

## 0.26.1

### Patch Changes

- Correct collision shapes for blocks without collision.

- Make Silk Touch drops yield one block for redstone, lapis, copper, and glowstone.

## 0.26.0

### Minor Changes

- Use vanilla blast resistance values, remove `resistsExplosion`, and reject `Infinity` in `BlockBlastResistance`.

### Patch Changes

- Mark nether portals and obsidian as immovable by pistons.

## 0.25.0

### Minor Changes

- Add spruce, jungle, and acacia log and leaf identities and log recipes. These logs produce oak planks; species-specific planks are not available.

## 0.24.0

### Minor Changes

- Add smoker and blast furnace blocks and their crafting recipes, plus smooth stone smelting.

### Patch Changes

- Correct block and damage values that disagreed with vanilla.
  
  - `blastResistance` now holds the vanilla value for every block of resistance 100 or more: water, lava, anvil, enchanting table, ender chest, end portal, end portal frame, and end gateway. Explosions used to destroy them. Bedrock and obsidian stay at Infinity, and all other blocks stay at 0.
  - `brokenByWaterFlow` is now true for cobweb, lever, stone button, repeater, comparator, fire, lily pad, end rod, chorus plant, chorus flower, and the wither skeleton skull, and false for the pressure plate, sugar cane, and cactus.
  - `ender_pearl` damage no longer counts as reduced by armor.

## 0.23.0

### Minor Changes

- Make `shield` a piece of equipment: it fits either hand, has a maximum durability of 336 and a stack limit of 1. Before, `EQUIPMENT_CATALOG` and `ITEM_DURABILITY_CATALOG` had no `shield`, and it stacked to 64 without durability.

  A consumer that persists stacks has to split and rebuild old shields before decoding. A saved stack keeps its own components, so a shield saved with a `maxStackSize` of 64, such as a renamed one, still passes `isItemStack` with a count of two or more and has no `maxDamage`.

## 0.22.0

### Minor Changes

- Add the `milk_bucket` item, appended to `ITEM_TYPES` (id 313) with a stack limit of 1. It is a consumable without a food component: it takes 1.6 seconds to drink, clears every status effect and leaves a `bucket`. `ItemUseComponents.food` is now `FoodComponent | undefined`.

## 0.21.1

### Patch Changes

- Give `end_portal` `collisionShape: 'none'` so a player can walk into an open End portal, and require a pickaxe for the 27 blocks that vanilla only yields to one. Bare hands now take the slow harvest divisor on them and collect nothing: `coal_block` takes 25 seconds instead of 7.5 and drops only to a wooden pickaxe or better.

## 0.21.0

### Minor Changes

- Enchantment `applicableItems` now follow the Java Edition 26.3 `supported_items` item tags for every item the kernel defines, so gold, leather, diamond and netherite equipment, axes and shovels accept their enchantments. Rules gain `primaryItems` from vanilla `primary_items`: `thorns` is primary on chestplates only, and `sharpness`, `smite` and `bane_of_arthropods` on swords only. `shears` keeps `fortune` and `silk_touch`, which vanilla does not allow.
  
  The order of `applicableItems` now follows `ITEM_TYPES`.

### Patch Changes

- Iron and gold ore, including the deepslate variants, now set `affectedByFortune`, so Fortune multiplies their raw ore drops as it does in vanilla 26.3.

## 0.20.0

### Minor Changes

- Remove amethyst block smelting and awkward potion brewing with glowstone dust to match the 26.3 golden. The mc-compose reference includes the brewing recipe, but the golden does not.

### Patch Changes

- Update vulnerable Vite and semver dependencies.

- Give `nether_portal` `collisionShape: 'none'` so a player can walk into a lit portal from outside, matching the block's pass-through role instead of the default full-cube collision.

## 0.19.0

### Minor Changes

- Add the `copper_block` block and item and the `slime_ball` item, appended to `BLOCK_TYPES` (id 128) and `ITEM_TYPES`. `DisplayNames` gains an optional `jaReading` (hiragana, as `DisplayReading`), filled for the copper family and the slime ball.

- Add `STATUS_EFFECT_DISPLAY_NAMES`, the English and Japanese display names of all 40 status effects. The ten effects of the scope table use that table's Japanese names; the other thirty follow the vanilla lang file.

## 0.18.0

### Minor Changes

- Add `dataPackIdCollisions` and `selectDataPackRegistryChecked`, which report or reject an id that two layers of one format define at the same priority. `selectDataPackRegistry` is unchanged and still resolves such an id by layer order.

- Add the blank `map` item, appended to `ITEM_TYPES` with the next permanent id and the vanilla stack limit of 64, and register the vanilla `minecraft:map` crafting recipe (eight paper around a compass).

- Add the `minecraft:awkward_and_glowstone_to_healing` brewing recipe (awkward potion and glowstone dust brew a potion of healing). The melon-slice route stays, so `VANILLA_BREWING_RECIPES` has nine recipes.

- Register the vanilla arrow, glass bottle, golden apple, powered rail and shield crafting recipes in `VANILLA_CRAFTING_RECIPES`.

- Change the meaning of the block property `hardness` from the hand-made 0-100 reference scale to the vanilla Java Edition destroy time as a float (stone 1.5, dirt 0.5, obsidian 50). The values are generated from pinned upstream files (PrismarineJS/minecraft-data 26.1 for hardness, misode/mcmeta for the `mineable/*` tags) by `pnpm generate:block-hardness`, and a test compares every registered block with the generated fixture. This is breaking for consumers that read `hardness`:
  
  - Consumers that computed break time from the old scale must drop their rescaling and use the vanilla formula directly.
  - `BLOCK_PROPERTY_DEFAULTS.hardness` is now `1.5` (was `8`).
  - Unbreakable blocks (`bedrock`, `end_portal_frame`, `end_portal_frame_filled`, `end_portal`, `nether_portal`, `end_gateway`) are now `-1` (`UNBREAKABLE_HARDNESS`) instead of 100, 9000 or 0. `water` and `lava` carry the source value 100.
  - `harvestTool.category` is now set for many blocks that had `'none'`, taken from the `mineable/*` tags (`chest` is now `'axe'`). `minTier` is unchanged. An existing category is never overridden: `oak_leaves` stays `'shears'` although the vanilla tag says hoe.
  - Consumers that treated `hardness` as explosion resistance (mc-host-web) must read `blastResistance`. Consumers that compared `hardness` with the 100 or 9000 sentinels (mc-sim) must test `hardness < 0`.

## 0.17.0

### Minor Changes

- World write edits can include state validated for the selected block.

- Register sticky pistons and redstone wall torches with their block states.

## 0.16.0

### Minor Changes

- Add bookshelf data, block enchanting power, and food consumption and effect data corrections.

## 0.15.0

### Minor Changes

- [#90](https://github.com/nerima-games/mc-kernel/pull/90) [`c38b902`](https://github.com/nerima-games/mc-kernel/commit/c38b9020fa6d24655d92124cb716961a56f46fd2) Thanks [@takeokunn](https://github.com/takeokunn)! - Add block-state schemas, per-block definitions, and a 32-bit per-cell state codec.

- [#91](https://github.com/nerima-games/mc-kernel/pull/91) [`07415bc`](https://github.com/nerima-games/mc-kernel/commit/07415bc6caa985151b5c998b1c21050bda8a57cd) Thanks [@takeokunn](https://github.com/takeokunn)! - Add vanilla item, recipe, smelting, and ore hardness data.

- [#92](https://github.com/nerima-games/mc-kernel/pull/92) [`c12e261`](https://github.com/nerima-games/mc-kernel/commit/c12e26188d3ddcd7f46037881f48fbe8b3d08deb) Thanks [@takeokunn](https://github.com/takeokunn)! - Add English and Japanese display names for registered items and blocks, with a typed lookup API.

### Patch Changes

- [#94](https://github.com/nerima-games/mc-kernel/pull/94) [`958518d`](https://github.com/nerima-games/mc-kernel/commit/958518d597623a89489686534ca9cd441e61896a) Thanks [@takeokunn](https://github.com/takeokunn)! - Describe untrusted values in domain diagnostics without invoking conversion hooks, and return typed validation failures when public schema parsers encounter values that would throw.

## 0.14.0

### Minor Changes

- Remove the non-vanilla `minecraft:story/obtain_obsidian` alias from the achievement ID catalog. Keep `minecraft:story/form_obsidian` as the vanilla Ice Bucket Challenge ID.

## 0.13.0

### Minor Changes

- Make achievement IDs a finite catalog of Java Edition advancements.

## 0.12.0

### Minor Changes

- Align block fire-spread capabilities with vanilla Java Edition.

- Add a BrewingStand source for ItemPickedUp events.

## 0.11.0

### Minor Changes

- Add a typed WorldWritePort failure for unavailable chunks.

## 0.10.0

### Minor Changes

- Add `BlockPlaced`, `BlockChangedByWorld`, `EntityDied`, `EntityHealed`, `EntitySpawned`, `EntityTeleported`, `ItemDropped`, `ItemPickedUp`, `ItemConsumed`, `WeatherGameplayEffect`, `ProjectileLaunched`, `ProjectileImpacted`, `ShieldBlocked`, `ExperienceCollected`, and `VehicleTransition` to `DomainEventSchema`. Require `cause: DamageCause` on `EntityDamaged` and `source: ExplosionSource` on `Explosion`. Event decoders reject undeclared properties at event roots and nested payloads. This also changes the 0.9.0 tags `EntityDamaged`, `BlockBroken`, `Explosion`, `LevelUp`, and `AchievementUnlocked`: extra fields they previously ignored now fail decoding.

## 0.9.0

### Minor Changes

- Upgrade the runtime dependency `effect` to 4.0.5.
  
  Public functions that returned `Either` now return Effect `Result` values. Branded constructors use `Brand.make`, and `ClockPort` uses `Context.Service`. For APIs whose only change is the Effect 4 migration, exported symbol names and validation behavior remain unchanged.
  
  See `docs/consumer-migration.md` for the affected symbols and migration steps.

- Public signatures now use roughly 70 branded scalar types where parameters, return values, and fields were previously represented by raw `number` or `string` types. Downstream consumers must construct values with the exported brand constructors and validate untrusted input with `.option` or `.result`, handling invalid values explicitly.
  
  Compare your 0.8 call sites with the current branded signatures in the [public API reference](../docs/public-api.md). For construction and untrusted-input handling, see [BrandのコンストラクタAPIを変更する](../docs/consumer-migration.md#brandのコンストラクタapiを変更する) and [時間と座標のbrand型に移行する](../docs/consumer-migration.md#時間と座標のbrand型に移行する) in `docs/consumer-migration.md`.

- Except for branded value constructors, builders and decoders across the block, coordinates, entity, item, recipe, text, and world APIs that previously threw for invalid input now return Effect `Result` failures. Callers of these APIs must check `Result.isFailure` and handle or propagate `.failure`. Boolean guards such as `isBlockFace` and `isJsonValue` remain boolean predicates. Separately, the item-component patch decoder is renamed from `itemComponentPatchFromUnknown` and `itemComponentPatchFromUnknownEither` to `decodeItemComponentPatch`, and the merge API is renamed from `mergeItemComponentPatchesEither` to `mergeItemComponentPatches`.
  
  See the [public API reference](../docs/public-api.md) for the affected signatures and [Effect 4のResultへ移行する](../docs/consumer-migration.md#effect-4のresultへ移行する) in `docs/consumer-migration.md` for failure handling and the item-component patch renames.

- Remove runtime simulation and gameplay exports from the kernel. `docs/consumer-migration.md` maps each removed 0.8 declaration to its owner and states when consumers must keep the 0.8 pin.

## 0.8.0

### Minor Changes

- [#65](https://github.com/nerima-games/mc-kernel/pull/65) [`ffbbd33`](https://github.com/nerima-games/mc-kernel/commit/ffbbd33be89bcd5aa5959cc8ff799be418cad67d) Thanks [@takeokunn](https://github.com/takeokunn)! - Make `ItemStack` canonical and immutable with only `item`, `count` in `1..max`, and resolved `components`. Zero-count stacks are replaced by empty `ItemSlot` (`undefined`) values. Component patches are resolved at decoder, recipe, and wire boundaries; `!component` removes that key, and set/remove conflicts return the typed `ItemComponentPatchConflictError` in `Either`. Patches are not retained on the stack. Kernel-owned `splitItemStack` and `mergeItemStacks` preserve resolved components and use branded `TransferQuantity` values for moves; full transfer returns an absent remainder. This is also a breaking public API change: `AnvilPlan.materialCost` is now `AnvilMaterialCost` rather than `StackCount`, and `BlockProperties.drops` is optional because no-drop is represented by `undefined`; a drop rule count is always `1..99`. Downstream `mc-sim` inventory/state code must migrate zero-count sentinels to empty slots and use the canonical payload for stack moves and snapshots; `mx-gameplay` and `mx-multiplayer` must pass resolved component payloads through recipe/anvil and wire projections and remove sidecars. Those downstream repositories are outside this kernel change range. `mc-compose` must remove duplicate item metadata and sidecar normalization in favor of the kernel representation.
  Consumer migration details: [docs/consumer-migration.md](docs/consumer-migration.md).

- [#64](https://github.com/nerima-games/mc-kernel/pull/64) [`91b6e1c`](https://github.com/nerima-games/mc-kernel/commit/91b6e1c909b6e7eee711f11ddbc2394fb95af771) Thanks [@takeokunn](https://github.com/takeokunn)! - Add the kernel-owned chunk read/edit vocabulary: `BlockRead`, `ReadView`, `BlockEdit`, `BlockWriteBatch`, and branded world/chunk/light revisions. Existing `block-world.ts` consumers (`fluid-update.ts`, `redstone-update.ts`, `redstone-network.ts`, and `redstone-device-update.ts`) remain on the pure compatibility map until their owning downstream services migrate to the new world-scoped contract. `mc-worldgen` owns live chunk state and atomic writes; `mc-meshing` consumes detached snapshots or read-only section views.
  Consumer migration details: [docs/consumer-migration.md](docs/consumer-migration.md).

- [#63](https://github.com/nerima-games/mc-kernel/pull/63) [`8e3d0fc`](https://github.com/nerima-games/mc-kernel/commit/8e3d0fcd83c5c1bca7a943c57118bf9f3c841f64) Thanks [@takeokunn](https://github.com/takeokunn)! - Add unit-safe fixed simulation time brands and pure tick arithmetic. Downstream `mc-physics` should replace local fixed substep duration vocabulary, `mc-sim` should replace its frame-timing forwarders and own the fixed-step accumulator/loop, and `mc-render` should use `InterpolationFraction` for presentation interpolation while retaining `ClockPort` injection.
  Consumer migration details: [docs/consumer-migration.md](docs/consumer-migration.md).

- [#66](https://github.com/nerima-games/mc-kernel/pull/66) [`c3123f6`](https://github.com/nerima-games/mc-kernel/commit/c3123f6030a63663831d3c20992d822bfaa02da5) Thanks [@takeokunn](https://github.com/takeokunn)! - Align vanilla conformance fixtures with Minecraft Java Edition 26.3. The
  regenerated tables add 3 biomes, 4 damage types, 1 mob effect, 11
  enchantments, and 234 tag ids; the legacy `trim_templates` table row is
  removed from the golden-backed roster while its compatibility membership is
  retained. Block, item, and recipe tables have no id changes in this changeset.

## 0.7.1

### Patch Changes

- [#53](https://github.com/nerima-games/mc-kernel/pull/53) [`3c9d9f6`](https://github.com/nerima-games/mc-kernel/commit/3c9d9f6de9a9fe4fe8fc1b29717393720d194e18) Thanks [@takeokunn](https://github.com/takeokunn)! - Fill in `footstepMaterial` for the standable blocks the registry left silent: 92 of 123 rows previously fell through to the silent `default` (only ~15 grass/wood/stone rows were classified), so a player heard footsteps on grass, planks and a handful of stone blocks and nothing anywhere else — deepslate, roughly a quarter of solid terrain, was silent underfoot. All 107 standable rows now carry `grass`, `wood`, or `stone` (the only cues `mc-audio`'s `FOOTSTEP_MATERIALS` maps to a sound); the 16 remaining `default` rows are deliberate — fluids, void/portal blocks, and decorative attachments nobody stands on. Where the real material has no vocabulary member (glass, sand-family, ice, metal and gem storage blocks, lamp glass, shell), the nearest existing material is used rather than staying silent.

## 0.7.0

### Minor Changes

- [#51](https://github.com/nerima-games/mc-kernel/pull/51) [`5647681`](https://github.com/nerima-games/mc-kernel/commit/5647681762ea3ae2ea77535d1d7ab9186b0765ef) Thanks [@takeokunn](https://github.com/takeokunn)! - Merge the player-settings value rules into one settings domain: captionsEnabled joins the type, rebindKey replaces bindKey with conflict-swap semantics (the colliding action gives up its code rather than being silently overwritten), and two defaults change to what a player actually gets — audioEnabled true (the browser autoplay gate already prevents a cold-open blast, so false only produced a silent game) and mouseSensitivity 1, the multiplier identity. Pre-1.0 minor, but note the removed export and the changed defaults: a consumer reading DEFAULT_SETTINGS or normalising an empty object sees different values.

## 0.6.1

### Patch Changes

- [#49](https://github.com/nerima-games/mc-kernel/pull/49) [`63d4e7c`](https://github.com/nerima-games/mc-kernel/commit/63d4e7ccc993a736b74f32c974d52ba28724697a) Thanks [@takeokunn](https://github.com/takeokunn)! - Fix two block-registry drop-rule omissions: `glowstone` now carries `silkTouchItem: 'glowstone'` (silk touch previously still yielded `glowstone_dust`), and `tall_grass`/`fern` now resolve to `drops: DROPS_NOTHING` instead of falling through to "drops one of itself".

## 0.6.0

### Minor Changes

- [#47](https://github.com/nerima-games/mc-kernel/pull/47) [`635b96e`](https://github.com/nerima-games/mc-kernel/commit/635b96ec89e16f2d1ebeb0faa431767058ca7a51) Thanks [@takeokunn](https://github.com/takeokunn)! - Add a `blastResistance` block property and `resistsExplosion(id, power)` predicate to `explosion.ts`. Reproduces mx-gameplay's `block-vocabulary.ts` mirror of `resistsNormalExplosion`, which flags `bedrock` and `obsidian` as immune to normal creeper/TNT explosions; every other block defaults to `blastResistance: 0`.

### Patch Changes

- [#46](https://github.com/nerima-games/mc-kernel/pull/46) [`97bc13a`](https://github.com/nerima-games/mc-kernel/commit/97bc13a2431cbf10f34fcc6e25bcb282a485c8cb) Thanks [@takeokunn](https://github.com/takeokunn)! - Complete the org toolchain devDependency pin set: knip 6.33.0 (its verify gate arrives in Wave 3; the pin belongs to the Wave 0 table) plus @effect/vitest 0.30.0 where it was missing.

## 0.5.1

### Patch Changes

- [#43](https://github.com/nerima-games/mc-kernel/pull/43) [`471591a`](https://github.com/nerima-games/mc-kernel/commit/471591a841679ecbdddd3ec6caff10c43103b4a2) Thanks [@takeokunn](https://github.com/takeokunn)! - Toolchain frozen to org pin set (TypeScript 7.0.2, vitest 4.1.11, effect 3.22.1, node 24, pnpm 11.24.0); build switched to tsc emit; release workflow added

## 0.5.0

### Minor Changes

- [#39](https://github.com/nerima-games/mc-kernel/pull/39) [`b35a300`](https://github.com/nerima-games/mc-kernel/commit/b35a300872458f1f3bc17d1c4ae3b70b9538daf5) Thanks [@takeokunn](https://github.com/takeokunn)! - **Three new shared-vocabulary domains, plus a memory-regression fix with no public-behaviour change.**
  
  ## New domains (MINOR: new types and functions)
  
  `domain/game-mode`, `domain/game-rule`, and `domain/damage-type` are now public, each exported from the
  root barrel and its own `@nerima-games/mc-kernel/domain/*` subpath.
  
  - `game-mode` follows the `status-effect` / `biome` three-file shape (closed vocabulary + a per-member value
    table): `GameMode` (`survival`/`creative`/`adventure`/`spectator`) and `Difficulty`
    (`peaceful`/`easy`/`normal`/`hard`), each with a `*Properties` table (break/place/fly permission, block
    collision, damage, hunger consumption, hostile-spawn eligibility, and damage/hunger multipliers). Mode
    switching permission itself stays with the upper layer.
  - `game-rule` follows the `settings` two-file shape (bounded defaults, normalisation and pure update in one
    module rather than a separate `-validation.ts`): the subset of vanilla gamerules a world-simulation tick
    actually branches on — daylight/weather cycling, mob spawning/griefing, `keepInventory`, fire spread,
    `doInsomnia`, natural regeneration, immediate respawn, the four damage-source toggles, random tick speed,
    entity cramming, the sleep-skip threshold, and the mob spawn radius. Announcement/log/admin rules
    (`showDeathMessages`, `reducedDebugInfo`, …) are excluded — nothing in a physics or entity tick reads them.
  - `damage-type` publishes Java Edition 1.21's closed `DamageType` vocabulary (armour-reduction eligibility,
    invulnerability-bypass, `kind`, difficulty scaling) but deliberately **excludes** the raw-damage-to-final-
    damage mitigation calculation. See `docs/responsibility.md` §3-7 for why the vocabulary passes the kernel-
    admission test (`mc-audio` picks a hurt sound and `mx-ui` renders a death message from the same type, and
    the two cannot reach each other on the dependency graph) while the mitigation arithmetic does not (its only
    identified consumer, `mx-gameplay`, reaches kernel through an ordinary dependency edge) — and the re-open
    condition under which that could change.
  
  ## Internal (PATCH: no public-behaviour change)
  
  **`domain/block-registry-indexes.ts`'s dense id-indexed lookup tables are now sized from the highest
  registered block id, not from `BlockId`'s type ceiling (`BLOCK_ID_MAX`).** The two answer different questions
  — `BLOCK_ID_MAX` is what a `BlockId` may be, the table length is how long the lookup arrays must be — and they
  coincided only while the registry filled the whole 16-bit id space introduced by the `Chunk` v2 wire format
  (previous changeset). Every capability-flag and property column was already pre-filled with that flag's or
  property's documented default before registry rows overwrote their own id, and every accessor now falls back
  to the same documented default for any id outside the (now shorter) table — so the answer for every id is
  unchanged; only resident memory shrinks, restoring `block-registry`'s import cost to its pre-widening value.
  No caller-visible signature, type, or default changed, so this ships as PATCH despite touching a file with a
  public re-export surface.
  
  ## Package is `0.x`
  
  Per `docs/versioning.md` §6, "new type or function" classifies MINOR both before and after `1.0.0`, so the
  three new domains set this changeset's bump. The registry-indexes fix is PATCH on its own and does not raise
  that bump — changesets records the highest classification present in a release, not an additional one.

- [#39](https://github.com/nerima-games/mc-kernel/pull/39) [`b35a300`](https://github.com/nerima-games/mc-kernel/commit/b35a300872458f1f3bc17d1c4ae3b70b9538daf5) Thanks [@takeokunn](https://github.com/takeokunn)! - **Eight new shared-vocabulary domains, and two MAJOR-classified changes buried inside them: a changed default and a changed wire format.**
  
  ## New domains (MINOR: new types and functions)
  
  `domain/random-source`, `domain/status-effect`, `domain/entity-type`, `domain/biome`,
  `domain/light`, `domain/heightmap`, `domain/block-entity`, and `domain/tag-membership` are now
  public, each exported from the root barrel and its own `@nerima-games/mc-kernel/domain/*`
  subpath. Every one satisfies `docs/responsibility.md` §3-2's admission test: at least two
  repositories need the vocabulary and cannot reach each other through the dependency graph
  (`mc-noise` / `mc-meshing` / `mc-physics` / `mc-save` / `mc-audio` are the five repositories with
  no edge but kernel). See `docs/public-api.md` for the full surface of each.
  
  ## Breaking (MAJOR per `docs/versioning.md` §6, shipped as a `0.x` minor bump)
  
  **`ingredientMatches`'s default for an omitted `itemTags` argument changed from an empty map to
  `VANILLA_ITEM_TAG_MEMBERSHIPS`** (`src/domain/recipe-data.ts:466`, consumed at four call sites in
  `src/domain/recipe-matching.ts`). Previously, calling `ingredientMatches` without an explicit
  `itemTags` meant every tag ingredient silently failed to match. It now resolves against the
  kernel's vanilla tag table (`domain/tag-membership.ts`). `docs/versioning.md` §6 classifies a
  default-value change as MAJOR ("下流の挙動が黙って変わる。最も危険") because it changes the
  behaviour of every caller that never wrote anything — exactly the risk that classification exists
  to flag. A caller that depended on the old empty-default behaviour (tag ingredients never
  matching) must now pass an empty `Map` explicitly.
  
  **The `Chunk` wire format gained a v2 encoding** (`src/domain/chunk.ts`). Block elements widen
  from 8-bit to 16-bit; `encodeChunk` always emits v2 and never re-emits v1, though `decodeChunk`
  still reads v1 bytes through a compatibility path. The payload-length header field at byte offset
  20 changes meaning from an element count to a byte count — the two were indistinguishable under
  v1's one-byte elements, but diverge now. `decodeChunk` validates each 16-bit element against the
  block registry before narrowing it to the one-byte-per-element shape `BlockState` stores, so a
  corrupt id above 255 cannot alias a valid id through truncation. `BlockId` numbering itself is
  unchanged (`BLOCK.SAND === 5` still holds). Any code that parses encoded chunk bytes directly
  (rather than through `encodeChunk` / `decodeChunk`) must account for the new element width and
  payload-length semantics.
  
  ## Package is `0.x`
  
  Per `docs/versioning.md` §6, a `0.x` package reads MAJOR-classified changes as a **minor** bump
  (`0.4.0` → `0.5.0`), not a major bump — hence `minor` above for both the tag-matching default and
  the chunk wire format, alongside the eight new domains. `1.0.0` is deferred to a maintainer
  decision made after downstream repositories actually consume this contract
  (`docs/versioning.md` §2, §7).

## 0.4.0

### Minor Changes

- [#31](https://github.com/nerima-games/mc-kernel/pull/31) [`912b059`](https://github.com/nerima-games/mc-kernel/commit/912b05977afcc6c9df49982676abf55f65aa1d4c) Thanks [@takeokunn](https://github.com/takeokunn)! - **Breaking for consumers: `effect` moved from `dependencies` to `peerDependencies`.**
  
  mc-kernel exports a `Context.Tag` (`ClockPort`) and `Effect` values, so the copy
  of `effect` a consumer runs has to be the copy the kernel's values were built
  against. Declaring it as a regular dependency let a second copy be installed
  silently — and `effect` 4.x is already published on the `rc` and `beta`
  dist-tags, so a consumer moving to 4 while this package pinned `^3.22.1` would
  have got exactly that.
  
  A consumer that relied on mc-kernel to pull `effect` in transitively must now
  declare `effect` in its own `package.json`. Every package in the Effect
  organisation that builds on `effect` — `@effect/platform`, `@effect/schema`,
  `@effect/cli`, `@effect/experimental`, `@effect/vitest` — declares it the same
  way; none declares it as a dependency.
  
  `0.x` classifies a breaking change as MINOR, hence the bump level here. See
  `docs/versioning.md` §1-1 and §6.
  
  Nothing else in the public surface changed: the package still exports the same
  158 names. The axis brand constructors were renamed internally from `blockAxis`
  / `chunkAxis` / `localAxis` to `BlockAxis` / `ChunkAxis` / `LocalAxis`, but the
  barrel only ever re-exported the PascalCase spelling, so the boundary is
  unaffected.

- **This is the first release consumers can actually import.**
  
  Every version published so far — 0.2.0 through 0.2.18 — ships raw TypeScript.
  Their manifests point `main`, `types` and `exports` at `./src/index.ts`, `files`
  carries `src` with no `dist`, and no subpath export is declared at all. Installing
  one and importing it fails with `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`,
  because Node does not strip types under `node_modules`, and
  `@nerima-games/mc-kernel/domain/chunk` reports that the subpath is not defined by
  `exports`.
  
  The compiled ESM build that fixes this has been in the repository for a while. It
  never reached the registry: the release workflow decides whether to publish by
  diffing the version against the previous commit, and the version was already at
  its current value when that workflow landed, so no later push could ship it. Both
  halves are fixed now — the workflow splits detection from publishing, and this
  release carries the version change that lets it fire.
  
  Verified by installing from GitHub Packages into an empty project rather than by
  type-checking: the root import resolves, both subpath exports resolve, and
  `fixedClock`, the chunk codec round trip and the coordinate conversions all run.
  Note that `pnpm package:verify` cannot catch this class of defect — it packs a
  tarball from the working tree, so it inspects the manifest about to be shipped and
  never the one already on the registry.

## 0.3.0

### Minor Changes

- **Breaking:** `Chunk.blocks` is now `ChunkBlocks` (an encapsulated `BlockState`), not a raw `Uint8Array`. `chunk()` and `decodeChunk()` still accept a raw `Uint8Array` as input and validate it into a `ChunkBlocks`, but the value stored on `Chunk.blocks` (and returned by `decodeChunk`) no longer supports the `[]` index operator. Use `blocks.get(index)` / `blocks.set(index, blockId)` for element access, `blocks.length` for the count, and `blocks.toBytes()` (copy) or `blocks.copyTo(target, offset?)` (write into a caller-owned buffer) to get raw bytes back out. See `docs/public-api.md` § Chunk バイナリ形式 for the full API.

## 0.2.19

### Patch Changes

- Expose canonical `ChunkKey` encoding and decoding for chunk-coordinate storage.
