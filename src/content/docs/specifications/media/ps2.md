---
title: ps2
description:
  A PlayStation 2 disc's boot file, version, video mode and kind of disc, as SYSTEM.CNF and the disc give them.
slug: specifications/media/ps2
---

**Systems:** `ps2` · **Read from:** SYSTEM.CNF, the disc, a database · **Status:** normative schema, optional to carry

A PlayStation 2 disc names its boot file, its version and its video mode in SYSTEM.CNF at the root of the disc, as
[psdevwiki](https://www.psdevwiki.com/ps2/System.cnf) and
[PCSX2](https://github.com/PCSX2/pcsx2/blob/master/pcsx2/CDVD/CDVD.cpp) read it. The disc itself says whether it is a CD
or a DVD.

## Schema

```cddl file=./ps2.cddl

```

## Keys

| Key | Name          | Type | Notes                                                                                          |
| --- | ------------- | ---- | ---------------------------------------------------------------------------------------------- |
| 8   | `boot`        | text | The name of the file `BOOT2` starts, as [`psx`](/specifications/media/psx/#boot) reads `BOOT`. |
| 9   | `version`     | text | `VER`, as written: `1.00`.                                                                     |
| 10  | `video`       | text | `ntsc` or `pal`, from `VMODE`.                                                                 |
| 11  | `disc`        | text | `cd`, `dvd-5` or `dvd-9`: what the disc is.                                                    |
| 12  | `disc_number` | uint | Which disc of its set this is, counting from 1.                                                |
| 13  | `disc_count`  | uint | How many discs the set has.                                                                    |

`boot` is the file name from a line such as `BOOT2 = cdrom0:\SLUS_200.62;1`, without the device, the folders or the
`;1`: `SLUS_200.62`. The `game` map's [`serial`](/specifications/bundle/#game-hints-map) holds the code it spells,
`SLUS-20062`, by the same rule as on a PlayStation disc. A disc whose SYSTEM.CNF has `BOOT` rather than `BOOT2` is a
PlayStation disc, and is [`psx`](/specifications/media/psx/).

`version` is the disc's software version. It is kept as written, since it is compared for equality and nothing defines
its grammar.

`video` is the video standard the game runs in. It is not the region: NTSC covers North America and Japan alike. The
console checks its region against the logo in the disc's first sectors, which holds no field to read, so this kind has
no region.

`disc` is a fact of the disc rather than of SYSTEM.CNF. A dual-layer DVD is `dvd-9`. A tool rebuilding an image needs
it, and its layer break, which this kind does not carry.

An image's user data shows `disc` only in part. The primary volume descriptor at sector 16 gives the volume's size in
sectors. A second descriptor where that volume ends starts a second layer, as PCSX2 finds a layer break. The disc is
then `dvd-9`. A volume over 2,298,496 sectors, more than one layer holds, is `dvd-9` too. A volume over 450,000 sectors,
more than a CD's addresses reach, is on a DVD. Where the user data runs to its end with no second descriptor after it,
that DVD is `dvd-5`. A CD and a DVD of 450,000 sectors or fewer hold user data alike, so the user data never shows a
`cd`. Where the user data does not show `disc`, a producer writes it only from a database or the drive, and otherwise
leaves it out.

No header numbers the discs of a set. `disc_number` and `disc_count` come from a database such as Redump's, and a
producer writes both or neither.

## The save

A PlayStation 2 disc keeps no save, and has no clock. Saves go to a [memory card](/specifications/memory-cards/). `save`
is an empty array, and `clock` is always absent.

## Not carried

- **Other SYSTEM.CNF lines**, which some discs carry and which no source checked here describes.
- **The region a product code's prefix suggests**, such as `SLUS` for North America. It is a convention, not a field.

## Example

A North American DVD whose SYSTEM.CNF reads `BOOT2 = cdrom0:\SLUS_200.62;1`, `VER = 1.00` and `VMODE = NTSC`.

```text
{
  0: "ps2",
  1: [],
  8: "SLUS_200.62",
  9: "1.00",
  10: "ntsc",
  11: "dvd-5",
}
```
