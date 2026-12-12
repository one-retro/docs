---
title: nes
description: An NES or Famicom cartridge's mapper, memory, mirroring and timing, as NES 2.0 records them.
slug: specifications/media/nes
---

**Systems:** `nes` · **Read from:** an iNES or NES 2.0 header, the board · **Status:** normative schema, optional to
carry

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
mapper of 8 bits and no submapper. Some iNES 1.0 headers have junk in bytes 7 to 15, such as a dump tagged `DiskDude!`.
Where those bytes are neither zero nor NES 2.0, a producer takes only the low 4 bits of the mapper from the header.

`board` names the board, of which a mapper has many. The board decides how much PRG RAM there is, whether a battery
keeps it and which CIC is fitted. So two releases on one mapper can differ in all three. No header holds it. A producer
writes it from NesCartDB or from the board in hand.

The sizes are what NES 2.0 records in bytes 4, 5, 9, 10 and 11, including the exponent form for a ROM that is not a
multiple of its unit. An iNES 1.0 header gives only the two ROM sizes reliably. Its byte 8, PRG RAM in 8 KiB units, is
rarely right, and a producer **SHOULD NOT** write `prg_ram` from it.

`expansion` is the [default expansion device](https://www.nesdev.org/wiki/NES_2.0#Default_Expansion_Device) NES 2.0's
byte 15 records: `1` for the standard controllers, `8` for a Zapper, `33` for an ASCII Turbo File. NES 2.0's 0 means
unspecified, and the key is left out instead. A Turbo File keeps a save outside the cartridge, so it is not in `save`.

`misc_roms` counts what NES 2.0 calls miscellaneous ROMs, such as a PlayChoice-10 board's instruction ROM. A board with
none leaves it out.

## The save

`save` lists the memory the CPU side of the board keeps a save in, which is where every licensed game keeps one. Each
entry is one chip, largest first. In NES 2.0's terms that is PRG-NVRAM, an EEPROM included, whether the CPU maps it or
not.

- Battery-backed PRG RAM is an `sram` entry, `8192` bytes on most boards that have it.
- An EEPROM is an `eeprom` entry: a 24C02 of 256 bytes on Bandai's LZ93D50 boards (mapper 16, submapper 5), an X24C01 of
  128 bytes on mapper 159.
- A mapper's own RAM that a battery keeps is an `sram` entry, though NES 2.0 counts it nowhere. Examples are the 128
  bytes inside a Namco 163 (mapper 19) and the 5 KiB inside a Taito X1-017 (mapper 82).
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

A producer writes `mapper` for every mapper that switches mirroring, whatever the bits hold.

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

Bits 0 and 1 of byte 7 give the console, and where they read 3, the low four bits of byte 13 give it instead.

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
