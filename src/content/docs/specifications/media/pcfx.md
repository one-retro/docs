---
title: pcfx
description: A PC-FX disc's boot header, its title, maker and date.
slug: specifications/media/pcfx
---

**Systems:** `pcfx` · **Read from:** the boot header in the first two sectors of the data track · **Status:** normative
schema, optional to carry

A PC-FX disc opens its data track with a boot header: `PC-FX:Hu_CD-ROM` and a copyright text in the first sector, and
the title, the load parameters and the maker in the second. [Aaru](https://github.com/aaru-dps/Aaru) and
[rcheevos](https://github.com/RetroAchievements/rcheevos) both read it. Offsets here count from the start of the first
sector.

## Schema

```cddl file=./pcfx.cddl

```

## Keys

| Key | Name    | Type | Notes                                            |
| --- | ------- | ---- | ------------------------------------------------ |
| 8   | `title` | text | The title at $800, 32 bytes of Shift JIS.        |
| 9   | `maker` | text | The maker's name at $834, 60 bytes of Shift JIS. |
| 10  | `date`  | text | The date at $878, written `YYYYMMDD`.            |

Some PC-FX discs carry a PC Engine CD's header instead, and rcheevos reads them as one. Such a disc has none of these
keys.

## The save

A PC-FX game saves to the console's 32 KiB of internal backup RAM or to an FX-BMP card. Nothing on the disc says which,
and the disc keeps no save: `save` is `[]` where a producer writes it. A disc has no clock.

## Not carried

- **The maker ID** at $830, four bytes whose form no source gives.
- **The volume number** at $870, which might be a disc's number in its set. No source settles it.
- **The version** at $874, two bytes whose order the sources disagree on.
- **The country code** at $876, whose values are not documented.
- **The copyright text and the load parameters**: the load sector, count and address, and the entry point.

## Example

An illustrative boot header's three fields.

```text
{
  0: "pcfx",
  1: [],
  8: "Example Title",
  9: "NEC Home Electronics",
  10: "1995-12-23",
}
```
