---
title: sufami-turbo
description: A Sufami Turbo minicart's title, series, ROM and SRAM, from its header.
slug: specifications/media/sufami-turbo
---

**Systems:** `sufami-turbo` · **Read from:** the minicart's header at offset 0 · **Status:** normative schema, optional
to carry

A Sufami Turbo minicart plugs into Bandai's base cassette, which plugs into a Super Famicom. It carries a 64-byte header
at the start of its ROM, after the string `BANDAI SFC-ADX`. [fullsnes](https://problemkaputt.de/fullsnes.htm) is the
reference for every field. The base cassette is a [`snes`](/specifications/media/snes/) cartridge, and many dumps put
its ROM in front of a minicart's, which is not this medium.

## Schema

```cddl file=./sufami-turbo.cddl

```

## Keys

| Key | Name     | Type | Notes                                                                            |
| --- | -------- | ---- | -------------------------------------------------------------------------------- |
| 8   | `title`  | text | The 14 bytes at $10, ASCII and 8-bit Japanese, padded with spaces.               |
| 9   | `series` | uint | The series the game belongs to: the three bytes at $30, least significant first. |
| 10  | `index`  | uint | The game's place in its series, at $33, from 1.                                  |
| 11  | `fast`   | bool | Whether the ROM is fast, 3.58 MHz rather than 2.68, from $34.                    |
| 12  | `rom`    | uint | ROM, in bytes: $36 counts it in units of 128 KiB.                                |

`fast` is written `true` or `false`.

Games in one series read each other's saves. With two minicarts in the base cassette, the one in slot A reads the SRAM
of the one in slot B. The six SD Gundam Generations games do this, and so do the two SD Ultra Battle games. A save of
one can matter to another of the same `series`. Which slot a minicart sat in describes how it was played, not the
minicart, and is not carried.

## The save

$37 gives the SRAM's size in units of 2 KiB, and a battery keeps it. It is an `sram` entry in `save`. $00 means none,
and `save` is empty. A minicart has no clock.

## Not carried

- **The features byte** at $35. fullsnes lists $00, $01 and $03 without settling what they mean.
- **The `BANDAI SFC-ADX` string** and the vectors at $20, the same in kind on every minicart.
- **The base cassette's ROM**, where a dump puts it in front.

## Example

A minicart of 512 KiB with 8 KiB of SRAM, the first game in its series.

```text
{
  0: "sufami-turbo",
  1: [{ 0: "sram", 1: 8192 }],
  9: 1,
  10: 1,
  11: false,
  12: 524288,
}
```
