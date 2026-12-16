---
title: n64dd
description: A 64DD disk's ID, its region, and how much of it the disk type leaves writable.
slug: specifications/media/n64dd
---

**Systems:** `n64dd` · **Read from:** the disk's system data and disk ID · **Status:** normative schema, optional to
carry

A 64DD disk keeps two records in its system area, big-endian. The system data, at LBAs 0, 1, 8 and 9 on a retail disk,
gives the disk's region and type. The drive needs both to read the disk at all. The disk ID, at LBAs 14 and 15, names
the game. The layouts are the ones the [shipped libleo](https://github.com/zeldaret/oot/blob/main/include/ultra64/leo.h)
uses, and [LuigiBlood's notes](https://github.com/LuigiBlood/leo64dd_python/blob/master/DOC.md) describe them.

## Schema

```cddl file=./n64dd.cddl

```

## Keys

| Key | Name          | Type | Notes                                                                         |
| --- | ------------- | ---- | ----------------------------------------------------------------------------- |
| 8   | `game_code`   | text | The four characters at $00 of the disk ID: `DMPJ`.                            |
| 9   | `company`     | text | The maker code at $18 of the disk ID: `01` for Nintendo.                      |
| 10  | `version`     | uint | The game version at $04 of the disk ID.                                       |
| 11  | `disk_number` | uint | The disk number at $05 of the disk ID.                                        |
| 12  | `region`      | text | `japan`, `usa` or `development`, from the system data. See [Region](#region). |
| 13  | `disk_type`   | uint | The disk type, from 0 to 6, in the low four bits of $05 of the system data.   |
| 14  | `ram_area`    | uint | How many bytes the disk type leaves writable. See [The save](#the-save).      |
| 15  | `mfs`         | bool | Whether the writable area holds an MFS file system, from $06 of the disk ID.  |

libleo checks `game_code` and `company` before it lets a game write to a disk. Disk IDs differ between versions of the
libultra manuals. This page follows the layout of the libleo that shipped, with the maker code in the last eight bytes.

`disk_number` is for a game spread over several disks, which no retail game was.

`mfs` is written `true` or `false`. A producer leaves it out where $06 holds neither $00 nor $01.

## Region

The first four bytes of the system data are a code the drive checks: $E848D316 for `japan`, $2263EE56 for `usa`, and
zero for `development`.

## The save

A 64DD disk keeps its save on itself, in the zones its disk type leaves writable. That area is not a chip, so `save` is
absent. `ram_area` gives its size, which
[Nintendo's disk specification](https://ultra64.ca/files/documentation/online-manuals/man-v5-1/kantan/step4/2/2_1.htm)
fixes for each type:

| `disk_type` | Writable zones | `ram_area` |
| ----------- | -------------- | ---------- |
| 0           | 3 to 8         | 38444480   |
| 1           | 4 to 8         | 29501120   |
| 2           | 5 to 8         | 21303040   |
| 3           | 6 to 8         | 13850240   |
| 4           | 7 and 8        | 7142720    |
| 5           | 8              | 1942080    |
| 6           | none           | 0          |

A save part holds the disk as [Saves](/specifications/saves/#a-64dd-disk) lays it out.

The clock a 64DD game reads is the drive's, not the disk's, so `clock` is absent. It goes on a device as
[`x.1sav.rtc.n64dd`](/specifications/extensions/x.1sav.rtc.n64dd/).

## Not carried

- **The disk's serial number**: the factory line and production time at $08 to $17 of the disk ID. They name one disk.
- **The defect tables, load address and load length** in the system data.
- **Which cartridge an expandable game pairs with.** No header names it.

## Example

Mario Artist: Paint Studio, as its disk ID and system data name it.

```text
{
  0: "n64dd",
  8: "DMPJ",
  9: "01",
  12: "japan",
}
```
