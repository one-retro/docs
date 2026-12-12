---
title: ngp
description: A Neo Geo Pocket or Pocket Color cartridge's header, and the flash it keeps its save in.
slug: specifications/media/ngp
---

**Systems:** `ngp`, `ngpc` · **Read from:** the cartridge header at $00, the flash chip · **Status:** normative schema,
optional to carry

A Neo Geo Pocket cartridge carries a 64-byte header at the start of its ROM, little-endian as the TLCS-900 is. A Pocket
Color cartridge carries the same one, with a flag set. One kind covers both. NeoPop's `rom.h`, in
[beetle-ngp](https://github.com/libretro/beetle-ngp-libretro), reads it.

## Schema

```cddl file=./ngp.cddl

```

## Keys

| Key | Name          | Type | Notes                                                                                  |
| --- | ------------- | ---- | -------------------------------------------------------------------------------------- |
| 8   | `title`       | text | The 12-character title at $24.                                                         |
| 9   | `catalog`     | uint | The game's ID, a 16-bit number at $20.                                                 |
| 10  | `sub_catalog` | uint | The byte at $22, which dumping.guide calls version information.                        |
| 11  | `license`     | text | Who made the game, from the license string at $00. See [License](#license).            |
| 12  | `color`       | bool | Whether the game is a Pocket Color game: $23 reads $10 for one and $00 for a mono one. |

## License

| Value         | $00                                          | Meaning              |
| ------------- | -------------------------------------------- | -------------------- |
| `snk`         | `COPYRIGHT BY SNK CORPORATION`               | A game SNK made.     |
| `third-party` | `LICENSED BY SNK CORPORATION`, after a space | A game SNK licensed. |

`color` is what $23 says, and NeoPop corrects it for at least three games: Neo-Neo, the Cool Cool Jam sample and
Dokodemo Mahjong. How `catalog` maps onto the serial on a cartridge's label is not documented.

## The save

A Neo Geo Pocket game saves into the cartridge's own flash. The BIOS erases and rewrites the flash's blocks, and keeps
the last for itself, so a save is the flash as the game left it. `save` is that chip, as a `flash` entry at its full
size, which [MAME's driver](https://github.com/mamedev/mame/blob/master/src/mame/snk/ngp.cpp) gives by device ID:

| Chip    | Device ID | `size`  | Blocks                                 |
| ------- | --------- | ------- | -------------------------------------- |
| 4 Mbit  | $AB       | 524288  | 7 of 64 KiB, then 32, 8, 8 and 16 KiB  |
| 8 Mbit  | $2C       | 1048576 | 15 of 64 KiB, then 32, 8, 8 and 16 KiB |
| 16 Mbit | $2F       | 2097152 | 31 of 64 KiB, then 32, 8, 8 and 16 KiB |

A 32 Mbit cartridge has two 16 Mbit chips, and two entries. The chip can be larger than a dump of it: Delta Warp is on
an 8 Mbit chip, and the Pusher Program on a 16 Mbit one. A producer **SHOULD** give the chip's size, not the dump's.
Toshiba, Samsung and Sharp all made the chips. The sources give their maker IDs rather than part numbers, so an entry
has no `part`. A cartridge has no clock.

## Not carried

- **The start address** at $1C.
- **The reserved bytes** at $30 to $3F.

## Example

An illustrative header: a Pocket Color game SNK made, on an 8 Mbit chip.

```text
{
  0: "ngp",
  1: [{ 0: "flash", 1: 1048576 }],
  8: "EXAMPLE",
  9: 1,
  10: 0,
  11: "snk",
  12: true,
}
```
