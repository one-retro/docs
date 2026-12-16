---
title: snes
description: A Super NES cartridge's header, map mode, memory, coprocessor and clock.
slug: specifications/media/snes
---

**Systems:** `snes` · **Read from:** the cartridge header at $FFC0, its extension at $FFB0, the board · **Status:**
normative schema, optional to carry

A Super NES or Super Famicom cartridge carries its header at $00FFC0 to $00FFDF of the CPU's address space. Later
cartridges also carry an extension of it at $00FFB0. Where that sits in a ROM depends on the map mode: $7FC0 for LoROM,
$FFC0 for HiROM,
$40FFC0 for ExHiROM. A producer finds it by scoring each candidate, as
[snes.nesdev](https://snes.nesdev.org/wiki/ROM_header) describes, and skips the 512 bytes a copier puts in front of some
dumps. [fullsnes](https://problemkaputt.de/fullsnes.htm) is the reference for every field. A Satellaview Memory Pack is
[`satellaview`](/specifications/media/satellaview/), and a Sufami Turbo minicart
[`sufami-turbo`](/specifications/media/sufami-turbo/).

## Schema

```cddl file=./snes.cddl

```

## Keys

| Key | Name          | Type         | Notes                                                                    |
| --- | ------------- | ------------ | ------------------------------------------------------------------------ |
| 8   | `title`       | text         | The 21 characters at $FFC0. See [Title](#title).                         |
| 9   | `game_code`   | text         | The code at $FFB2, where the header has an extension.                    |
| 10  | `maker`       | uint or text | Who made the game. See [Maker](#maker).                                  |
| 11  | `version`     | uint         | The ROM version at $FFDB, from 0.                                        |
| 12  | `country`     | text         | Where the game was sold, from $FFD9. See [Country](#country).            |
| 13  | `map_mode`    | text         | How the ROM is mapped. See [Map mode](#map-mode).                        |
| 14  | `fast`        | bool         | Whether the ROM is fast, 120 ns rather than 200 ns, from bit 4 of $FFD5. |
| 15  | `rom`         | uint         | ROM, in bytes. See [Sizes](#sizes).                                      |
| 16  | `ram`         | uint         | RAM no battery keeps, in bytes. Absent when there is none.               |
| 17  | `coprocessor` | text         | The chip beside the CPU. See [Coprocessor](#coprocessor).                |
| 18  | `board`       | text         | The board's name, as fullsnes spells it: `SHVC-1A3M-30`.                 |

`fast` is written `true` or `false`. `board` names the board, which no header holds. Its name encodes the ROM chips, the
map mode, the coprocessor, the RAM and its battery, as fullsnes's list of boards explains. A producer writes it from the
board in hand or a database.

## Title

The title is ASCII or JIS X 0201, padded with spaces. A producer decodes JIS X 0201's katakana into Unicode, and reads
$5C as a yen sign. Homebrew pads with $00 instead.

## Maker

$FFDA holds the old maker code. Where it reads $33, the header has an extension, and the two characters at
$FFB0 hold
the new maker code instead. `maker` is whichever one the header uses: the old code as a number, or the new as text, as
in [`gb`](/specifications/media/gb/#licensee). $00
means no maker, and a producer leaves the key out.

`game_code` is four characters in an extension, `A` or `B` first and the country's letter last. Its oldest form is two
letters padded with spaces, which are not part of it. A code starting with `Z` marks a cartridge with a slot for a
Satellaview Data Pack.

## Country

| Value           | $FFD9 | Where                             |
| --------------- | ----- | --------------------------------- |
| `japan`         | $00   | Japan.                            |
| `north-america` | $01   | The United States and Canada.     |
| `europe`        | $02   | Europe, Oceania and Asia.         |
| `scandinavia`   | $03   | Scandinavia.                      |
| `finland`       | $04   | Finland.                          |
| `denmark`       | $05   | Denmark.                          |
| `france`        | $06   | France.                           |
| `netherlands`   | $07   | The Netherlands.                  |
| `spain`         | $08   | Spain.                            |
| `germany`       | $09   | Germany, Austria and Switzerland. |
| `italy`         | $0A   | Italy.                            |
| `china`         | $0B   | China and Hong Kong.              |
| `indonesia`     | $0C   | Indonesia.                        |
| `south-korea`   | $0D   | South Korea.                      |
| `canada`        | $0F   | Canada.                           |
| `brazil`        | $10   | Brazil.                           |
| `australia`     | $11   | Australia.                        |

What $0E and $12 to $14 mean is not settled, and a producer leaves `country` out for them. The country implies a TV
system, but the sources disagree on which for several codes, so this kind does not carry one.

## Map mode

The low four bits of $FFD5 give the map mode.

| Value           | $FFD5 | Map mode                             |
| --------------- | ----- | ------------------------------------ |
| `lorom`         | $x0   | LoROM, which fullsnes calls Mode 20. |
| `hirom`         | $x1   | HiROM, Mode 21.                      |
| `lorom-sdd1`    | $x2   | LoROM with an S-DD1, Mode 22.        |
| `lorom-sa1`     | $x3   | LoROM with an SA-1, Mode 23.         |
| `exhirom`       | $x5   | ExHiROM, Mode 25.                    |
| `hirom-spc7110` | $xA   | HiROM with an SPC7110.               |

## Sizes

$FFD7 gives the ROM's size as a power of two, rounded up for cartridges of 10, 12, 20, 24, 40 or 48 Mbit. It leaves out
ROM a coprocessor holds itself. `rom` is the size of the ROM the cartridge maps, which a dump's own size gives once a
copier's header is removed.

$FFD8 gives the RAM's size, `1 << n` KiB. A GSU cartridge gives 0 there and puts its RAM's size at $FFBD in the
extension instead. A few GSU games lack the extension: Star Fox, which has 32 KiB, is one. A producer leaves the RAM out
where neither tells it.

## Coprocessor

The high four bits of $FFD6 name the coprocessor, where its low four bits say there is one. Where they read $F, $FFBF
names it.

| Value          | $FFD6 or $FFBF | Coprocessor                                          |
| -------------- | -------------- | ---------------------------------------------------- |
| `dsp`          | $0x            | A DSP, of a variant the header does not give.        |
| `dsp1`         | $0x            | A DSP-1.                                             |
| `dsp1a`        | $0x            | A DSP-1A.                                            |
| `dsp1b`        | $0x            | A DSP-1B.                                            |
| `dsp2`         | $0x            | A DSP-2.                                             |
| `dsp3`         | $0x            | A DSP-3.                                             |
| `dsp4`         | $0x            | A DSP-4.                                             |
| `gsu`          | $1x            | A GSU, of a variant the header does not give.        |
| `mario-chip-1` | $1x            | The Mario Chip 1.                                    |
| `gsu1`         | $1x            | A GSU-1.                                             |
| `gsu2`         | $1x            | A GSU-2.                                             |
| `obc1`         | $2x            | An OBC1.                                             |
| `sa1`          | $3x            | An SA-1.                                             |
| `sdd1`         | $4x            | An S-DD1.                                            |
| `sgb`          | $Ex            | The Super Game Boy's Game Boy CPU.                   |
| `satellaview`  | $Ex            | The BS-X cartridge's MCC, with its Memory Pack slot. |
| `spc7110`      | $Fx, then $00  | An SPC7110.                                          |
| `st010`        | $Fx, then $01  | An ST010.                                            |
| `st011`        | $Fx, then $01  | An ST011.                                            |
| `st018`        | $Fx, then $02  | An ST018.                                            |
| `cx4`          | $Fx, then $10  | A CX4.                                               |

The header names a DSP and a GSU but not which one, and gives an ST010 and an ST011 the same byte. A producer that knows
the variant, from the board or from a list of games, writes it. One that does not writes `dsp` or `gsu`, and leaves
`coprocessor` out for an ST010 or ST011 it cannot tell apart. $5x is an S-RTC, which is a clock, not a coprocessor.

## The save

The low four bits of $FFD6 say whether the cartridge has RAM, and whether a battery keeps it. Where one does, the RAM is
an `sram` entry in `save`. Where none does, it is `ram`. An SA-1's BW-RAM is that RAM.

Some cartridges keep a save the RAM size does not count, after the RAM in `save`:

- An ST010 or ST011 holds 2048 16-bit cells of RAM a battery keeps, in the chip itself: `{ 0: "sram", 1: 4096, 3: 16 }`.
- The extension's $FFBC gives flash beside the ROM, `1 << n` KiB, which JRA PAT has. It is a `flash` entry.

`clock` is `srtc` for the S-RTC that $FFD6 names with $55, which
[`x.1sav.rtc.srtc`](/specifications/extensions/x.1sav.rtc.srtc/) reads. It is `rtc4513` for the Epson RTC-4513 that a
low nibble of $9 names, as on Tengai Makyou Zero's SPC7110 board.

## Not carried

- **The checksum and its complement** at $FFDC. They verify a dump, and the hashes in `game` already identify one.
- **The vectors** at $FFE0 and the reserved bytes at $FFB6.
- **The special version** at $FFBE, which is almost always 0.
- **A copier's header**, which describes the file, not the cartridge.
- **The coprocessor's own program ROM**, which a DSP or an ST01x holds inside and is dumped apart.

## Example

Super Mario World, as sold in North America: LoROM, 512 KiB of ROM and 2 KiB of RAM a battery keeps.

```text
{
  0: "snes",
  1: [{ 0: "sram", 1: 2048 }],
  8: "SUPER MARIOWORLD",
  10: 1,
  11: 0,
  12: "north-america",
  13: "lorom",
  14: false,
  15: 524288,
}
```
