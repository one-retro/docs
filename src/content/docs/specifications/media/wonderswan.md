---
title: wonderswan
description: A WonderSwan or Pocket Challenge V2 cartridge's footer, its mapper, its save memory and its clock.
slug: specifications/media/wonderswan
---

**Systems:** `wonderswan`, `wonderswan-color`, `pocket-challenge-v2` · **Read from:** the footer in the last 16 bytes of
the ROM, the board · **Status:** normative schema, optional to carry

A WonderSwan cartridge carries its header as a footer, in the last 16 bytes of its ROM, as the
[WSdev wiki](https://ws.nesdev.org/wiki/ROM_header) describes it. A WonderSwan Color cartridge and a Pocket Challenge V2
cartridge carry the same one. One kind covers the three. A dump smaller than a power of two is padded at its start, so
the footer stays at the end.

## Schema

```cddl file=./wonderswan.cddl

```

## Keys

| Key | Name          | Type | Notes                                                                              |
| --- | ------------- | ---- | ---------------------------------------------------------------------------------- |
| 8   | `publisher`   | uint | The publisher ID at $6 of the footer, from the WSdev wiki's table: `1` for Bandai. |
| 9   | `game_id`     | uint | The game ID at $8, read from BCD.                                                  |
| 10  | `color`       | bool | Whether the game supports the WonderSwan Color, from bit 0 of $7.                  |
| 11  | `orientation` | text | `horizontal` or `vertical`, the way the game starts, from bit 0 of $C.             |
| 12  | `rom`         | uint | ROM, in bytes.                                                                     |
| 13  | `mapper`      | text | The mapper. See [Mapper](#mapper).                                                 |

Many publishers share the IDs $00 and $01, and homebrew writes any value it likes, so `publisher` alone does not name a
publisher.

$A gives the ROM's size as a code, from 128 KiB to 64 MiB. Some of those codes are inferred rather than seen on a
cartridge. A producer writes `rom` from the dump's length instead. The padding at the start of a dump counts in that
length.

## Mapper

| Value         | Mapper                                                                                         |
| ------------- | ---------------------------------------------------------------------------------------------- |
| `bandai-2001` | Bandai's 2001, which drives a Microwire EEPROM. $D reads $00.                                  |
| `bandai-2003` | Bandai's 2003, which adds a clock interface, self-flashing and more than 16 MiB. $D reads $01. |
| `karnak`      | KARNAK, a 2003 derivative with a timer and ADPCM in place of the clock. $D reads $00.          |

$D reads $00 for both a 2001 and a KARNAK. KARNAK is found only on some Pocket Challenge V2 cartridges. A producer
writes `karnak` from the board. It **SHOULD NOT** write `bandai-2001` for a Pocket Challenge V2 cartridge from $D alone.

## The save

$B gives the save memory's type and size:

| $B  | Entry                      |
| --- | -------------------------- |
| $00 | None: `save` is `[]`.      |
| $01 | `{ 0: "sram", 1: 32768 }`  |
| $02 | `{ 0: "sram", 1: 32768 }`  |
| $03 | `{ 0: "sram", 1: 131072 }` |
| $04 | `{ 0: "sram", 1: 262144 }` |
| $05 | `{ 0: "sram", 1: 524288 }` |
| $10 | `{ 0: "eeprom", 1: 128 }`  |
| $20 | `{ 0: "eeprom", 1: 2048 }` |
| $50 | `{ 0: "eeprom", 1: 1024 }` |

$01 is often documented as 8 KiB, but every known cartridge with it has 32 KiB. The console's own EEPROM is not the
cartridge's, and is never in `save`.

A Bandai 2003 cartridge can carry a Seiko S-3511A clock, which
[`x.1sav.rtc.s3511a`](/specifications/extensions/x.1sav.rtc.s3511a/) reads, and `clock` is then `s3511a`. Not every one
does. Where the chip is absent, the [WSdev wiki](https://ws.nesdev.org/wiki/Bandai_2003) says its registers read
$FF. ares takes $D reading
$01 to mean a clock is present, but the
mapper is only the clock's interface. A producer **SHOULD NOT** write `clock` from $D
alone. It writes `clock` only where it knows the board has the chip.

## Not carried

- **The jump** at $0 to $4 and **the maintenance byte** at $5.
- **Bit 7 of $9**, which write-protects the console's own EEPROM, and **the rest of $9**, which the WSdev wiki marks as
  a version with a question mark.
- **The ROM bus width and wait state**, bits 2 and 3 of $C.
- **The checksum** at $E, a sum of every byte but its own two. It verifies a dump.

## Example

An illustrative footer: a Bandai game for the WonderSwan Color, starting horizontal, on a 2003 board with 32 KiB of SRAM
and a clock.

```text
{
  0: "wonderswan",
  1: [{ 0: "sram", 1: 32768 }],
  2: "s3511a",
  8: 1,
  9: 1,
  10: true,
  11: "horizontal",
  12: 4194304,
  13: "bandai-2003",
}
```
