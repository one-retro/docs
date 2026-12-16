---
title: commodore-plus-4
description: A Commodore 16 or Plus/4 cartridge's hardware type, by VICE's number for it.
slug: specifications/media/commodore-plus-4
---

**Systems:** `commodore-plus-4` · **Read from:** a CRT header, the board · **Status:** normative schema, optional to
carry

A Commodore 16 or Plus/4 cartridge carries a module number at $8006 and `CBM` at $8007, and no title. A dump in VICE's
[CRT](https://vice-emu.sourceforge.io/vice_17.html) format records the hardware. Peter Schepers'
[CRT.TXT](https://ist.uwaterloo.ca/~schepers/formats/CRT.TXT) is where the format began. A CRT file's fields of more
than one byte are big-endian.

## Schema

```cddl file=./commodore-plus-4.cddl

```

## Keys

| Key | Name       | Type | Notes                                                                            |
| --- | ---------- | ---- | -------------------------------------------------------------------------------- |
| 8   | `crt_type` | uint | The hardware at $16, by VICE's number for it in the Commodore 16 or Plus/4 list. |
| 9   | `subtype`  | uint | The hardware's revision at $1A, where it has one.                                |

`crt_type` numbers run from 0 to 4: 0 generic, 1 c264 magic cart, 2 Plus4 multi cart, 3 1MB Cartridge, 4 Speedy.

`subtype` tells apart revisions of one type. A header older than version 1.1 has no such byte. A producer leaves
`subtype` out for a type with one revision.

## The save

None of these types keeps a save, and `save` is `[]`.

## Not carried

- **The name** at $20, which whoever made the file typed.
- **The header's version and length**, and the CHIP packets, whose chip type CRT.TXT calls informal.
- **The module number and `CBM`** on the cartridge itself.

## Example

A generic cartridge.

```text
{
  0: "commodore-plus-4",
  1: [],
  8: 0,
}
```
