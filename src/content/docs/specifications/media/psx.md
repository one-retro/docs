---
title: psx
description: A PlayStation disc's boot file, the region its licence names, and its place in a set.
slug: specifications/media/psx
---

**Systems:** `psx` · **Read from:** SYSTEM.CNF, the licence in sector 4, a database · **Status:** normative schema,
optional to carry

A PlayStation disc has no header that names the game. Two things identify it. One is the boot file SYSTEM.CNF names,
whose name spells the product code. The other is the licence text in sector 4, which names the Sony company the disc was
made for. [psx-spx](https://psx-spx.consoledev.net/cdromformat/) describes both.

## Schema

```cddl file=./psx.cddl

```

## Keys

| Key | Name          | Type  | Notes                                                                    |
| --- | ------------- | ----- | ------------------------------------------------------------------------ |
| 8   | `boot`        | text  | The name of the file SYSTEM.CNF's `BOOT` line starts. See [Boot](#boot). |
| 9   | `regions`     | array | The region the licence in sector 4 names. See [Region](#region).         |
| 10  | `disc_number` | uint  | Which disc of its set this is, counting from 1.                          |
| 11  | `disc_count`  | uint  | How many discs the set has.                                              |

## Boot

[SYSTEM.CNF](https://psx-spx.consoledev.net/cdromfileformats/#cdrom-file-playstation-exe-and-systemcnf) names the file
the console starts, as in `BOOT = cdrom:\SLUS_005.94;1`. `boot` is that file's name as the line writes it, without the
device, the folders above it, the `;1` version or any argument: `SLUS_005.94`. A disc with no SYSTEM.CNF starts
`PSX.EXE`, and its `boot` is that.

On a licensed disc the name spells the product code. The `game` map's [`serial`](/specifications/bundle/#game-hints-map)
holds the code in the form catalogs use. PCSX2 and DuckStation derive it the same way: drop the dot and turn the
underscore into a hyphen, so `SLUS_005.94` is `SLUS-00594`. `boot` keeps the name as the disc has it. A name that spells
no code, such as `PSX.EXE`, leaves `serial` to a database.

## Region

The second line of the licence text in sector 4 names one of three Sony companies. The console reads its region lock
from a string pressed into the disc's groove, which an image does not keep. So the licence is the region an image can
show.

| Value     | The licence names                   |
| --------- | ----------------------------------- |
| `japan`   | Sony Computer Entertainment Inc.    |
| `america` | Sony Computer Entertainment America |
| `europe`  | Sony Computer Entertainment Europe  |

`regions` is a set, and always holds one. It names the company the licence names, not the market the disc was sold in.
Which line the Asian NTSC releases carry is not documented. A producer writes the company the line names, so an Asian
disc whose line names Sony Computer Entertainment Inc. reads `japan`. Where the line names none of the three, a producer
leaves `regions` out. A region read off the product code's prefix is a guess. A producer does not write it in `regions`.

## Discs

No header numbers the discs of a set. `disc_number` and `disc_count` come from a database such as Redump's, and a
producer writes both or neither. A game on several discs keeps its saves under the first disc's code. So a save made
while playing disc 2 can name a different code from the disc it was made with. Final Fantasy VII's discs are
`SCUS-94163` to `SCUS-94165`, and [every save](/specifications/memory-cards/) of it is `SCUS-94163`'s.

## The save

A PlayStation disc keeps no save, and has no clock. Saves go to a [memory card](/specifications/memory-cards/). `save`
is an empty array, and `clock` is always absent.

## Not carried

- **TCB, EVENT and STACK** in SYSTEM.CNF, and the boot file's load addresses. They size the kernel and say nothing about
  the release.
- **The region marker in the boot file's header**, which repeats the licence and which the BIOS does not check.
- **The volume identifier and the ISO dates**, which are free text and often match nothing.
- **LibCrypt and the other copy protection a dump records**, which belong to the disc's image rather than to what it
  holds.

## Example

The second disc of the North American Final Fantasy VII.

```text
{
  0: "psx",
  1: [],
  8: "SCUS_941.64",
  9: ["america"],
  10: 2,
  11: 3,
}
```
