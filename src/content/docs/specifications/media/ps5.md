---
title: ps5
description: A PlayStation 5 disc's product code, version, disc count and required firmware, from its bd/param.json.
slug: specifications/media/ps5
---

**Systems:** `ps5` · **Read from:** bd/param.json on the disc · **Status:** normative schema, optional to carry

A PlayStation 5 disc describes itself in `bd/param.json`: a binary prefix, then a JSON object. Its keys are documented
only from discs people have read, such as [this analysis](https://raleighlittles.github.io/blog/ps5-game-disc-analysis)
and [ps5devwiki](https://playstationdev.wiki/ps5devwiki/index.php/Param.json). So this kind carries only the few that
are understood.

## Schema

```cddl file=./ps5.cddl

```

## Keys

| Key | Name         | Type | Notes                                                                |
| --- | ------------ | ---- | -------------------------------------------------------------------- |
| 8   | `title_id`   | text | `masterDataId`: four letters and five digits, `PPSA07783`.           |
| 9   | `version`    | text | `masterVersion`, as written: the disc master's version.              |
| 10  | `disc_count` | uint | `discTotal`: how many discs the set has.                             |
| 11  | `firmware`   | text | `requiredSystemSoftwareVersion`: the system software the game needs. |

`title_id` is the product code as the file spells it, with no hyphen. The `game` map's
[`serial`](/specifications/bundle/#game-hints-map) holds it with a hyphen after the four letters: `PPSA-07783`.

`version` is kept as written, since it is compared for equality.

`firmware` is the version number a PS5 shows, `major.minor` with two digits after the point. The file writes it as a
hexadecimal string whose first two bytes are the major and minor version in binary-coded decimal: `0x0700000000000000`
is `7.00`.

## The save

A PS5 disc keeps no save, and has no clock. Saves are kept by the console for one account, so `save` and `clock` are
always absent.

## Not carried

- **`discNumber`**. A single disc has been read as disc 0 of 1, so whether it counts from 0 or from 1 is not settled.
- **`role`**, which says whether a disc of a set is the one to play, and whose values beyond `Play Disc` are unknown.
- **The application's own `param.json`**, which is inside the encrypted package, with the content id and the age level.

## Example

A single disc that needs system software 7.00.

```text
{
  0: "ps5",
  8: "PPSA07783",
  9: "01.00",
  10: 1,
  11: "7.00",
}
```
