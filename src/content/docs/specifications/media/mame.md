---
title: mame
description:
  An arcade board as MAME catalogs it, from its ROM chips and disks to its processors, sound chips and screens.
slug: specifications/media/mame
---

**Systems:** `mame` · **Read from:** the set's entry in MAME's `-listxml`, and its driver · **Status:** normative
schema, optional to carry

An arcade game has no header to read, because it did not ship as one file. It shipped as a board of chips. MAME catalogs
each board as a set, with one file for each ROM chip. The set's name goes in the `game` map's
[`game_id`](/specifications/bundle/#game-hints-map) under `org.mamedev`. A `mame` medium describes the board that name
stands for: its ROM chips, the disks it reads, the processors and sound chips that run them, and its screens.

MAME's `-listxml` prints a set's entry, and most of these keys come from it. What a board keeps its save in comes from
the set's driver, which `-listxml` does not print.

## Schema

```cddl file=./mame.cddl

```

## Keys

| Key | Name           | Type  | Notes                                                                           |
| --- | -------------- | ----- | ------------------------------------------------------------------------------- |
| 8   | `roms`         | array | The board's ROM chips, each a map, in the order `-listxml` gives them.          |
| 9   | `disks`        | array | The disks the board reads, each a map, in the order `-listxml` gives them.      |
| 10  | `bios`         | text  | The set that holds the board's BIOS, where it has one: `naomi`.                 |
| 11  | `year`         | text  | The year MAME gives the board, as `YYYY`. A year MAME is unsure of is left out. |
| 12  | `manufacturer` | text  | Who made the board, as MAME credits it: `Capcom`.                               |
| 13  | `chips`        | array | The board's processors and sound chips, in the order `-listxml` gives them.     |
| 14  | `displays`     | array | The board's screens, in the order `-listxml` gives them.                        |

### `roms`

| Key | Name     | Type  | Notes                                                                         |
| --- | -------- | ----- | ----------------------------------------------------------------------------- |
| 0   | `name`   | text  | MAME's name for the ROM's file: `sfz.01`.                                     |
| 1   | `region` | text  | MAME's tag for what the ROM holds: `maincpu`, `gfx`, `qsound`.                |
| 2   | `size`   | uint  | In bytes.                                                                     |
| 3   | `hashes` | array | The ROM's [hash values](/specifications/common-types/hash-value/).            |
| 4   | `status` | text  | `baddump` for a dump MAME marks as bad, or `nodump` for a chip nobody dumped. |

MAME names most ROMs after the label on the chip, or after where it sits on the board. `hashes` follows the `game` map's
[`rom_hashes`](/specifications/bundle/#game-hints-map): every hash the producer has, one for each algorithm. A `nodump`
ROM has none, and a `baddump` ROM's are those of the best dump there is.

`roms` holds every ROM `-listxml` gives for the set, including those a clone shares with its parent. It leaves out the
BIOS's ROMs, which belong to the set `bios` names, because a BIOS is the cabinet's rather than the game's. A ROM that
MAME files under a device of its own, such as the program in a CPS2 board's QSound chip, is the same on every board with
that device. `-listxml` does not list it with the set, and it is not in `roms`.

### `disks`

| Key | Name       | Type  | Notes                                                                |
| --- | ---------- | ----- | -------------------------------------------------------------------- |
| 0   | `name`     | text  | MAME's name for the disk's image.                                    |
| 1   | `region`   | text  | MAME's tag for the drive the disk is in.                             |
| 2   | `hashes`   | array | The image's [hash values](/specifications/common-types/hash-value/). |
| 3   | `writable` | bool  | Whether the board writes to the disk.                                |
| 4   | `status`   | text  | `baddump` or `nodump`, as for a ROM.                                 |

A disk is a hard disk, a CD or a laserdisc, which MAME keeps as a CHD image. Its hashes are of the image's data, as
MAME's are.

### `chips`

| Key | Name    | Type | Notes                                                           |
| --- | ------- | ---- | --------------------------------------------------------------- |
| 0   | `type`  | text | `cpu` for a processor, or `audio` for a sound chip.             |
| 1   | `tag`   | text | MAME's tag for the chip on this board: `maincpu`, `qsound:dsp`. |
| 2   | `name`  | text | MAME's name for the chip's type: `Zilog Z80`.                   |
| 3   | `clock` | uint | The chip's clock in hertz, where MAME gives one.                |

`-listxml` lists a board's speakers among its sound chips, though they are not chips. They are left out.

### `displays`

| Key | Name       | Type | Notes                                                                         |
| --- | ---------- | ---- | ----------------------------------------------------------------------------- |
| 0   | `type`     | text | `raster`, `vector`, `lcd` or `svg`.                                           |
| 1   | `rotation` | uint | 0, 90, 180 or 270, as `-listxml`'s `rotate` gives it. 90 and 270 are upright. |
| 2   | `flipped`  | bool | Whether the picture is mirrored left to right, as `-listxml`'s `flipx` says.  |
| 3   | `width`    | uint | The visible width, in pixels, of a raster display.                            |
| 4   | `height`   | uint | The visible height, in pixels, of a raster display.                           |
| 5   | `refresh`  | uint | The refresh rate in millionths of a hertz: 59637405 for 59.637405 Hz.         |

`-listxml` gives the refresh rate to six decimal places, so `refresh` holds it exactly.

## The save

A board keeps its save in whatever its makers chose: battery-backed RAM, an EEPROM, a timekeeper, and often more than
one of them. Each is an entry in `save`, with a `name`. That name is the one MAME gives the file it keeps the chip's
contents in: the chip's tag, with each `:` made `_`. A save from MAME is
[one part per chip](/specifications/saves/#when-there-is-more-than-one), and each part's `path` ends with that name.

A board that keeps no save has an empty `save`. A board's clock is often a timekeeper, which is also an entry in `save`.
`clock` names it by its label in the [`x.1sav.rtc`](/specifications/extensions/x.1sav.rtc/) family where it has one, and
otherwise by MAME's short name for the chip's type, such as `m48t02`.

## Not carried

- **The set's description**, which goes in the `game` map's `title`.
- **The parent a clone names, and the set it takes ROMs from**, which are how MAME files its sets rather than facts
  about a board. `bios` is the one kept, because it names hardware.
- **The driver's status and the source file it is in**, which describe MAME.
- **The DIP switches and their settings**, which an operator sets on each board.
- **The controls and the number of players**, which are the cabinet's.
- **Samples**, which are recordings MAME plays in place of sound hardware it does not emulate.

## Example

Street Fighter Alpha: Warriors' Dreams, MAME's `sfa`. It is a CPS2 board from 1995 that keeps its settings in a 93C46
EEPROM. Its ROMs, hashes and chips are those MAME's driver gives.

```text
{
  0: "mame",
  1: [{0: "eeprom", 1: 128, 2: "93C46", 3: 16, 4: "eeprom"}],
  8: [
    {0: "sfze.03d", 1: "maincpu", 2: 524288, 3: [18542(h'6e7b9e4202b86ab237ea5634c98b71b82d812ef2'), 46010(h'ebf2054d')]},
    {0: "sfz.04b", 1: "maincpu", 2: 524288, 3: [18542(h'5318761f615c21395366b5333e75eaaa73ef2073'), 46010(h'8b73b0e5')]},
    {0: "sfz.05a", 1: "maincpu", 2: 524288, 3: [18542(h'5f39bda3e7b16508eb58e5a2e0cc58c09cf428ce'), 46010(h'0810544d')]},
    {0: "sfz.06", 1: "maincpu", 2: 524288, 3: [18542(h'b6d6912aa8f2f590335d7ff9a8214648e7131ebb'), 46010(h'806e8f38')]},
    {0: "sfz.14m", 1: "gfx", 2: 2097152, 3: [18542(h'5eb28c8de57acfeaefebdd01509c7d9ba5244705'), 46010(h'90fefdb3')]},
    {0: "sfz.16m", 1: "gfx", 2: 2097152, 3: [18542(h'07588f1ba6addc04fef3274c971174aaf3e632ab'), 46010(h'5354c948')]},
    {0: "sfz.18m", 1: "gfx", 2: 2097152, 3: [18542(h'ce25dad542308691dbe9606b26279bbd59ea4b81'), 46010(h'41a1e790')]},
    {0: "sfz.20m", 1: "gfx", 2: 2097152, 3: [18542(h'f054e95df650a891ef56da8bfb31cb2c945a9aed'), 46010(h'a549df98')]},
    {0: "sfz.01", 1: "audiocpu", 2: 131072, 3: [18542(h'75b4aef001b72a0f571b51b2b97803facc1832dd'), 46010(h'ffffec7d')]},
    {0: "sfz.02", 1: "audiocpu", 2: 131072, 3: [18542(h'e32dbd27b52ab708278045b5a829376e55a4ca81'), 46010(h'45f46a08')]},
    {0: "sfz.11m", 1: "qsound", 2: 2097152, 3: [18542(h'256526bb693a0b72443f047e060304c9b739acd1'), 46010(h'c4b093cd')]},
    {0: "sfz.12m", 1: "qsound", 2: 2097152, 3: [18542(h'0e21c9a75a17a7e7dfd8bb51098c2b9dc4c933ec'), 46010(h'8bdbc4b4')]},
    {0: "sfa.key", 1: "key", 2: 20, 3: [18542(h'aa54369b385435991ae884801228427a0d07cfc7'), 46010(h'7c095631')]},
  ],
  11: "1995",
  12: "Capcom",
  13: [
    {0: "cpu", 1: "maincpu", 2: "Motorola MC68000", 3: 16000000},
    {0: "cpu", 1: "audiocpu", 2: "Zilog Z80", 3: 8000000},
    {0: "cpu", 1: "qsound:dsp", 2: "WE|AT&T DSP16A", 3: 60000000},
    {0: "audio", 1: "qsound", 2: "QSound", 3: 60000000},
  ],
  14: [{0: "raster", 1: 0, 2: false, 3: 384, 4: 224, 5: 59637405}],
}
```
