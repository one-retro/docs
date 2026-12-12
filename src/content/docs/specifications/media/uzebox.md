---
title: uzebox
description: A Uzebox game's name, author, year, microcontroller and peripherals, from its .uze header.
slug: specifications/media/uzebox
---

**Systems:** `uzebox` · **Read from:** the `.uze` header · **Status:** normative schema, optional to carry

A Uzebox game is distributed as a `.uze` file, which the SD bootloader and emulators load. It begins with a 512-byte
header, little-endian, defined by [`packrom`](https://github.com/Uzebox/uzebox/blob/master/tools/packrom/packrom.cpp).
The header names the game and says what hardware it needs.

## Schema

```cddl file=./uzebox.cddl

```

## Keys

| Key | Name          | Type  | Notes                                                                                   |
| --- | ------------- | ----- | --------------------------------------------------------------------------------------- |
| 8   | `name`        | text  | The name at 0x0E.                                                                       |
| 9   | `author`      | text  | The author at 0x2E.                                                                     |
| 10  | `year`        | text  | The year at 0x0C, as a [date](/specifications/media/#values) of a year.                 |
| 11  | `description` | text  | The description at 0x153.                                                               |
| 12  | `mcu`         | text  | `atmega644` or `atmega1284`, from 0x07: the microcontroller it is built for.            |
| 13  | `peripherals` | array | The peripherals the game supports, from 0x152. See [Peripherals](#peripherals).         |
| 14  | `enabled`     | array | The peripherals it turns on by default, from 0x193.                                     |
| 15  | `rotation`    | uint  | 90, 180 or 270: how far a JAMMA cabinet's screen is turned, from 0x194.                 |
| 16  | `flip`        | array | `horizontal`, `vertical` or both: how a JAMMA cabinet's screen is mirrored, from 0x194. |
| 17  | `spi_ram`     | uint  | The SPI RAM the game wants, in bytes, from 0x199.                                       |

A year of 0 is left out, and so is an empty set. `rotation` is left out for a screen that is not turned. `spi_ram` is
the header's count of 64 KiB banks times 65536.

## Peripherals

| Value        | Mask | Peripheral                                   |
| ------------ | ---- | -------------------------------------------- |
| `mouse`      | 1    | A mouse.                                     |
| `keyboard`   | 2    | A keyboard.                                  |
| `light-gun`  | 4    | A light gun.                                 |
| `multitap`   | 8    | A multitap.                                  |
| `spi-ram`    | 16   | SPI RAM.                                     |
| `esp8266`    | 32   | An ESP8266 Wi-Fi module.                     |
| `esp8266-ap` | 64   | An ESP8266 Wi-Fi module, as an access point. |

## The save

A Uzebox keeps every game's save in the console's 2 KiB EEPROM, in 32-byte blocks each led by the 16-bit id of the game
that owns it. The EEPROM is the console's, and the block id is in no header, so `save` and `clock` are always absent.

## Not carried

- **The icon** at 0x4E, a 16 by 16 image.
- **The CRC-32** at 0x14E, which verifies a dump. The hashes in `game` already identify one.
- **The program's size** at 0x08 and **the length of appended data** at 0x195, which describe the file.
- **The SD timing, UART and video hints** at 0x19A to 0x19C.

## Example

An illustrative header: a game built for the ATmega644 that supports a mouse and turns it on.

```text
{
  0: "uzebox",
  8: "Example Game",
  9: "A. Developer",
  10: "2012",
  12: "atmega644",
  13: ["mouse"],
  14: ["mouse"],
}
```
