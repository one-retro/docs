---
title: nes
description: An NES or Famicom cartridge's mapper, memory, mirroring and timing, as NES 2.0 records them.
slug: specifications/media/nes
---

**Systems:** `nes` · **Read from:** an iNES or NES 2.0 header, nesdev's NES 2.0 database, the board · **Status:**
normative schema, optional to carry

An NES or Famicom cartridge has no header the console reads. Its mapper, its memory and its wiring are the board's. A
dump records them in an [iNES or NES 2.0](https://www.nesdev.org/wiki/NES_2.0) header in front of the ROM. This kind
holds what such a header says, and what the board is where a producer knows better. A Famicom Disk System disk is
[`fds`](/specifications/media/fds/).

## Schema

```cddl file=./nes.cddl

```

## Keys

| Key | Name          | Type | Notes                                                                                                      |
| --- | ------------- | ---- | ---------------------------------------------------------------------------------------------------------- |
| 8   | `mapper`      | uint | The mapper, by its number in nesdev's [list of mappers](https://www.nesdev.org/wiki/Mapper).               |
| 9   | `submapper`   | uint | The variant of the mapper, by nesdev's [submapper](https://www.nesdev.org/wiki/NES_2.0_submappers) number. |
| 10  | `board`       | text | The board's name as [NesCartDB](https://nescartdb.com/) gives it: `NES-TLROM`, `HVC-SNROM`.                |
| 11  | `prg_rom`     | uint | PRG ROM, in bytes.                                                                                         |
| 12  | `chr_rom`     | uint | CHR ROM, in bytes. 0 when the board has none.                                                              |
| 13  | `prg_ram`     | uint | PRG RAM no battery keeps, in bytes. 0 when the board has none.                                             |
| 14  | `chr_ram`     | uint | CHR RAM no battery keeps, in bytes. 0 when the board has none.                                             |
| 15  | `chr_nvram`   | uint | CHR RAM a battery keeps, in bytes.                                                                         |
| 16  | `mirroring`   | text | How the nametables are mirrored. See [Mirroring](#mirroring).                                              |
| 17  | `timing`      | text | The CPU and PPU the game was made for. See [Timing](#timing).                                              |
| 18  | `console`     | text | The console the game was made for. See [Console](#console).                                                |
| 19  | `vs_ppu`      | text | A Vs. System board's PPU. See [Vs. System](#vs-system).                                                    |
| 20  | `vs_hardware` | text | A Vs. System board's hardware and protection. See [Vs. System](#vs-system).                                |
| 21  | `expansion`   | uint | The device the game expects in the expansion port, by NES 2.0's number for it.                             |
| 22  | `misc_roms`   | uint | How many ROMs the board has beyond PRG and CHR, from 1 to 3.                                               |

`mapper` and `submapper` are nesdev's numbers, which NES 2.0 encodes in 12 bits and 4. An iNES 1.0 header carries a
mapper of 8 bits and no submapper. An NES 2.0 header always gives a submapper, so a producer writes it, 0 included.

Some old headers have junk in bytes 7 to 15, such as a dump tagged `DiskDude!`. nesdev sorts headers by bits 2 and 3 of
byte 7, read as a number. 2 marks NES 2.0, where the sizes it gives fit the file. 0 marks iNES 1.0, where bytes 12 to 15
are all zero. Any other header is archaic. From an archaic header a producer takes only the low 4 bits of the mapper,
from byte 6, and nothing from bytes 7 to 15. [Where the mapper comes from](#where-the-mapper-comes-from) lists the
sources a producer takes the mapper from.

`board` names the board, of which a mapper has many. The board decides how much PRG RAM there is, whether a battery
keeps it and which CIC is fitted. So two releases on one mapper can differ in all three. No header holds it. A producer
writes it from NesCartDB or from the board in hand.

The sizes are what NES 2.0 records in bytes 4, 5, 9, 10 and 11, including the exponent form for a ROM that is not a
multiple of its unit. An iNES 1.0 header gives only the two ROM sizes reliably. Its byte 8, PRG RAM in 8 KiB units, is
rarely right. A producer **SHOULD NOT** write `prg_ram` from it.

`expansion` is the [default expansion device](https://www.nesdev.org/wiki/NES_2.0#Default_Expansion_Device) NES 2.0's
byte 15 records: `1` for the standard controllers, `8` for a Zapper, `33` for an ASCII Turbo File. NES 2.0's 0 means
unspecified, and a producer leaves the key out instead. A Turbo File keeps a save outside the cartridge, so it is not in
`save`.

`misc_roms` counts what NES 2.0 calls miscellaneous ROMs, such as a PlayChoice-10 board's instruction ROM. A board with
none leaves it out.

## Where the mapper comes from

A producer **MUST** take `mapper` and `submapper` from one of these:

- the dump's NES 2.0 header;
- nesdev's [NES 2.0 XML Database](https://forums.nesdev.org/viewtopic.php?t=19940), by a hash of the ROM without its
  header;
- the dump's iNES 1.0 header;
- the board in hand.

A mapper recalled from the game's title is easy to get wrong. Family Circuit '91 is on a Namco 175, which is mapper 210,
submapper 1. Run as mapper 19, the Namco 163, it draws garbage.

An iNES 1.0 header can hold the same mistake. nesdev notes that many games on mapper 210 have iNES headers that say 19.
An iNES 1.0 header also has no submapper and no CHR RAM size. Where the dump's header is iNES 1.0 and the database has
the dump, a producer **SHOULD** read the keys from the database.

## What comes with the mapper

A consumer that runs the game needs more than the mapper's number. The mapper masks each bank number the game writes by
the size of the memory that bank is in. With the wrong CHR size, a game that writes bank bits past the end of its CHR
draws the wrong tiles. On many mappers the board wires the mirroring in, so the mapper's number does not give it either.

A producer that writes `mapper` **MUST** also write `prg_rom`, `chr_rom` and `mirroring`. Every header records all
three. A producer that cannot vouch for one of them leaves `mapper` out too. The schema checks that the four come
together, and that `submapper` comes only with `mapper`.

A board with no CHR ROM banks CHR RAM instead, and a few boards have both. A producer **SHOULD** write `chr_ram` or
`chr_nvram` for every board with CHR RAM. Only an NES 2.0 header or the database records its size. A consumer that finds
a `chr_rom` of 0 and neither key **MAY** assume 8 KiB of CHR RAM. That is what emulators assume for an iNES 1.0 header.
Some boards have more, such as CPROM (mapper 13) with 16 KiB.

## The save

`save` lists the memory the CPU side of the board keeps a save in, which is where every licensed game keeps one. Each
entry is one chip, largest first. In NES 2.0's terms that is PRG-NVRAM, an EEPROM included, whether the CPU maps it or
not.

- Battery-backed PRG RAM is an `sram` entry, `8192` bytes on most boards that have it.
- An EEPROM is an `eeprom` entry: a 24C02 of 256 bytes on Bandai's LZ93D50 boards (mapper 16, submapper 5), an X24C01 of
  128 bytes on mapper 159.
- RAM inside the mapper that the CPU cannot reach is an `sram` entry where a battery keeps it. NES 2.0 counts it
  nowhere, as the mapper's definition gives its size. The 128 bytes inside a Namco 163 (mapper 19) are an example.
- RAM inside the mapper that the CPU maps is PRG RAM to NES 2.0, which counts it in byte 10. The 5 KiB a Taito X1-017
  (mapper 82) maps at $6000 is an example.
- A board that saves by rewriting its own PRG ROM, as UNROM 512 (mapper 30) and GTROM (mapper 111) can, has a `flash`
  entry of the PRG ROM's size.

An iNES 1.0 header says only that the board has a battery, through bit 1 of byte 6. It does not say how much memory it
keeps. A producer writes the size the mapper or the board gives, and leaves `save` out when it knows neither.

CHR RAM a battery keeps is `chr_nvram`, not an entry in `save`. No licensed board has any.

An NES cartridge has no clock, so `clock` is always absent.

## Mirroring

Bit 0 of byte 6 gives a mirroring the board wires in, and bit 3 a board that brings nametable RAM of its own. What
either bit means depends on the mapper.

| Value           | Meaning                                                                             |
| --------------- | ----------------------------------------------------------------------------------- |
| `horizontal`    | Wired for horizontal mirroring: bit 0 clear, the arrangement nesdev calls vertical. |
| `vertical`      | Wired for vertical mirroring: bit 0 set, the arrangement nesdev calls horizontal.   |
| `single-screen` | Wired so that every nametable shows the same one, as on mapper 218.                 |
| `four-screen`   | The board brings RAM for four nametables, which bit 3 says on most mappers.         |
| `mapper`        | The mapper switches mirroring as the game runs, and both bits are ignored.          |

A producer writes `mapper` for every mapper that switches mirroring, whatever bit 0 holds. nesdev's page for each mapper
says whether it does. Where bit 3 says the board brings four nametables of RAM, the producer writes `four-screen`
instead, as the mapper's switching then changes nothing. TR1ROM, an MMC3 board, is one.

## Timing

Bits 0 and 1 of byte 12 give the CPU and PPU the game was made for. NES 2.0 has no region, and this is the closest thing
to one.

| Value      | Meaning                                                            |
| ---------- | ------------------------------------------------------------------ |
| `ntsc`     | An RP2C02 console: North America, Japan, South Korea, Taiwan.      |
| `pal`      | An RP2C07 console: Western Europe, Australia.                      |
| `multiple` | Made to run on either, as some games detect the console.           |
| `dendy`    | A UA6538 console: the Dendy and the other Eastern European clones. |

## Console

Bits 0 and 1 of byte 7 give the console, and where they read 3, the low four bits of byte 13 give it instead. An iNES
1.0 header gives `vs-system` from bit 0 and `playchoice-10` from bit 1. It has no byte 13, so where both bits are set it
gives no `console`. An archaic header gives none at all.

| Value                    | Console                                                            |
| ------------------------ | ------------------------------------------------------------------ |
| `nes`                    | An NES or a Famicom.                                               |
| `vs-system`              | Nintendo's Vs. System arcade board.                                |
| `playchoice-10`          | Nintendo's PlayChoice-10 arcade board.                             |
| `famiclone-decimal`      | A Famicom clone whose CPU keeps the 6502's decimal mode.           |
| `epsm`                   | An NES or Famicom with an EPSM module or a plug-through cartridge. |
| `famicom-network-system` | The Famicom Network System.                                        |
| `vt01`                   | A V.R. Technology VT01, with a red and cyan STN palette.           |
| `vt02`                   | A V.R. Technology VT02.                                            |
| `vt03`                   | A V.R. Technology VT03.                                            |
| `vt09`                   | A V.R. Technology VT09.                                            |
| `vt32`                   | A V.R. Technology VT32.                                            |
| `vt369`                  | A V.R. Technology VT369.                                           |
| `um6578`                 | A UMC UM6578.                                                      |

## Vs. System

A Vs. System board's PPU and hardware are in byte 13, its low four bits and its high four. Both keys are present only
where `console` is `vs-system`.

| `vs_ppu`      | PPU                                   |
| ------------- | ------------------------------------- |
| `rp2c03`      | An RP2C03 or RC2C03, of any revision. |
| `rp2c04-0001` | An RP2C04-0001.                       |
| `rp2c04-0002` | An RP2C04-0002.                       |
| `rp2c04-0003` | An RP2C04-0003.                       |
| `rp2c04-0004` | An RP2C04-0004.                       |
| `rc2c05-01`   | An RC2C05-01.                         |
| `rc2c05-02`   | An RC2C05-02.                         |
| `rc2c05-03`   | An RC2C05-03.                         |
| `rc2c05-04`   | An RC2C05-04.                         |

| `vs_hardware`                       | Hardware                                                         |
| ----------------------------------- | ---------------------------------------------------------------- |
| `unisystem`                         | A Vs. Unisystem.                                                 |
| `unisystem-rbi-baseball`            | A Vs. Unisystem, with RBI Baseball's protection.                 |
| `unisystem-tko-boxing`              | A Vs. Unisystem, with TKO Boxing's protection.                   |
| `unisystem-super-xevious`           | A Vs. Unisystem, with Super Xevious's protection.                |
| `unisystem-ice-climber`             | A Vs. Unisystem, with the Japanese Vs. Ice Climber's protection. |
| `dual-system`                       | A Vs. Dual System.                                               |
| `dual-system-raid-on-bungeling-bay` | A Vs. Dual System, with Raid on Bungeling Bay's protection.      |

## Not carried

- **The trainer.** Bit 2 of byte 6 says the file carries 512 bytes for $7000. No cartridge does, and a dump that has one
  has been modified.
- **The Nintendo header.** About a third of licensed games carry a title, sizes and checksums at $FFE0, which only the
  FamicomBox reads. nesdev calls it frequently incomplete or inaccurate.
- **iNES 1.0's TV system**, in bytes 9 and 10, which almost no dump sets.

## Example

The Legend of Zelda, on Nintendo's `NES-SNROM` board: MMC1, 128 KiB of PRG ROM, 8 KiB of CHR RAM and 8 KiB of PRG RAM a
battery keeps.

```text
{
  0: "nes",
  1: [{ 0: "sram", 1: 8192 }],
  8: 1,
  10: "NES-SNROM",
  11: 131072,
  12: 0,
  14: 8192,
  16: "mapper",
  17: "ntsc",
  18: "nes",
}
```
