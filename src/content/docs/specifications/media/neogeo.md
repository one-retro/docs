---
title: neogeo
description: A Neo Geo game's NGH number, and how much of the console's backup memory it keeps.
slug: specifications/media/neogeo
---

**Systems:** `neogeo`, `neogeo-cd` · **Read from:** the 68k program header at $100 · **Status:** normative schema,
optional to carry

A Neo Geo game's 68000 program starts with a [header](https://wiki.neogeodev.org/index.php?title=68k_program_header) at
$100: `NEO-GEO`, then the game's NGH number, its program ROM's size, and where its save lives in work RAM. An MVS or AES
cartridge carries it in its P-ROM. A Neo Geo CD carries the same header, at the same offsets, in the first program file
its `IPL.TXT` lists. One kind covers both.

The header is big-endian, as the 68000 is. MAME keeps a P-ROM with each pair of bytes swapped. A producer reading one of
its sets swaps them back first. MAME also keeps some 2 MiB P-ROMs with their second half first, so their header is at
$100100 of the file. A producer puts the two halves back in order before it reads the header.

## Schema

```cddl file=./neogeo.cddl

```

## Keys

| Key | Name          | Type | Notes                                                                           |
| --- | ------------- | ---- | ------------------------------------------------------------------------------- |
| 8   | `ngh`         | uint | The NGH number at $108, read from BCD: `$0062` is 62.                           |
| 9   | `p_rom`       | uint | The program ROM's size at $10A, in bytes.                                       |
| 10  | `backup_size` | uint | The size of the game's block in the console's backup memory, at $112, in bytes. |

`ngh` is the game's own number, and the one key a Neo Geo save is filed under. An MVS board's backup RAM keeps eight
games' blocks by it, and an AES memory card keeps saves by it. A Neo Geo CD keeps its 8 KiB of backup memory as a memory
card, filed the same way. A header whose NGH reads $0000 is not valid, and has no `ngh`.

## The save

A Neo Geo cartridge or CD keeps no save of its own: `save` is `[]` where a producer writes it. The game names a block of
its work RAM, at most 4096 bytes, and the console copies that block to its backup memory. `backup_size` is how big the
block is, which is what a consumer needs to find the game's save in a backup RAM or a memory card. A cartridge has no
clock. An MVS board's is [`x.1sav.rtc.upd4990a`](/specifications/extensions/x.1sav.rtc.upd4990a/), which a device
carries.

## Not carried

- **The system version** at $107, 0 on a cartridge, and a CD's flag byte in the same place.
- **The backup block's address** at $10E, which only the game's own code needs.
- **The eyecatcher, the jump table and the security code pointer**.
- **The soft-DIP tables** the pointers at $116, $11A and $11E lead to: the game's name and settings for each region,
  which describe the game's options rather than its release.
- **Which protection chips a board carries**, which no header names.

## Example

An illustrative header: NGH number 62, 1 MiB of program ROM and a 4 KiB backup block.

```text
{
  0: "neogeo",
  1: [],
  8: 62,
  9: 1048576,
  10: 4096,
}
```
