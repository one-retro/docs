---
title: wii
description: A Wii title's game code, maker, disc number, version and region, and the title and IOS its TMD names.
slug: specifications/media/wii
---

**Systems:** `wii` · **Read from:** the disc header, the region block, the TMD · **Status:** normative schema, optional
to carry

A Wii disc starts with the same header as a [GameCube disc](/specifications/media/gc/), and keeps a region block at
$4E000. Its game partition begins with a ticket and a [TMD](https://wiibrew.org/wiki/Title_metadata), which are plain
even though the data after them is encrypted. All are big-endian. [wiibrew](https://wiibrew.org/wiki/Wii_disc) describes
the layout.

A title the console downloads, as WiiWare and Virtual Console games are, has a TMD of its own and no disc. Its medium
carries `game_code`, `maker`, `region`, `title_id`, `title_version` and `ios`, all read from the TMD.

## Schema

```cddl file=./wii.cddl

```

## Keys

| Key | Name            | Type | Notes                                                                               |
| --- | --------------- | ---- | ----------------------------------------------------------------------------------- |
| 8   | `title`         | text | The game name at $020.                                                              |
| 9   | `game_code`     | text | The four characters at $000: `RMGE`.                                                |
| 10  | `maker`         | text | The maker code at $004, or at $198 of a download's TMD: `01` for Nintendo.          |
| 11  | `disc`          | uint | The disc's number in its set, counted from 1. $006 counts from 0.                   |
| 12  | `version`       | uint | The disc's version at $007.                                                         |
| 13  | `region`        | text | `ntsc-j`, `ntsc-u`, `pal` or `ntsc-k`. See [Region](#region).                       |
| 14  | `title_id`      | uint | The title ID at $18C of the TMD.                                                    |
| 15  | `title_version` | uint | The title version at $1DC of the TMD.                                               |
| 16  | `ios`           | uint | The IOS the game runs on: the low 32 bits of the system version at $184 of the TMD. |

`game_code` is a console letter, `R` or `S` on a Wii disc, then two characters for the game and a country letter, as on
a GameCube disc. A download has no disc header, and its `game_code` is the low 32 bits of its title ID. `title` is
decoded as it is there: Shift JIS where `region` is `ntsc-j`, and Windows-1252 otherwise.

`title_id`'s high 32 bits are $00010000 on most discs, and $00010004 on a disc that installs a channel. They are
$00010001 on a download. Its low 32 bits are the four characters of `game_code`. A producer with no TMD to read takes
the title ID from the title's [save](/specifications/saves/#a-wii-save), which sits in a directory named for it.

Some channels hold 0 where a TMD keeps `maker`. A producer leaves `maker` out where the two bytes there are not both
digits or capital letters.

The system version at $184 is the IOS's own title ID. Its high 32 bits are $00000001, for a system title. A producer
does not read them. `ios` is the low 32 bits, which number the IOS. Where they hold more than 255, a producer leaves
`ios` out.

## Region

The System Menu refuses a disc whose region at $4E000 is not the console's. $4E000 holds 0 for `ntsc-j`, which takes in
Taiwan, 1 for `ntsc-u`, 2 for `pal` and 4 for `ntsc-k`. Dolphin reads 3 as region-free, as a TMD's region field does.
wiibrew's table of the region block does not list 3. A producer leaves `region` out for 3.

A download has no region block. Its `region` is the TMD's region field at $19C, which holds the same numbers.

## The save

A Wii game keeps its [save](/specifications/saves/#a-wii-save) in the console's NAND, under its title ID. A disc's
`save` is an empty array. A download has no disc, and `save` is absent. Every Wii has a clock of its own, so `clock` is
always absent.

## Not carried

- **The age ratings** in the region block.
- **The partition table, the update partition and the hashes.** The hash tables verify a dump, which the hashes in
  `game` already identify.
- **The flags that turn off hashing and encryption**, which only development and homebrew discs set.
- **The burst cutting area**, which differs between pressings.

## Example

The North American Super Mario Galaxy.

```text
{
  0: "wii",
  1: [],
  9: "RMGE",
  10: "01",
  11: 1,
  12: 0,
  13: "ntsc-u",
}
```
