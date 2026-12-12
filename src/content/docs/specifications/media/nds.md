---
title: nds
description: A DS or DSi game card's header, its regions and its save chip, and a DSiWare title's save sizes.
slug: specifications/media/nds
---

**Systems:** `nds`, `dsi` · **Read from:** the card header at $000, the DSi header at $180, the card, a database ·
**Status:** normative schema, optional to carry

A DS game card carries its header at $000 to $17F, little-endian. A card made for the DSi, and every DSiWare title,
carries a DSi header after it, up to $FFF. One kind covers all three. GBATEK is the reference for the
[DS header](https://problemkaputt.de/gbatek-ds-cartridge-header.htm) and the
[DSi header](https://problemkaputt.de/gbatek-dsi-cartridge-header.htm). Neither names the save chip.

## Schema

```cddl file=./nds.cddl

```

## Keys

| Key | Name           | Type  | Notes                                                                 |
| --- | -------------- | ----- | --------------------------------------------------------------------- |
| 8   | `title`        | text  | The title at $000: 12 bytes of upper-case ASCII.                      |
| 9   | `game_code`    | text  | The four characters at $00C: `ADAE`.                                  |
| 10  | `maker`        | text  | The maker code at $010: `01` for Nintendo.                            |
| 11  | `version`      | uint  | The ROM version at $01E. Usually 0.                                   |
| 12  | `unit`         | text  | Which consoles the game is made for, from $012. See [Unit](#unit).    |
| 13  | `region`       | text  | `any`, `china` or `korea`: the DS consoles a card runs on, from $01D. |
| 14  | `dsi_regions`  | array | The DSi consoles the game runs on, from $1B0. See [Unit](#unit).      |
| 15  | `rom`          | uint  | The ROM chip's capacity in bytes: 128 KiB shifted left by $014.       |
| 16  | `infrared`     | bool  | `true` for a card with an infrared port. Left out otherwise.          |
| 17  | `public_save`  | uint  | A DSiWare title's `public.sav`, in bytes, from $238.                  |
| 18  | `private_save` | uint  | A DSiWare title's `private.sav`, in bytes, from $23C.                 |

`game_code` is a unique letter, two letters for the title and a destination letter, which GBATEK lists. A homebrew
header of zeros leaves it out, and `maker` too. The `game` map's [`serial`](/specifications/bundle/#game-hints-map)
holds the code as the label prints it, `NTR-ADAE`.

`rom` is the chip's capacity, not how much of it the game fills. $080 gives the used size, which tells a trimmed dump
from a whole one and says nothing about the card.

A card with an infrared port has a game code beginning with `I`, and its save chip answers only after a prefix byte.
Pokemon HeartGold and SoulSilver, Black and White, and Black 2 and White 2 have one.

## Unit

| `unit`          | $012 | The game runs on           | `game.system` |
| --------------- | ---- | -------------------------- | ------------- |
| `nds`           | $00  | a DS, and a DSi as a DS.   | `nds`         |
| `dsi-enhanced`  | $02  | a DS, and a DSi with more. | `nds`         |
| `dsi-exclusive` | $03  | a DSi only.                | `dsi`         |

`region` is $01D read as a DS reads it: $00 for `any`, $80 for `china`, $40 for `korea`. It is present only where `unit`
is `nds`, since a DSi header gives that byte another meaning.

`dsi_regions` is present wherever there is a DSi header. It lists each region whose bit is set at $1B0: bit 0 `japan`, 1
`usa`, 2 `europe`, 3 `australia`, 4 `china`, 5 `korea`. A region-free title sets every bit, and lists all six.

## The save

`save` lists the chip on the card. No header names it, so a producer probes the card, with the commands
[GBATEK](https://problemkaputt.de/gbatek-ds-cartridge-backup.htm) describes, or looks it up in a database such as
[melonDS's](https://github.com/melonDS-emu/melonDS/blob/master/src/ROMList.cpp).

| Chip   | `type`   | `size`                                   | For example                                             |
| ------ | -------- | ---------------------------------------- | ------------------------------------------------------- |
| EEPROM | `eeprom` | 512, 8192, 65536 or 131072               | Super Mario 64 DS at 8 KiB, Explorers of Sky at 128 KiB |
| FRAM   | `fram`   | 8192 or 32768                            |                                                         |
| flash  | `flash`  | 262144, 524288, 1048576 or 8388608       | Mario Kart DS at 256 KiB, Pokemon Diamond at 512 KiB    |
| NAND   | `nand`   | the writable area of the card's ROM chip | WarioWare D.I.Y., Jam with the Band                     |

A flash chip's capacity follows from its JEDEC ID, and its `part` is the chip that answers: `M45PE20`, `LE25FW203T`. A
NAND card keeps its save in the writable area of its ROM chip, which starts where $096 says, in 128 KiB units. The
entry's size is that area's.

Databases disagree on a few games. GBATEK gives Art Academy an 8 MiB flash chip, while melonDS gives one release 1 MiB
and files 8 MiB flash with NAND. A producer that probed the card writes what it found.

A DSiWare title has no card, and keeps its save in files on the console. `save` is absent, and `public_save` and
`private_save` give the sizes of the files the console makes for it. A card leaves both out.

Every DS and DSi has a clock of its own, and no card has one, so `clock` is always absent.

## Not carried

- **The card's chip ID**, which names one card's ROM chip.
- **The ARM9 and ARM7 offsets, the file tables, the card's timings, the logo and the encryption seed.**
- **The checksums** at $06C and $15E, and the DSi header's digests and signature.
- **The DSi header's age ratings and access rights.**

## Example

The North American Super Mario 64 DS, on an 8 KiB EEPROM.

```text
{
  0: "nds",
  1: [{ 0: "eeprom", 1: 8192 }],
  9: "ASME",
  10: "01",
  11: 0,
  12: "nds",
  13: "any",
}
```
