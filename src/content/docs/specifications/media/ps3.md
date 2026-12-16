---
title: ps3
description: A PlayStation 3 disc's title ID, versions, parental level, required firmware and output formats.
slug: specifications/media/ps3
---

**Systems:** `ps3` · **Read from:** PS3_GAME/PARAM.SFO on the disc, a database · **Status:** normative schema, optional
to carry

A PlayStation 3 disc describes its game in `PS3_GAME/PARAM.SFO`, in the same PSF format a UMD uses. Each key here is one
of its values, under the name [RPCS3](https://github.com/RPCS3/rpcs3/blob/master/rpcs3/Loader/PSF.h) and
[psdevwiki](https://www.psdevwiki.com/ps3/PARAM.SFO) give it.

This kind describes a disc game, whose `CATEGORY` is `DG`. A PARAM.SFO of any other category, such as `HG` for a game
installed to the console's drive, describes no disc. A producer writes no `ps3` medium from it.

## Schema

```cddl file=./ps3.cddl

```

## Keys

| Key | Name             | Type  | Notes                                                            |
| --- | ---------------- | ----- | ---------------------------------------------------------------- |
| 8   | `title_id`       | text  | `TITLE_ID`: four letters and five digits, `BLUS30001`.           |
| 9   | `title`          | text  | `TITLE`.                                                         |
| 10  | `version`        | text  | `VERSION`, as written: the data's version.                       |
| 11  | `app_version`    | text  | `APP_VER`, as written: the application's version.                |
| 12  | `disc_number`    | uint  | Which disc of its set this is, counting from 1.                  |
| 13  | `disc_count`     | uint  | How many discs the set has.                                      |
| 14  | `parental_level` | uint  | `PARENTAL_LEVEL`, from 0 to 11.                                  |
| 15  | `firmware`       | text  | `PS3_SYSTEM_VER`: the system software the game needs. See below. |
| 16  | `resolutions`    | array | `RESOLUTION`: the output resolutions the game supports.          |
| 17  | `sound`          | array | `SOUND_FORMAT`: the audio formats the game can output.           |

`title_id` is the product code as PARAM.SFO spells it, with no hyphen. The `game` map's
[`serial`](/specifications/bundle/#game-hints-map) holds it with a hyphen after the four letters: `BLUS-30001`. Its
first letter is `B` on a disc, and its third gives the region the code was issued for. A save's directory is usually
named for the code.

`version` and `app_version` are kept as written, since they are compared for equality. A patch raises `app_version`.

`firmware` is the version number a PS3 shows, `major.minor` with two digits after the point. `PS3_SYSTEM_VER` writes it
as `04.4000`, and this key holds `4.40`. The major version is the two digits before the point, without a leading zero.
The minor version is the first two digits after it, and the last two are dropped. A value not spelled as two digits, a
point and four digits is left out.

No header numbers the discs of a set. `disc_number` and `disc_count` come from a database such as Redump's, and a
producer writes both or neither.

## Output formats

`resolutions` and `sound` are sets, decoded from the bits of `RESOLUTION` and `SOUND_FORMAT`.

| `resolutions`    | Bit    | Resolution         |
| ---------------- | ------ | ------------------ |
| `480`            | `0x01` | 480 lines          |
| `576`            | `0x02` | 576 lines          |
| `720`            | `0x04` | 720 lines          |
| `1080`           | `0x08` | 1080 lines         |
| `480-widescreen` | `0x10` | 480 lines, at 16:9 |
| `576-widescreen` | `0x20` | 576 lines, at 16:9 |

| `sound`         | Bit     | Format                   |
| --------------- | ------- | ------------------------ |
| `lpcm-2`        | `0x001` | Linear PCM, two channels |
| `lpcm-5-1`      | `0x004` | Linear PCM, 5.1 channels |
| `lpcm-7-1`      | `0x010` | Linear PCM, 7.1 channels |
| `dolby-digital` | `0x100` | Dolby Digital            |
| `dts`           | `0x200` | DTS                      |

## The save

A PlayStation 3 disc keeps no save, and has no clock. Saves go to the console's drive. `save` is an empty array, and
`clock` is always absent.

## Not carried

- **`CATEGORY`**, which names the kind of content, `DG` for a disc game.
- **`ATTRIBUTE`**, whose bits beyond the few the SDK names no source checked here confirms.
- **What `PARENTAL_LEVEL` means in each region's ratings**, a table only psdevwiki gives.
- **`PS3_DISC.SFB`**, whose layout no source checked here confirms.
- **The disc key, the disc ID and the PIC**, which decrypt the disc, and **a save's secure file ID**, which is in the
  game's code. Each is a key.

## Example

A disc whose PARAM.SFO holds data and application version `01.00` and needs system software 1.00.

```text
{
  0: "ps3",
  1: [],
  8: "BLUS30001",
  9: "Example Game",
  10: "01.00",
  11: "01.00",
  14: 9,
  15: "1.00",
  16: ["1080", "480", "720"],
  17: ["lpcm-2", "lpcm-5-1"],
}
```
