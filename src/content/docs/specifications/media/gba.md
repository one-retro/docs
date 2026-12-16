---
title: gba
description: A Game Boy Advance cartridge's header, save chip, clock and sensors.
slug: specifications/media/gba
---

**Systems:** `gba` · **Read from:** the cartridge header at $000, the save library in the ROM, the cartridge ·
**Status:** normative schema, optional to carry

A Game Boy Advance cartridge carries its header at $000 to $0BF of its ROM. The header names the game, and says nothing
of the save chip, the clock or anything else on the cartridge. Those come from the library Nintendo's SDK links into the
ROM, from the cartridge, or from a database such as
[mGBA's overrides](https://github.com/mgba-emu/mgba/blob/master/src/gba/overrides.c).
[GBATEK](https://problemkaputt.de/gbatek.htm) is the reference for every field.

## Schema

```cddl file=./gba.cddl

```

## Keys

| Key | Name        | Type  | Notes                                                                     |
| --- | ----------- | ----- | ------------------------------------------------------------------------- |
| 8   | `title`     | text  | The 12 characters at $0A0, uppercase ASCII padded with $00.               |
| 9   | `game_code` | text  | The four characters at $0AC. See [Game code](#game-code).                 |
| 10  | `maker`     | text  | The two characters at $0B0, as Nintendo's list of maker codes gives them. |
| 11  | `version`   | uint  | The software version at $0BC, from 0.                                     |
| 12  | `rom`       | uint  | ROM, in bytes, which the header does not give and the dump's size does.   |
| 13  | `library`   | text  | The save library the ROM links. See [The save](#the-save).                |
| 14  | `features`  | array | What the cartridge has beyond its memory. See [Features](#features).      |

## Game code

The game code is the middle of the serial on the box: `AXVE` in `AGB-AXVE-USA`. Its last letter is where the game was
sold:

| Letter | Where                          |
| ------ | ------------------------------ |
| `J`    | Japan                          |
| `E`    | The United States, and English |
| `P`    | Europe and elsewhere           |
| `D`    | German                         |
| `F`    | French                         |
| `I`    | Italian                        |
| `S`    | Spanish                        |

Its first letter hints at the hardware: `U` for Boktai's clock and solar sensor, and `R` for WarioWare Twisted's gyro. A
producer **MUST NOT** read `features` off that letter alone.

## The save

The header has no save type. Nintendo's save library leaves an ID string in the ROM, word-aligned, which names the chip
it drives and the library's version. `library` is that string. A ROM that holds more than one, or none, leaves it out.
The same string found twice counts once, while two versions of one library count as two. `SIIRTC_Vnnn`, the clock's
library, does not count.

| String          | Chip                                    | Entry in `save`               |
| --------------- | --------------------------------------- | ----------------------------- |
| `SRAM_Vnnn`     | 32 KiB of SRAM a battery keeps, or FRAM | `sram` or `fram`, 32768 bytes |
| `EEPROM_Vnnn`   | A serial EEPROM of 512 bytes or 8 KiB   | `eeprom`, 512 or 8192 bytes   |
| `FLASH_Vnnn`    | 64 KiB of flash                         | `flash`, 65536 bytes          |
| `FLASH512_Vnnn` | 64 KiB of flash                         | `flash`, 65536 bytes          |
| `FLASH1M_Vnnn`  | 128 KiB of flash, in two banks          | `flash`, 131072 bytes         |

The string does not settle the chip, so it does not settle `save`:

- `SRAM_V` is SRAM a battery keeps on F-Zero's cartridge and a Fujitsu MB85R256 FRAM, which needs none, on WarioWare
  Twisted's. Only the chip tells them apart.
- `EEPROM_V` is a 512-byte chip, marked 9853, on Super Mario Advance's cartridge and an 8 KiB chip, marked 9854, on
  Boktai's. The game finds out which as it runs, from how many address bits it sends.
- Some games carry no string, or one that misleads. Emulators keep tables of game codes to correct them.

A producer writes `save` from the chip, from a database, or from watching the game address the EEPROM. One that has only
the string writes a flash entry from it. Such a producer **SHOULD** leave `save` out for `SRAM_V` or `EEPROM_V`.

A flash chip answers its ID command with a code naming its maker and its size, which games check. GBATEK lists those
that occur:

| ID    | Chip                   |
| ----- | ---------------------- |
| $D4BF | SST's, of 64 KiB       |
| $1CC2 | Macronix's, of 64 KiB  |
| $1B32 | Panasonic's, of 64 KiB |
| $3D1F | Atmel's, of 64 KiB     |
| $1362 | Sanyo's, of 128 KiB    |
| $09C2 | Macronix's, of 128 KiB |

`part` names the chip where a producer read it off the chip. An emulator's default ID is not the cartridge's. A producer
**MUST NOT** write a `part` from one.

`clock` is `s3511a` for the Seiko S-3511A a cartridge wires to its GPIO port, which
[`x.1sav.rtc.s3511a`](/specifications/extensions/x.1sav.rtc.s3511a/) reads. Pokemon Ruby, Sapphire and Emerald have one,
and so do the Boktai games. A ROM that links `SIIRTC_Vnnn` drives one, and a database gives the rest.

## Features

| Value      | The cartridge has                                                         |
| ---------- | ------------------------------------------------------------------------- |
| `e-reader` | The e-Reader's card scanner.                                              |
| `gyro`     | A gyro sensor on its GPIO port, as WarioWare Twisted does.                |
| `rumble`   | A rumble motor on its GPIO port, as WarioWare Twisted and Drill Dozer do. |
| `solar`    | A solar sensor on its GPIO port, as the Boktai games do.                  |
| `tilt`     | A two-axis tilt sensor, as Yoshi's Universal Gravitation does.            |

## Not carried

- **The logo and the entry point** at $000 to $09F, and the fixed byte, unit code, device type and reserved bytes.
- **The complement check** at $0BD. It verifies a dump, and the hashes in `game` already identify one.
- **A multiboot image's extra fields** at $0C0, which a cartridge does not use.
- **`SRAM_F_Vnnn`**, which some catalogs list as a library for FRAM. No primary source confirms it, and `library` does
  not admit it.

## Example

The North American Pokemon Ruby: 16 MiB of ROM, 128 KiB of flash that `FLASH1M_V103` drives, and a clock.

```text
{
  0: "gba",
  1: [{ 0: "flash", 1: 131072 }],
  2: "s3511a",
  8: "POKEMON RUBY",
  9: "AXVE",
  10: "01",
  11: 0,
  12: 16777216,
  13: "FLASH1M_V103",
}
```
