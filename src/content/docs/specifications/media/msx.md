---
title: msx
description: An MSX cartridge's mapper, by openMSX's name for it, and the SRAM it saves to.
slug: specifications/media/msx
---

**Systems:** `msx`, `msx2`, `msx2-plus`, `msx-turbo-r` · **Read from:** the AB header, openMSX's database · **Status:**
normative schema, optional to carry

An MSX cartridge starts a 16 KiB page, at $4000 or $8000, with an `AB` header the BIOS looks for. It holds addresses and
no title, maker or code. The mapper is in no header, and the ROM alone does not reliably show it.
[openMSX](https://github.com/openMSX/openMSX/blob/master/src/memory/RomInfo.cc) and blueMSX look it up by hash. One kind
covers every MSX generation, since their cartridges are the same.

## Schema

```cddl file=./msx.cddl

```

## Keys

| Key | Name     | Type | Notes                                                                                  |
| --- | -------- | ---- | -------------------------------------------------------------------------------------- |
| 8   | `mapper` | text | The mapper, by openMSX's name for the ROM type: `ASCII8`, `KonamiSCC`, `ASCII16SRAM2`. |
| 9   | `basic`  | bool | Whether the header points at a BASIC program in the ROM.                               |

`mapper` is openMSX's own name, not one of its aliases: `KonamiSCC` rather than `SCC` or `KONAMI5`. openMSX names about
a hundred types, and its list is the one to read.

`basic` is true where the header's TEXT pointer, at offset 8, is not 0. A producer that read the header writes it either
way.

## The save

A few mappers carry SRAM a battery keeps, and the name says how much. Each is one `sram` entry:

| `mapper`       | Size  |
| -------------- | ----- |
| `ASCII8SRAM2`  | 2048  |
| `ASCII8SRAM8`  | 8192  |
| `ASCII8SRAM32` | 32768 |
| `ASCII16SRAM2` | 2048  |
| `ASCII16SRAM8` | 8192  |
| `GameMaster2`  | 8192  |
| `KoeiSRAM8`    | 8192  |
| `KoeiSRAM32`   | 32768 |

`Wizardry` has SRAM too, of a size its name does not give. A producer leaves `save` out for it. Every other mapper keeps
no save, and `save` is `[]`.

`save` follows from the mapper, and no header holds the mapper. A producer that knows no mapper leaves `save` out, as
well as `mapper`.

Panasonic's FM-PAC and PAC, and Konami's Game Master 2, have 8 KiB a battery keeps for other games' saves. That memory
belongs to them, not to the game that saves there.

## Not carried

- **The header's addresses**: INIT, STATEMENT and DEVICE.
- **The sound chip**, which a mapper such as `KonamiSCC` implies.
- **The generation the game needs**, which the `game` map's `system` already gives.

## Example

Hydlide 2, whose ASCII16 mapper carries 2 KiB of SRAM.

```text
{
  0: "msx",
  1: [{ 0: "sram", 1: 2048 }],
  8: "ASCII16SRAM2",
  9: false,
}
```
