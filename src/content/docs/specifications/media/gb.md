---
title: gb
description: A Game Boy or Game Boy Color cartridge's header, mapper, memory and clock.
slug: specifications/media/gb
---

**Systems:** `gb`, `gbc` · **Read from:** the cartridge header at $0100, the board · **Status:** normative schema,
optional to carry

A Game Boy cartridge carries its header at $0100 to $014F of the first ROM bank. A Game Boy Color cartridge carries the
same one with a flag set. One kind covers both. [Pan Docs](https://gbdev.io/pandocs/The_Cartridge_Header.html) is the
reference for every field.

## Schema

```cddl file=./gb.cddl

```

## Keys

| Key | Name          | Type         | Notes                                                                             |
| --- | ------------- | ------------ | --------------------------------------------------------------------------------- |
| 8   | `title`       | text         | The title at $0134, as long as the header allows. See [Title](#title).            |
| 9   | `game_code`   | text         | The four characters at $013F, where the header has them.                          |
| 10  | `licensee`    | uint or text | Who licensed the game. See [Licensee](#licensee).                                 |
| 11  | `version`     | uint         | The mask ROM version at $014C. Usually 0.                                         |
| 12  | `destination` | text         | `japan` or `overseas`, from $014A.                                                |
| 13  | `cgb`         | text         | What the game does on a Game Boy Color. See [Color](#color).                      |
| 14  | `sgb`         | bool         | Whether the game uses the Super Game Boy, from $0146.                             |
| 15  | `mapper`      | text         | The memory bank controller, or the chip in its place. See [Mapper](#mapper).      |
| 16  | `rom`         | uint         | ROM, in bytes.                                                                    |
| 17  | `ram`         | uint         | RAM no battery keeps, in bytes. Absent when there is none.                        |
| 18  | `features`    | array        | What the cartridge has beyond its memory. See [Features](#features).              |
| 19  | `board`       | text         | The board's name, as [gbhwdb](https://gbhwdb.gekkio.fi/) gives it: `DMG-BEAN-02`. |

## Title

The title is 16 bytes on early cartridges. It is 15 where $0143 holds the Color flag, and 11 where $013F to
$0142 hold a
game code. A producer reads the length from those two and strips the $00 padding. The same text often goes
in the `game` map's [`title`](/specifications/bundle/#game-hints-map) too, which holds the best-known title instead
where a producer knows it.

`game_code` is the four characters at
$013F, which later cartridges fill. On the North American Pokemon Crystal it is
`BYTE`, the code in its serial `CGB-BYTE-USA`. Pan Docs calls the field a manufacturer code of unknown purpose. A
producer writes it only where the header splits its title to make room for one. Pan Docs gives no test for that. A
producer takes a header as split where $0143
holds the Color flag and $013F to $0142 are four uppercase letters or digits.

## Licensee

$014B holds the old licensee code. Where it reads $33, the two characters at
$0144 hold the new licensee code instead.
`licensee` is whichever one the header uses: the old code as a number, or the new code as text. An old code of $00
names no licensee, and a producer leaves `licensee` out for it. The two lists overlap, and keeping them as different
types keeps them apart. Pan Docs lists both.

`sgb` needs the old licensee code to read $33 as well. Where $014B reads otherwise, a producer writes `false` whatever
$0146 holds. `sgb` is written `true` or `false`.

## Color

| Value      | $0143   | Meaning                                                 |
| ---------- | ------- | ------------------------------------------------------- |
| `none`     | neither | A Game Boy game. The byte is part of the title, or $00. |
| `enhanced` | $80     | Uses the Game Boy Color, and runs on a Game Boy too.    |
| `only`     | $C0     | Runs only on a Game Boy Color.                          |

The hardware treats $C0 as $80. The difference is a promise the game makes. The `game` map's `system` follows it: `gbc`
for `only`, and `gb` or `gbc` for `enhanced`, as the release was sold.

## Mapper

$0147 gives the mapper, and whether the cartridge has RAM, a battery, a clock or a rumble motor beside it. A few mappers
need more than that byte to tell apart, and a few are in no header at all.

| Value         | $0147         | Mapper                                                                                                |
| ------------- | ------------- | ----------------------------------------------------------------------------------------------------- |
| `none`        | $00, $08, $09 | No mapper: 32 KiB of ROM, and RAM if the byte says so.                                                |
| `mbc1`        | $01 to $03    | MBC1.                                                                                                 |
| `mbc1m`       | $01 to $03    | MBC1 wired for a 1 MiB multicart. A second header at bank $10 gives it away.                          |
| `mbc2`        | $05, $06      | MBC2, which holds 512 4-bit cells of RAM itself.                                                      |
| `mmm01`       | $0B to $0D    | MMM01. Its menu's header is in the last 32 KiB, and the one at $0100 is a game's.                     |
| `mbc3`        | $0F to $13    | MBC3.                                                                                                 |
| `mbc30`       | $0F to $13    | MBC30, the MBC3 with 64 KiB of RAM that $0149 reads $05 for.                                          |
| `mbc5`        | $19 to $1E    | MBC5.                                                                                                 |
| `mbc6`        | $20           | MBC6, with flash beside its RAM.                                                                      |
| `mbc7`        | $22           | MBC7, with an EEPROM and an accelerometer.                                                            |
| `camera`      | $FC           | The Game Boy Camera's MAC-GBD.                                                                        |
| `tama5`       | $FD           | Bandai's TAMA5.                                                                                       |
| `huc3`        | $FE           | Hudson's HuC-3.                                                                                       |
| `huc1`        | $FF           | Hudson's HuC-1.                                                                                       |
| `tpp1`        | $BC           | The homebrew [TPP1](https://github.com/TwitchPlaysPokemon/tpp1), where $0149 reads $C1 and $014A $65. |
| `m161`        | none          | The Mani 4-in-1's 74HC161, which switches banks once.                                                 |
| `wisdom-tree` | none          | Wisdom Tree's mapper, whose headers name no mapper at all.                                            |

A licensed cartridge's $0147 can be trusted. An unlicensed one often lies. A producer that cannot tell the board leaves
`mapper` out rather than write what the byte says.

## The save

$0149 gives the RAM's size: $02 for 8 KiB, $03 for 32 KiB, $04 for 128 KiB, $05 for 64 KiB. Where $0147 names a battery,
that RAM is an `sram` entry in `save`. Where it names none, the RAM is `ram`, and keeps no save. Pan Docs' names for
$FC
and $FE give no battery, but the Game Boy Camera and the HuC-3 boards have one. A producer reads both as naming a
battery.

Some mappers keep a save that $0149 does not count:

- An MBC2 is `{ 0: "sram", 1: 512, 3: 4 }`, while $0149 reads $00. Without a battery ($05), its `ram` is 512, counted
  the same way.
- An MBC7 is `{ 0: "eeprom", 1: 256, 2: "93LC56", 3: 16 }`: a 93LC56 organised as 128 16-bit words.
- An MBC6 is two entries: its `sram`, then its 1 MiB of `flash`, a Macronix MX29F008.
- A TPP1 gives its RAM's size and whether a battery keeps it at $0152 and $0153.

What a TAMA5 keeps a save in is not documented, and a producer leaves `save` out for one. $0149 reads $01 in some
homebrew headers, a size no licensed cartridge uses, and a producer leaves `save` out for that as well.

`clock` is `mbc3` for an MBC3 or an MBC30 whose $0147 names a timer, which
[`x.1sav.rtc.mbc3`](/specifications/extensions/x.1sav.rtc.mbc3/) reads. It is `huc3` for a HuC-3, `tc8521` for a TAMA5,
and `tpp1` for a TPP1 whose feature bits name one.

## Features

| Value           | The cartridge has                                                             |
| --------------- | ----------------------------------------------------------------------------- |
| `accelerometer` | A two-axis accelerometer, as every MBC7 does.                                 |
| `camera`        | The Game Boy Camera's image sensor.                                           |
| `infrared`      | An infrared port, as a HuC-1 and a HuC-3 do.                                  |
| `rumble`        | A rumble motor: an MBC5 whose $0147 says so, or a TPP1 whose feature bits do. |
| `speaker`       | A speaker of its own, as a HuC-3 does.                                        |

A producer still lists a feature its mapper implies, so a consumer need not know the mapper to find it.

## Not carried

- **The logo and the entry point** at $0100 to $0133, the same on every licensed cartridge.
- **The checksums** at $014D and $014E. They verify a dump, and the hashes in `game` already identify one.
- **A GBX footer**, which a dump of an unlicensed cartridge can carry at its end. What it says about the board goes in
  `mapper`, `rom` and `save`, as an iNES header's facts go in [`nes`](/specifications/media/nes/).

## Example

The North American Pokemon Crystal: an MBC3 with a clock and 32 KiB of RAM a battery keeps. The Japanese release has an
MBC30 and 64 KiB.

```text
{
  0: "gb",
  1: [{ 0: "sram", 1: 32768 }],
  2: "mbc3",
  8: "PM_CRYSTAL",
  9: "BYTE",
  10: "01",
  11: 0,
  12: "overseas",
  13: "only",
  14: false,
  15: "mbc3",
  16: 2097152,
}
```
