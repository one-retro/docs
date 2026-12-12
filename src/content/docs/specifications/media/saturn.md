---
title: saturn
description: A Saturn disc's system ID, from its maker and product number to its areas and peripherals.
slug: specifications/media/saturn
---

**Systems:** `saturn` · **Read from:** the system ID in the first 256 bytes of track 1 · **Status:** normative schema,
optional to carry

A Saturn disc opens its first track with IP.BIN, whose first 256 bytes are the system ID. Sega's
[Disc Format Standards](https://www.infochunk.com/saturn/segahtml_en/prgg/sofg/disc/hon/p04_10.htm) define every field.
All of them are ASCII, padded with spaces.

## Schema

```cddl file=./saturn.cddl

```

## Keys

| Key | Name             | Type  | Notes                                                                        |
| --- | ---------------- | ----- | ---------------------------------------------------------------------------- |
| 8   | `title`          | text  | The game name at $60, which can hold a title per area: `J:TITLE1  U:TITLE2`. |
| 9   | `maker`          | text  | The maker ID at $10: `SEGA ENTERPRISES`, or a licensee's `SEGA TP T-xxx`.    |
| 10  | `product_number` | text  | The product number at $20: `GS-9099`, `MK-81xxx`, `T-99901G`.                |
| 11  | `version`        | text  | The version at $2A, as written: `V1.000` for a release.                      |
| 12  | `date`           | text  | The release date at $30, which is when the master was made.                  |
| 13  | `disc`           | uint  | The disc's number in its set, from `CD-n/m` at $38.                          |
| 14  | `discs`          | uint  | How many discs the set has, from the same field.                             |
| 15  | `areas`          | array | The areas the disc declares. See [Areas](#areas).                            |
| 16  | `peripherals`    | array | The peripherals the disc declares. See [Peripherals](#peripherals).          |

`title` holds the whole field, area prefixes and all. A producer that wants one area's title writes it in the `game`
map's [`title`](/specifications/bundle/#game-hints-map).

## Areas

The area symbols at $40 name where the disc may be sold. Sega abolished four of them on 1995-03-16, in technical note
[STN-31](https://www.infochunk.com/saturn/segahtml_en/info/hon/stn31.htm), and folded each into another, but early discs
carry them.

| Value               | Symbol | Area                                                       |
| ------------------- | ------ | ---------------------------------------------------------- |
| `japan`             | `J`    | Japan.                                                     |
| `asia-ntsc`         | `T`    | Asia on NTSC: Taiwan, the Philippines, South Korea.        |
| `north-america`     | `U`    | North America, and Latin America on NTSC, Brazil among it. |
| `europe`            | `E`    | Europe, and East Asia and Latin America on PAL.            |
| `korea`             | `K`    | South Korea, abolished and now part of `T`.                |
| `brazil`            | `B`    | Brazil, abolished and now part of `U`.                     |
| `asia-pal`          | `A`    | Asia on PAL, abolished and now part of `E`.                |
| `latin-america-pal` | `L`    | Latin America on PAL, abolished and now part of `E`.       |

An abolished symbol keeps its own value, rather than the one it was folded into. `areas` is what the disc declares. The
area code objects after the security code are what the console enforces, and are not read here.

## Peripherals

| Value              | Symbol | Peripheral                                    |
| ------------------ | ------ | --------------------------------------------- |
| `mission-stick`    | `A`    | The Mission Stick                             |
| `link-cable`       | `C`    | The link cable, for a battle between consoles |
| `modem`            | `D`    | A modem, such as the NetLink                  |
| `multi-controller` | `E`    | The multi controller, or 3D pad               |
| `floppy`           | `F`    | The floppy drive                              |
| `gun`              | `G`    | A light gun                                   |
| `pad`              | `J`    | The standard control pad                      |
| `keyboard`         | `K`    | A keyboard                                    |
| `mouse`            | `M`    | The Shuttle Mouse                             |
| `mpeg`             | `P`    | The Video CD card                             |
| `data-cartridge`   | `R`    | A data cartridge                              |
| `steering`         | `S`    | A steering wheel                              |
| `multi-terminal`   | `T`    | The Multi Terminal 6                          |
| `ram-cartridge`    | `W`    | An expansion RAM cartridge                    |
| `xband`            | `X`    | The XBAND modem                               |

A letter not listed is left out. `W` does not say whether a game needs the 1 MiB cartridge or the 4 MiB one.

## The save

A Saturn game saves to the console's 32 KiB of internal backup RAM or to a backup cartridge. Nothing on the disc says
which, and the disc keeps no save: `save` is `[]` where a producer writes it. A disc has no clock. The console's is
[`x.1sav.rtc.smpc`](/specifications/extensions/x.1sav.rtc.smpc/), which a device carries.

## Not carried

- **The hardware ID** at $00, `SEGA SEGASATURN`, which only says the disc is a Saturn's.
- **The IP size, stack addresses and first read address and size** at $E0 to $F7.
- **The security code, area code objects and AIP** after $100.

## Example

An illustrative system ID: a licensee's disc, the first of two, declared for North America and played with a control
pad.

```text
{
  0: "saturn",
  1: [],
  9: "SEGA TP T-99",
  10: "T-99901G",
  11: "V1.000",
  12: "1996-11-22",
  13: 1,
  14: 2,
  15: ["north-america"],
  16: ["pad"],
}
```
