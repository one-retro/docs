---
title: psp
description: A PlayStation Portable UMD's product code, versions, disc set, parental level and required firmware.
slug: specifications/media/psp
---

**Systems:** `psp` · **Read from:** PSP_GAME/PARAM.SFO on the UMD · **Status:** normative schema, optional to carry

A UMD describes its game in `PSP_GAME/PARAM.SFO`, a table of named values in Sony's PSF format. Each key here is one of
those values, under the name [uOFW](https://github.com/uofw/uofw/blob/master/src/kd/modulemgr/pbp.h) and
[PPSSPP](https://github.com/hrydgard/ppsspp/blob/master/Core/ELF/ParamSFO.cpp) give it.

This kind describes a UMD game, whose `CATEGORY` is `UG`. A PARAM.SFO of any other category, such as a downloaded game's
or a save's, describes no UMD. A producer writes no `psp` medium from it.

## Schema

```cddl file=./psp.cddl

```

## Keys

| Key | Name             | Type | Notes                                                          |
| --- | ---------------- | ---- | -------------------------------------------------------------- |
| 8   | `disc_id`        | text | `DISC_ID`: four letters and five digits, `ULUS10041`.          |
| 9   | `title`          | text | `TITLE`.                                                       |
| 10  | `version`        | text | `DISC_VERSION`, as written: the release's version.             |
| 11  | `app_version`    | text | `APP_VER`, as written: the application's version.              |
| 12  | `disc_number`    | uint | `DISC_NUMBER`: which disc of its set this is, counting from 1. |
| 13  | `disc_count`     | uint | `DISC_TOTAL`: how many discs the set has.                      |
| 14  | `parental_level` | uint | `PARENTAL_LEVEL`, from 0 to 11.                                |
| 15  | `firmware`       | text | `PSP_SYSTEM_VER`: the system software the game needs, `6.60`.  |

`disc_id` is the product code as PARAM.SFO spells it, with no hyphen. The `game` map's
[`serial`](/specifications/bundle/#game-hints-map) holds it as catalogs spell it, with a hyphen after the four letters:
`ULUS-10041`. A save's directory is usually named for `disc_id` too.

`version` is the one Redump uses to tell releases apart. `app_version` rises with a patch, and the two can differ on one
disc. Both are kept as written, since they are compared for equality.

A producer writes `disc_number` and `disc_count` both or neither. `title` is the title as the UMD gives it, which the
`game` map's `title` can also hold.

`firmware` is the version number a PSP shows, `major.minor` with two digits after the point. `PSP_SYSTEM_VER` already
reads that way.

## The save

A UMD keeps no save, and has no clock. Saves go to the Memory Stick. `save` is an empty array, and `clock` is always
absent.

## Not carried

- **`REGION`**, which UMD games set to `0x8000`, every region. A UMD game plays on any PSP.
- **`CATEGORY`**, which names the kind of content, `UG` for a UMD game.
- **`ATTRIBUTE`**, whose bits no source checked here describes, and **`HRKGMP_VER`**, whose meaning is unknown.
- **`UMD_DATA.BIN`**, which repeats the product code and holds two fields no source describes.
- **The key a game passes to encrypt its saves**, which is in its code rather than any header, and is a key.

## Example

A UMD whose PARAM.SFO holds a single disc that needs system software 2.00.

```text
{
  0: "psp",
  1: [],
  8: "ULUS10041",
  9: "Example Game",
  10: "1.00",
  11: "01.00",
  12: 1,
  13: 1,
  14: 3,
  15: "2.00",
}
```
