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

`game_code` is a unique letter, two letters for the title and a destination letter, which GBATEK lists. Where a homebrew
header holds zeros, a producer leaves it out, and `maker` too. The `game` map's
[`serial`](/specifications/bundle/#game-hints-map) holds the code as the label prints it, `NTR-ADAE`.

`rom` is the chip's capacity, not how much of it the game fills. $080 gives the used size, which tells a trimmed dump
from a whole one and says nothing about the card.

A card with an infrared port has a game code beginning with `I`. Its save chip answers only after a prefix byte. Pokemon
HeartGold and SoulSilver, Black and White, and Black 2 and White 2 have one.

## Unit

| `unit`          | $012 | The game runs on           | `game.system` |
| --------------- | ---- | -------------------------- | ------------- |
| `nds`           | $00  | a DS, and a DSi as a DS.   | `nds`         |
| `dsi-enhanced`  | $02  | a DS, and a DSi with more. | `nds`         |
| `dsi-exclusive` | $03  | a DSi only.                | `dsi`         |

`region` is $01D read as a DS reads it: $00 for `any`, $80 for `china`, $40 for `korea`. It is present only where `unit`
is `nds`. A DSi header gives that byte another meaning.

`dsi_regions` is present wherever there is a DSi header. It lists each region whose bit is set at $1B0: bit 0 `japan`, 1
`usa`, 2 `europe`, 3 `australia`, 4 `china`, 5 `korea`. A region-free title sets every bit, and its `dsi_regions` lists
all six.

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

A flash chip's capacity follows from its JEDEC ID. Its `part` names the chip that answers: `M45PE20`, `LE25FW203T`.

melonDS's table has no FRAM. It sorts a chip by its size, and a FRAM chip takes an EEPROM's commands. A producer that
takes the chip from the table writes `eeprom`. Only a producer with the card in hand writes `fram`.

A NAND card keeps its save in the writable area of its ROM chip, and the entry's size is that area's.
$096 gives where
the area starts, in 128 KiB units, or in 512 KiB units on a card made for the DSi. No header gives where the area ends.
GBATEK finds a reserved region from 122 MiB on each 128 MiB chip it has seen. The Japanese Jam with the Band reads $00
at $096 as well.

Databases disagree on a few games. GBATEK gives Art Academy's European card, `TWL-VAAV`, an 8 MiB flash chip, an
MX25L6445E. melonDS gives the North American release, `VAAE`, 1 MiB of flash. It files the other three releases at 8 MiB
under NAND, with its NAND cards. A producer that probed the card writes what it found.

melonDS's NAND sizes are not the writable area either: it gives Face Training 64 MiB, where GBATEK gives 82 MB. A
producer that has only the header and a database leaves `save` out where the database gives NAND.

A DSiWare title has no card, and keeps its save in files on the console. `save` is absent, and `public_save` and
`private_save` give the sizes of the files the console makes for it. A producer leaves both out for a card.

The filetype at $234, in the DSi header's title ID, tells the two apart. $00 is a card, and $04 is a DSiWare title. $05,
$15 and $17 are the console's own titles, kept as DSiWare is. A title without a DSi header is a card where `unit` is
`nds` or `dsi-enhanced`. Where neither tells, a producer leaves `infrared`, `public_save` and `private_save` out.

Every DS and DSi has a clock of its own, and no card has one, so `clock` is always absent.

## Not carried

- **The card's chip ID**, which names one card's ROM chip.
- **The ARM9 and ARM7 offsets, the file tables, the card's timings, the logo and the encryption seed.**
- **The checksums** at $06C and $15E, and the DSi header's digests and signature.
- **The DSi header's age ratings and access rights.**

## Example

The North American Super Mario 64 DS, on a 16 MiB ROM chip and an 8 KiB EEPROM.

```text
{
  0: "nds",
  1: [{ 0: "eeprom", 1: 8192 }],
  8: "S.MARIO64DS",
  9: "ASME",
  10: "01",
  11: 0,
  12: "nds",
  13: "any",
  15: 16777216,
}
```
