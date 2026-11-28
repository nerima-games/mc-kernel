---
"@nerima-games/mc-kernel": minor
---

Add `dataPackIdCollisions` and `selectDataPackRegistryChecked`, which report or reject an id that two layers of one format define at the same priority. `selectDataPackRegistry` is unchanged and still resolves such an id by layer order.
