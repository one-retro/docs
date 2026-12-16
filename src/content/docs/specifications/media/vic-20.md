---
title: vic-20
description: A Commodore VIC-20 cartridge's hardware type, by VICE's number for it, and the RAM it needs.
slug: specifications/media/vic-20
---

**Systems:** `vic-20` · **Read from:** a CRT header, the board · **Status:** normative schema, optional to carry

A VIC-20 cartridge carries an autostart signature, `A0CBM` at $A004, and no title. A dump in VICE's
[CRT](https://vice-emu.sourceforge.io/vice_17.html) format records the hardware. Peter Schepers'
[CRT.TXT](https://ist.uwaterloo.ca/~schepers/formats/CRT.TXT) is where the format began. A CRT file's fields of more
than one byte are big-endian.

## Schema

```cddl file=./vic-20.cddl

```

## Keys

| Key | Name            | Type | Notes                                                            |
| --- | --------------- | ---- | ---------------------------------------------------------------- |
| 8   | `crt_type`      | uint | The hardware at $16, by VICE's number for it in the VIC-20 list. |
| 9   | `subtype`       | uint | The hardware's revision at $1A, where it has one.                |
| 10  | `ram_expansion` | uint | The RAM the game needs added to the computer, in bytes.          |

`crt_type` numbers run from 0 to 10:

| `crt_type` | Cartridge         |
| ---------- | ----------------- |
| 0          | Generic           |
| 1          | Mega-Cart         |
| 2          | Behr Bonz         |
| 3          | Vic Flash Plugin  |
| 4          | UltiMem           |
| 5          | Final Expansion   |
| 6          | Rabbit tape turbo |
| 7          | Super Expander    |
| 8          | Mikro Assembler   |
| 9          | Write Now         |
| 10         | Minimon           |

VICE's table stops at 9, and its list of sections names 10.

A raw dump often starts with a 2-byte load address, such as $A000. That names the block the ROM goes in, and is not
carried.

`subtype` tells apart revisions of one type. A header older than version 1.1 has no such byte. A producer leaves
`subtype` out for a type with one revision.

## RAM expansion

`ram_expansion` is 3072, 8192, 16384 or 24576 for an expansion of 3 KiB, 8 KiB, 16 KiB or 24 KiB, and 35840 for one that
fills every block. No header records it. A producer writes it from a database.

## The save

Most cartridges keep no save, and `save` is `[]`. A Mega-Cart (1) has 8 KiB of RAM a battery keeps:
`{ 0: "sram", 1: 8192 }`.

VICE writes the memory of four other types back to their file: the Vic Flash Plugin (3), UltiMem (4), Final Expansion
(5) and Minimon (10). These types keep a save, but this page does not size their memory. A producer leaves `save` out
for them, and for a type past 10.

## Not carried

- **The name** at $20, which whoever made the file typed.
- **The header's version and length**, and the CHIP packets, whose chip type CRT.TXT calls informal.
- **The autostart signature** on the cartridge itself.

## Example

A generic cartridge for a computer with 8 KiB of expansion RAM.

```text
{
  0: "vic-20",
  1: [],
  8: 0,
  10: 8192,
}
```
