---
title: colecovision
description: A ColecoVision cartridge's name, maker and year, from the header the BIOS shows, and its board.
slug: specifications/media/colecovision
---

**Systems:** `colecovision` · **Read from:** the header at $8000, the board · **Status:** normative schema, optional to
carry

A ColecoVision cartridge starts with a header at $8000, which the BIOS reads. Its first two bytes, $AA
$55, tell the BIOS
to show the title screen. At $8024 a string gives the game's name, its maker and a year, which the
BIOS shows over its logo. The
[ColecoVision Coding Guide](https://cdn.hackaday.io/files/1959548383695936/COLECOVISION%20CODING%20GUIDE.pdf) describes
it.

## Schema

```cddl file=./colecovision.cddl

```

## Keys

| Key | Name    | Type | Notes                                                  |
| --- | ------- | ---- | ------------------------------------------------------ |
| 8   | `title` | text | The name, before the first `/` of the string at $8024. |
| 9   | `maker` | text | The maker, between the first `/` and the second.       |
| 10  | `year`  | text | The year, after the second `/`: four digits.           |
| 11  | `board` | text | The board. See [Board](#board).                        |

The Coding Guide gives the string as name, maker and year, as in `DONKEY KONG/NINTENDO/1982`. Some cartridges order it
otherwise. A producer that cannot tell the name, the maker and the year apart leaves the three keys out. A cartridge
whose header starts $55 $AA is a test cartridge. The BIOS skips its title screen, and its string can be missing. A
producer leaves the three keys out for it.

## Board

No header records the board. A producer writes it from a database such as MAME's.

| Value        | Board                                               |
| ------------ | --------------------------------------------------- |
| `standard`   | 8 KiB to 32 KiB of ROM, with no bank switching.     |
| `megacart`   | The MegaCart, which switches banks of a larger ROM. |
| `activision` | Activision's board, which switches banks.           |
| `sgc`        | Opcode's Super Game Cartridge.                      |

## The save

A standard board or a MegaCart keeps no save, and `save` is `[]`. Some Activision boards have an EEPROM:
`{ 0: "eeprom", 1: 256, 2: "24C02" }` or `{ 0: "eeprom", 1: 32768, 2: "24C256" }`. A Super Game Cartridge keeps what a
game stores in its flash, of 1, 2 or 4 Mbit. Its entry is `flash` at that size.

## Not carried

- **The addresses and vectors** at $8002 to $8023.
- **The expansion modules and controllers a game needs**, which no header records.

## Example

A standard board whose header reads `DONKEY KONG/NINTENDO/1982`.

```text
{
  0: "colecovision",
  1: [],
  8: "DONKEY KONG",
  9: "NINTENDO",
  10: "1982",
  11: "standard",
}
```
