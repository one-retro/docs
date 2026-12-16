---
title: atari-7800
description: An Atari 7800 cartridge's bank switching, sound chips, television, controllers and save devices.
slug: specifications/media/atari-7800
---

**Systems:** `atari-7800` · **Read from:** an A78 header · **Status:** normative schema, optional to carry

A 7800 cartridge carries only a signature that an NTSC console checks, and nothing a producer can read as a fact. A
dump's [A78 header](https://7800.8bitdev.org/index.php/A78_Header_Specification), 128 bytes in front of the ROM, records
the board. Its fields of more than one byte are big-endian. Version 4 gives the mapper, its option and the sound chips
bytes of their own. Earlier versions pack them into bits of bytes 53 and 54, a field version 4 deprecates.

## Schema

```cddl file=./atari-7800.cddl

```

## Keys

| Key | Name           | Type  | Notes                                                              |
| --- | -------------- | ----- | ------------------------------------------------------------------ |
| 8   | `mapper`       | text  | The bank switching, from byte 64. See [Mapper](#mapper).           |
| 9   | `option`       | text  | What the board puts at $4000, from byte 65. See [Mapper](#mapper). |
| 10  | `banksets`     | bool  | Whether the board uses banksets: bit 7 of byte 65.                 |
| 11  | `audio`        | array | The sound chips beside the console's own. See [Audio](#audio).     |
| 12  | `tv`           | text  | `ntsc`, `pal` or `multiple`, from byte 57.                         |
| 13  | `controllers`  | array | The controllers in ports 1 and 2. See [Controllers](#controllers). |
| 14  | `save_devices` | array | What the game can save to. See [The save](#the-save).              |
| 15  | `xm`           | bool  | Whether the game uses the XM expansion module: bit 0 of byte 63.   |

`tv` is `pal` where bit 0 of byte 57 is set, and `ntsc` where it is not. Where bit 2 marks the game as made for both, it
is `multiple`. A producer that reads them from a header writes `banksets` and `xm` either way.

## Mapper

| `mapper`     | Byte 64 | Older bit | Bank switching |
| ------------ | ------- | --------- | -------------- |
| `linear`     | 0       | none set  | None.          |
| `supergame`  | 1       | 1         | SuperGame.     |
| `activision` | 2       | 8         | Activision's.  |
| `absolute`   | 3       | 9         | Absolute's.    |
| `souper`     | 4       | 12        | The Souper's.  |

The older bit is a bit of bytes 53 and 54 read as one big-endian number. MAME's source comments name bits 0 and 1 for
Activision and Absolute, but its code and the A78 specification use bits 8 and 9.

`option` is the low three bits of byte 65. A board with nothing at $4000 leaves it out.

| `option`   | Byte 65 | At $4000                                              |
| ---------- | ------- | ----------------------------------------------------- |
| `ram-16k`  | 1       | 16 KiB of RAM.                                        |
| `exram-a8` | 2       | 8 KiB of RAM, which the specification calls EXRAM/A8. |
| `exram-m2` | 3       | 32 KiB of RAM, EXRAM/M2.                              |
| `exrom`    | 4       | ROM, EXROM. SuperGame only.                           |
| `exfix`    | 5       | ROM, EXFIX. SuperGame only.                           |
| `exram-x2` | 6       | 32 KiB of RAM, EXRAM/X2. SuperGame only.              |

Options 1 to 3 are RAM, which any board can carry, and a producer writes them whatever byte 64 holds. It writes options
4 to 6 only where `mapper` is `supergame`, and leaves `option` out for them on any other board. It leaves `option` out
for a 7 as well.

An older header has bits for some of these too, which version 4 does not map one to one onto its own. A producer
**SHOULD NOT** write `option` from an older header.

`banksets` is bit 13 of the older field.

## Audio

| Value        | Chip                     | Older bit |
| ------------ | ------------------------ | --------- |
| `adpcm`      | An ADPCM stream at $420. | none      |
| `covox`      | A COVOX at $430.         | none      |
| `pokey-4000` | A POKEY at $4000.        | 0         |
| `pokey-440`  | A POKEY at $440.         | 10        |
| `pokey-450`  | A POKEY at $450.         | 6         |
| `pokey-800`  | A POKEY at $800.         | 15        |
| `ym2151`     | A YM2151 at $460.        | 11        |

In version 4, bits 0 to 2 of bytes 66 and 67 give the POKEY: 1 at $440, 2 at $450, 3 at both, 4 at $800, 5 at $4000. Bit
3 is the YM2151, bit 4 the COVOX and bit 5 the ADPCM stream. A board with two POKEYs lists both.

## Controllers

`controllers` holds two values, port 1's first, from bytes 55 and 56.

| Value           | Byte | Controller                 |
| --------------- | ---- | -------------------------- |
| `none`          | 0    | Nothing.                   |
| `joystick`      | 1    | A 7800 joystick.           |
| `lightgun`      | 2    | A light gun.               |
| `paddle`        | 3    | A paddle.                  |
| `trakball`      | 4    | A trak-ball.               |
| `2600-joystick` | 5    | A 2600 joystick.           |
| `2600-driving`  | 6    | A 2600 driving controller. |
| `2600-keypad`   | 7    | A 2600 keypad.             |
| `st-mouse`      | 8    | An Atari ST mouse.         |
| `amiga-mouse`   | 9    | An Amiga mouse.            |
| `savekey`       | 10   | A SaveKey or an AtariVox.  |
| `snes2atari`    | 11   | A SNES2Atari adapter.      |
| `mega7800`      | 12   | A Mega7800 controller.     |

## The save

A 7800 cartridge keeps no save of its own, so `save` is `[]`. A game saves to a device that many games share, and byte
58 says which:

| Value     | Bit | Device                                                                         |
| --------- | --- | ------------------------------------------------------------------------------ |
| `hsc`     | 0   | The High Score Cartridge: 2 KiB a battery keeps, which the XM module also has. |
| `savekey` | 1   | A SaveKey or an AtariVox: a 32 KiB EEPROM on a controller port.                |

MAME reads byte 58 as one value, 1 for the High Score Cartridge and 2 for a SaveKey. The A78 specification reads it as
bits, where 3 is both. The two agree on 1 and 2.

## Not carried

- **The title** in bytes 17 to 48, which whoever made the header typed.
- **The ROM's size** in bytes 49 to 52, which describes the file.
- **The header's version, magic and end marker**, and the interrupt bits of bytes 62, 68 and 69.
- **Bit 1 of byte 57**, which says composite or component video.
- **The signature** at the end of the ROM.

## Example

A SuperGame board with 16 KiB of RAM at $4000 and a POKEY at $450, for a game that keeps its high scores on a High Score
Cartridge.

```text
{
  0: "atari-7800",
  1: [],
  8: "supergame",
  9: "ram-16k",
  10: false,
  11: ["pokey-450"],
  12: "ntsc",
  13: ["joystick", "joystick"],
  14: ["hsc"],
  15: false,
}
```
