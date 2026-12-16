---
title: psvita
description: A PlayStation Vita game's title and content ids, versions, required firmware, and the save it may keep.
slug: specifications/media/psvita
---

**Systems:** `psvita` · **Read from:** sce_sys/param.sfo of the application · **Status:** normative schema, optional to
carry

A PlayStation Vita application describes itself in `sce_sys/param.sfo`, in the PSF format the PSP uses. On a game card
it sits under `app/` with the title ID as its folder. Each key here is one of its values, under the name
[Vita3K](https://github.com/Vita3K/Vita3K/blob/master/vita3k/packages/src/sfo.cpp) and the
[vitasdk](https://github.com/vitasdk/vita-toolchain/blob/master/src/vita-mksfoex/vita-mksfoex.c) give it.

## Schema

```cddl file=./psvita.cddl

```

## Keys

| Key | Name             | Type | Notes                                                                    |
| --- | ---------------- | ---- | ------------------------------------------------------------------------ |
| 8   | `title_id`       | text | `TITLE_ID`: four letters and five digits, `PCSE00001`.                   |
| 9   | `content_id`     | text | `CONTENT_ID`: the store region, the publisher, the title ID and a label. |
| 10  | `title`          | text | `TITLE`.                                                                 |
| 11  | `version`        | text | `VERSION`, as written: the data's version.                               |
| 12  | `app_version`    | text | `APP_VER`, as written: the application's version.                        |
| 13  | `parental_level` | uint | `PARENTAL_LEVEL`.                                                        |
| 14  | `firmware`       | text | `PSP2_SYSTEM_VER`: the system software the game needs. See below.        |
| 15  | `save_size`      | uint | `SAVEDATA_MAX_SIZE`: the most the game's saves may take, in bytes.       |
| 16  | `save_title_id`  | text | `INSTALL_DIR_SAVEDATA`: the title ID whose save folder the game uses.    |

`title_id` is the product code as param.sfo spells it, with no hyphen. The `game` map's
[`serial`](/specifications/bundle/#game-hints-map) holds it with a hyphen after the four letters: `PCSE-00001`.
`content_id` repeats it, after the two letters of the store region and the publisher's code, as in
`UP9000-PCSE00001_00-EXAMPLE000000000`.

`version` and `app_version` are kept as written, since they are compared for equality.

`firmware` is the version number a Vita shows, `major.minor` with two digits after the point. `PSP2_SYSTEM_VER` holds it
in binary-coded decimal, and `0x03600000` is `3.60`.

## The save

A Vita game keeps its saves on the console's own storage, never on the card, and a card has no clock. A card's `save` is
an empty array. A title from the PlayStation Store has no card, and `save` is absent. param.sfo does not say which of
the two a title is. A producer writes `save` as an empty array only where it read the title off a card, and otherwise
leaves it out. `clock` is always absent. Two keys still matter to a save:

- `save_size` is the quota the game asked for. param.sfo gives it in KiB, and this key in bytes.
- `save_title_id` is the title ID of the folder the game keeps its saves in, where it is not the game's own. Two
  editions of a game that share their saves name one folder. A game that leaves `INSTALL_DIR_SAVEDATA` out uses its own
  `title_id`, and the key is left out too.

## Not carried

- **`CATEGORY`**, **`ATTRIBUTE`**, **`ATTRIBUTE2`** and **`REGION_DENY`**, whose values beyond the few the SDK names no
  source checked here confirms.
- **The prefixes a title ID starts with**, which are a convention of the store rather than a field.
- **`GC_RO_SIZE` and `GC_RW_SIZE`**, the sizes of a game card's partitions, whose bearing on a save is not documented.
- **The keys a save is encrypted with**, which belong to one console and one account.

## Example

A game card whose param.sfo asks for a 1 MiB save quota and system software 3.60.

```text
{
  0: "psvita",
  1: [],
  8: "PCSE00001",
  9: "UP9000-PCSE00001_00-EXAMPLE000000000",
  10: "Example Game",
  11: "01.00",
  12: "01.00",
  13: 5,
  14: "3.60",
  15: 1048576,
}
```
