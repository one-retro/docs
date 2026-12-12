---
title: fds
description: A Famicom Disk System disk's code, licensee, version and sides, from the disk info block.
slug: specifications/media/fds
---

**Systems:** `fds` · **Read from:** the disk info block that starts each side · **Status:** normative schema, optional
to carry

Every side of a Famicom Disk System disk starts with a disk info block: 56 bytes naming the game, its licensee and its
version. This kind holds what that block says about the release. [nesdev](https://www.nesdev.org/wiki/FDS_disk_format)
is the reference for every field. A cartridge for the same console is [`nes`](/specifications/media/nes/).

## Schema

```cddl file=./fds.cddl

```

## Keys

| Key | Name           | Type | Notes                                                                      |
| --- | -------------- | ---- | -------------------------------------------------------------------------- |
| 8   | `game_code`    | text | The three characters at $10, such as `ZEL`. A code, not a title.           |
| 9   | `licensee`     | uint | The licensee at $0F, by nesdev's number for it.                            |
| 10  | `version`      | uint | The game version at $14, from 0.                                           |
| 11  | `game_type`    | text | What kind of release the disk is. See [Game type](#game-type).             |
| 12  | `manufactured` | text | The manufacturing date at $1F, as a [date](/specifications/media/#values). |
| 13  | `sides`        | uint | How many disk sides the release has, counted across all its disks.         |
| 14  | `disk_type`    | text | `yellow` for $00 at $36, `blue` for $FF, `prototype` for $FE.              |

`licensee` is a number from nesdev's [licensee codes](https://www.nesdev.org/wiki/Licensee_codes).

The keys hold what every side of a release shares. A side's own number at $15 and its disk's at $16 describe one side
and are not carried. `sides` is the count a fwNES file gives in byte 4, or one for each side a producer read.

`manufactured` is three BCD bytes: a year, a month and a day. The year counts from an era the block does not name. Most
disks count it in Showa years, $61 to $63 for 1986 to 1988, and later ones in Heisei years, $01 to $03 for 1989 to 1991.
A few write the last two digits of the Gregorian year, $85 or $86. A producer writes `manufactured` only where it can
tell which, and leaves it out otherwise.

## Game type

| Value           | $13 | Meaning                                                             |
| --------------- | --- | ------------------------------------------------------------------- |
| `normal`        | $20 | A release sold as usual.                                            |
| `event`         | $45 | A disk made for an event.                                           |
| `reduced-price` | $52 | A release sold for less, with advertising making up the difference. |

$4A also occurs, with a meaning nobody has confirmed, and a producer leaves `game_type` out for it.

## The save

A Famicom Disk System game saves by writing files back to its own disk. The disk is the save, and none of the types
`save` names is a disk, so `save` is absent. The RAM adapter's memory is the console's, and none of it is kept. A disk
has no clock.

A disk image that has been played holds what the game wrote. Its hash differs from the one a catalog has for the disk as
it shipped.

## Not carried

- **What one copy says.** The rewrite date at $2C, the Disk Writer's serial number at $31 and the rewrite count at $34
  describe a disk that a Disk Writer kiosk rewrote, not the release.
- **The verification string**, `*NINTENDO-HVC*`, the same on every disk.
- **The country code** at $22, which reads $49 for Japan on every disk.
- **The disk version** at $37. How it differs from the game version is unknown.
- **The boot file code** at $19, and the bytes whose meaning is unknown.
- **A fwNES header or a QD image's layout**, which describe the file.

## Example

The Legend of Zelda, as Nintendo first released it on the Famicom Disk System: one yellow disk, with two sides.

```text
{
  0: "fds",
  8: "ZEL",
  9: 1,
  10: 0,
  11: "normal",
  13: 2,
  14: "yellow",
}
```
