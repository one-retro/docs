---
title: ique-player
description: An iQue Player game's content ID, its title and the save chips its metadata asks for.
slug: specifications/media/ique-player
---

**Systems:** `ique-player` · **Read from:** the content metadata in the game's ticket, the game's N64 header ·
**Status:** normative schema, optional to carry

An iQue Player game is an encrypted N64 ROM on the console's iQue Card, with a ticket beside it. The ticket begins with
the content metadata, the [CMD](https://iquebrew.org/index.php?title=CMD). Its first section says which save chips the
console's secure kernel gives the game, and how large they are. The kernel emulates exactly those, so the sizes are the
truth. Once decrypted, the game starts with an ordinary [N64 header](/specifications/media/n64/).

## Schema

```cddl file=./ique-player.cddl

```

## Keys

| Key | Name              | Type  | Notes                                                                                  |
| --- | ----------------- | ----- | -------------------------------------------------------------------------------------- |
| 8   | `content_id`      | uint  | The [content ID](https://iquebrew.org/index.php?title=Content_ID) at $2898 of the CMD. |
| 9   | `title`           | text  | The title name in the CMD's description.                                               |
| 10  | `isbn`            | text  | The ISBN in the CMD's description, where it has one.                                   |
| 11  | `game_code`       | text  | The four characters at $3B of the decrypted game's N64 header.                         |
| 12  | `controller_paks` | array | The ports, from 1 to 4, the CMD gives a Controller Pak, in ascending order.            |

`content_id` is seven decimal digits: two for the genre, two for the title, one for the type and two for the version.
The type is 1 for a game. Super Mario 64 is `1101104`. The console names a game's files by it, written in hexadecimal.

The CMD's description starts at $48 with a thumbnail and a title image, whose lengths are at $44 and
$46. The title and
the ISBN follow them. The title ends at the first $00, or at a UTF-8 byte order mark, $EF $BB
$BF, where one comes
first. Dongwu Senlin ends its title with the mark. The title is GB2312. The ISBN runs from after the title's end up to the next $00.
Where nothing is there, the game has no ISBN, and a producer leaves `isbn` out. iquebrew does not say where the title
ends. This is
[rom-properties'](https://github.com/GerbilSoft/rom-properties/blob/master/src/libromdata/Console/iQuePlayer.cpp)
reading.

`game_code` needs the game decrypted. The other keys do not.

## The save

`save` lists the chips the CMD asks for, in the order it lists them: EEPROM, then flash, then SRAM. Each size is one of
the chips an N64 cartridge has, so each entry is one [`x.1sav.n64`](/specifications/extensions/x.1sav.n64/) names:

| CMD          | `save` entry                | `x.1sav.n64` |
| ------------ | --------------------------- | ------------ |
| EEPROM $200  | `{ 0: "eeprom", 1: 512 }`   | `eeprom-4k`  |
| EEPROM $800  | `{ 0: "eeprom", 1: 2048 }`  | `eeprom-16k` |
| flash $20000 | `{ 0: "flash", 1: 131072 }` | `flash-1m`   |
| SRAM $8000   | `{ 0: "sram", 1: 32768 }`   | `sram-256k`  |

A CMD that asks for none has an empty `save`. Where a save part's `x.1sav.n64` and `save` disagree, the part's key
governs how a consumer reads its payload.

A Controller Pak the CMD asks for is emulated too, at 32 KiB. It is not in `save`, because a real one is not part of a
cartridge either. `controller_paks` says which ports have one.

## Not carried

- **The ticket's console ID and trial limits.** They belong to one console's copy.
- **The keys, IVs and signatures** in the CMD, and its thumbnail and title images.
- **The CIC.** The iQue boots through its secure kernel, and whether a CIC means anything there is not established.

## Example

Super Mario 64, which asks for a 4 Kbit EEPROM.

```text
{
  0: "ique-player",
  1: [{ 0: "eeprom", 1: 512 }],
  8: 1101104,
}
```
