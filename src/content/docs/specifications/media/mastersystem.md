---
title: mastersystem
description: A Master System or Game Gear cartridge's TMR SEGA header, its homebrew headers, its mapper and its memory.
slug: specifications/media/mastersystem
---

**Systems:** `mastersystem`, `sega-gg` · **Read from:** the TMR SEGA header at $7FF0, the SDSC or Codemasters header
before it, the board · **Status:** normative schema, optional to carry

A Master System cartridge and a Game Gear cartridge carry the same
[TMR SEGA header](https://www.smspower.org/Development/ROMHeader), at
$7FF0. Every retail Game Gear cartridge has one, as do
most export Master System games. Some Japanese Master System games have none. SMS Power allows the header at $3FF0
or $1FF0 too, though known software uses only $7FF0. A producer looks at $7FF0, then $3FF0, then $1FF0. Homebrew can put
an [SDSC header](https://www.smspower.org/Development/SDSCHeader) in the 16 bytes before it, and Codemasters put a
[header of their own](https://www.smspower.org/Development/CodemastersHeader) there. One kind covers both consoles. An
SG-1000 cartridge has no header, and no kind.

## Schema

```cddl file=./mastersystem.cddl

```

## Keys

| Key | Name              | Type  | Notes                                                                      |
| --- | ----------------- | ----- | -------------------------------------------------------------------------- |
| 8   | `product_code`    | text  | The product code, in decimal digits. See [TMR SEGA](#tmr-sega).            |
| 9   | `version`         | uint  | The version, the low four bits of $7FFE. 0 is the first release.           |
| 10  | `region`          | text  | The console and region the header names, from the high four bits of $7FFF. |
| 11  | `title`           | text  | The SDSC header's name.                                                    |
| 12  | `author`          | text  | The SDSC header's author.                                                  |
| 13  | `description`     | text  | The SDSC header's description.                                             |
| 14  | `program_version` | text  | The SDSC header's version, as major and minor: `10.46`.                    |
| 15  | `date`            | text  | The SDSC header's release date, or the Codemasters header's build date.    |
| 16  | `mapper`          | text  | The mapper. See [Mapper](#mapper).                                         |
| 17  | `rom`             | uint  | ROM, in bytes.                                                             |
| 18  | `peripherals`     | array | The peripherals the game supports. See [Peripherals](#peripherals).        |
| 19  | `fm`              | bool  | Whether the game plays music through the YM2413 FM chip.                   |
| 20  | `sms_mode`        | bool  | Whether a Game Gear game runs the console in Master System mode.           |

## TMR SEGA

$7FFC and $7FFD hold four BCD digits of the product code, little-endian. The high four bits of $7FFE hold one more, from
0 to 15, written before them in decimal. `26 70 20` is product code 27026, and `26 70 A0` is 107026. A leading digit of
0 adds nothing, and the code is four digits.

| `region`           | $7FFF high bits | Meaning                                 |
| ------------------ | --------------- | --------------------------------------- |
| `sms-japan`        | $3              | A Master System game for Japan.         |
| `sms-export`       | $4              | A Master System game for outside Japan. |
| `gg-japan`         | $5              | A Game Gear game for Japan.             |
| `gg-export`        | $6              | A Game Gear game for outside Japan.     |
| `gg-international` | $7              | A Game Gear game for everywhere.        |

Only the export Master System BIOS checks the region. Nothing in the header tells NTSC from PAL. A cartridge with no TMR
SEGA header leaves `product_code`, `version` and `region` out.

## SDSC and Codemasters

An SDSC header fills the 16 bytes before the TMR SEGA header, wherever that is, and starts with `SDSC`. Its name, author
and description are pointers to NUL-terminated UTF-8 strings, and $FFFF or $0000 means there is none. Its version is a
BCD major and a BCD minor byte, and its date a BCD day, month and two-byte year.

A Codemasters header sits at $7FE0, before a TMR SEGA header at $7FF0, and has no signature. A producer recognises it by
its checksum and inverse checksum, which sum to $10000. It takes `date` from the header's BCD build day, month and
two-digit year, read as 19xx. The hour and minute beside them are not carried.

## Mapper

No header names the mapper. A producer writes it from the board or from a database such as
[smspower's](https://www.smspower.org/Development/Mappers) or Genesis Plus GX's.

| Value         | Mapper                                                 |
| ------------- | ------------------------------------------------------ |
| `none`        | No mapper.                                             |
| `sega`        | Sega's own, which about 99% of mapped games use.       |
| `codemasters` | Codemasters'.                                          |
| `korean`      | The Korean mapper, switching banks through $A000.      |
| `msx`         | The 8 KiB MSX-style mapper some Korean cartridges use. |
| `nemesis`     | The Korean Nemesis board.                              |
| `janggun`     | The Korean Janggun board.                              |

The Codemasters header hints at the Codemasters mapper, since that mapper is why the BIOS checksum fails. The header is
not proof of it.

`rom` is the ROM's real size. The low four bits of $7FFF give a size code that often understates it. A producer **SHOULD
NOT** write `rom` from that code.

## Peripherals

| Value          | Peripheral                |
| -------------- | ------------------------- |
| `3d-glasses`   | The SegaScope 3-D Glasses |
| `light-phaser` | The Light Phaser          |
| `paddle`       | The Paddle Control        |
| `sports-pad`   | The Sports Pad            |

No header names peripherals, the FM chip or Master System mode. A producer writes `peripherals`, `fm` and `sms_mode`
from a database. It writes `fm` or `sms_mode` as `false` only where it knows the game does not use it.

## The save

No header says whether a cartridge keeps a save. With the Sega mapper, a game enables cartridge RAM through bit 3 of
$FFFC. Most games that have it have 8 KiB, mirrored to fill 16 KiB, which is one `sram` entry of `8192` where a battery
keeps it. A few Game Gear games save to a 128-byte EEPROM instead, `{ 0: "eeprom", 1: 128, 2: "93C46" }`. Majors Pro
Baseball, Pro Yakyuu GG League and World Series Baseball are among them.

A producer writes `save` from the board or a database, and leaves it out where it has neither. A Master System or Game
Gear cartridge has no clock.

## Not carried

- **The checksum** at $7FFA, and the reserved bytes at $7FF8. The export BIOS checks the checksum, and Japanese and Game
  Gear headers often get it wrong.
- **The ROM size code**, in the low four bits of $7FFF, which `rom` replaces.
- **The Codemasters header's checksums and bank count**, which verify a dump.

## Example

The TMR SEGA header whose last four bytes read `26 70 20 4C`: product code 27026, the first version, a Master System
game for outside Japan.

```text
{
  0: "mastersystem",
  8: "27026",
  9: 0,
  10: "sms-export",
}
```
