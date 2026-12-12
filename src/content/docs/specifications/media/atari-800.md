---
title: atari-800
description: An Atari 8-bit computer cartridge's board, by atari800's number for it.
slug: specifications/media/atari-800
---

**Systems:** `atari-800` · **Read from:** a CAR header · **Status:** normative schema, optional to carry

An Atari 400, 800, XL or XE cartridge ends with a trailer of vectors and boot flags at $BFFA, and has no title. A dump
in atari800's [CAR](https://github.com/atari800/atari800/blob/master/DOC/cart.txt) format records the board in a 16-byte
header. A 5200 cartridge in a CAR file is [`atari-5200`](/specifications/media/atari-5200/).

## Schema

```cddl file=./atari-800.cddl

```

## Keys

| Key | Name       | Type | Notes                                                                          |
| --- | ---------- | ---- | ------------------------------------------------------------------------------ |
| 8   | `car_type` | uint | The board, by its number in atari800's CAR list: `1` for a standard 8 KiB one. |

`car_type` is the big-endian number in bytes 4 to 7. The list runs from 1 to 160 with gaps. It covers the standard
cartridges, OSS's and Williams's, the XEGS and MegaCart families, and flash and RAM cartridges such as Atarimax's and
The!Cart. atari800 adds to it, and its list is the one to read.

## The save

Most boards keep no save, and `save` is `[]`. A few have memory that a battery keeps or that holds what is written to
it:

- A Telelink II (78) or a Pronto (79) has 256 4-bit cells: `{ 0: "sram", 1: 256, 3: 4 }`.
- A Ram-Cart 64K (94) or a SiDiCar (103) has RAM a battery keeps.
- A Corina (84, 85) has an 8 KiB EEPROM.

A flash board keeps a save only where the game rewrites its own flash, which the type does not say.

## Not carried

- **The checksum** in bytes 8 to 11, which verifies the file.
- **The trailer's vectors and flags**, which say how the computer boots.

## Example

```text
{
  0: "atari-800",
  1: [],
  8: 1,
}
```
