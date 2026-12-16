---
title: ps4
description: A PlayStation 4 game's title and content ids, versions, parental level, required firmware and features.
slug: specifications/media/ps4
---

**Systems:** `ps4` · **Read from:** the application's param.sfo · **Status:** normative schema, optional to carry

A PlayStation 4 disc holds its game as a package. The package's `sce_sys/param.sfo` describes it in the PSF format
earlier PlayStations use. That table sits in the package's unencrypted entries. Each key here is one of its values,
under the name [shadPS4](https://github.com/shadps4-emu/shadPS4/blob/main/src/common/elf_info.h) and
[psdevwiki](https://www.psdevwiki.com/ps4/Param.sfo) give it.

## Schema

```cddl file=./ps4.cddl

```

## Keys

| Key | Name             | Type  | Notes                                                                    |
| --- | ---------------- | ----- | ------------------------------------------------------------------------ |
| 8   | `title_id`       | text  | `TITLE_ID`: four letters and five digits, `CUSA00068`.                   |
| 9   | `content_id`     | text  | `CONTENT_ID`: the store region, the publisher, the title ID and a label. |
| 10  | `title`          | text  | `TITLE`.                                                                 |
| 11  | `version`        | text  | `VERSION`, as written.                                                   |
| 12  | `app_version`    | text  | `APP_VER`, as written.                                                   |
| 13  | `parental_level` | uint  | `PARENTAL_LEVEL`.                                                        |
| 14  | `firmware`       | text  | `SYSTEM_VER`: the system software the game needs. See below.             |
| 15  | `features`       | array | What the game supports, from `ATTRIBUTE`. See [Features](#features).     |

`title_id` is the product code as param.sfo spells it, with no hyphen. The `game` map's
[`serial`](/specifications/bundle/#game-hints-map) holds it with a hyphen after the four letters: `CUSA-00068`. A disc
and the same game bought online share one title ID in most regions. `content_id` is where the region shows: its first
two letters are the store's, `UP` for the United States and `EP` for Europe.

`version` and `app_version` are kept as written, since they are compared for equality.

`firmware` is the version number a PS4 shows, `major.minor` with two digits after the point. `SYSTEM_VER` holds it in
binary-coded decimal, so `0x05050000` is `5.05` and `0x10000000` is `10.00`.

## Features

`features` is a set, decoded from the bits of `ATTRIBUTE` that name what a game supports.

| Value             | Bit | The game                     |
| ----------------- | --- | ---------------------------- |
| `stereoscopic-3d` | 3   | Supports stereoscopic 3D.    |
| `vr`              | 14  | Supports PlayStation VR.     |
| `pro`             | 23  | Is enhanced for the PS4 Pro. |
| `vr-required`     | 26  | Needs PlayStation VR.        |
| `hdr`             | 29  | Supports HDR output.         |

## The save

A PS4 disc keeps no save, and has no clock. Saves are kept by the console for one account. A disc's `save` is an empty
array. A title from the PlayStation Store has no disc, and `save` is absent. param.sfo does not say which of the two a
title is. A producer writes `save` as an empty array only where it read the title off a disc, and otherwise leaves it
out. `clock` is always absent.

## Not carried

- **The other bits of `ATTRIBUTE`**, which set how the console treats the game rather than what it supports.
- **`CATEGORY`**, whose values beyond the application, the patch and add-on content no source checked here confirms.
- **The disc's own param.sfo**, which repeats a few of these values for the disc rather than the game. Nothing in its
  table tells it from the application's. A producer reads the package's `sce_sys/param.sfo`, and not a param.sfo found
  elsewhere on the disc.
- **The keys a save is encrypted with**, which belong to one account.

## Example

A North American disc whose param.sfo needs system software 1.62.

```text
{
  0: "ps4",
  1: [],
  8: "CUSA00068",
  9: "UP9000-CUSA00068_00-KNACK00000000000",
  10: "Example Game",
  11: "01.00",
  12: "01.00",
  13: 3,
  14: "1.62",
}
```
