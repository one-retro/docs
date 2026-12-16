---
title: gc
description: A GameCube disc's game code, maker, disc number, version and region.
slug: specifications/media/gc
---

**Systems:** `gc` · **Read from:** the disc header in `boot.bin` and `bi2.bin` · **Status:** normative schema, optional
to carry

A GameCube disc starts with two plain, big-endian headers: `boot.bin` at $000 to $43F, and `bi2.bin` from $440.
[YAGCD](https://hitmen.c02.at/files/yagcd/yagcd/chap13.html) describes both, and
[Dolphin](https://github.com/dolphin-emu/dolphin/tree/master/Source/Core/DiscIO) decodes their regions and text. A Wii
disc shares the first of them and is [`wii`](/specifications/media/wii/).

## Schema

```cddl file=./gc.cddl

```

## Keys

| Key | Name              | Type | Notes                                                                       |
| --- | ----------------- | ---- | --------------------------------------------------------------------------- |
| 8   | `title`           | text | The game name at $020.                                                      |
| 9   | `game_code`       | text | The four characters at $000: `GALE`.                                        |
| 10  | `maker`           | text | The maker code at $004: `01` for Nintendo.                                  |
| 11  | `disc`            | uint | The disc's number in its set, counted from 1. $006 counts from 0.           |
| 12  | `version`         | uint | The version at $007: 0 for 1.00, 1 for 1.01.                                |
| 13  | `region`          | text | `ntsc-j`, `ntsc-u` or `pal`, from $458 in `bi2.bin`. See [Region](#region). |
| 14  | `audio_streaming` | bool | Whether the game streams audio from the disc, from $008.                    |

`game_code` is a console letter, two characters for the game and a country letter. The console letter is `G` for a game,
`D` for a demo, `P` for a promotional disc and `U` for a utility such as the Game Boy Player's. `game_code` and `maker`
together are the six characters Redump and the GameCube's memory card name a game by. A save on a card carries them too,
in [`x.1sav.dirent.gc-mc`](/specifications/extensions/x.1sav.dirent.gc-mc/).

`title` is Shift JIS on a disc whose `region` is `ntsc-j`, and Windows-1252 on any other, as Dolphin reads it.

## Region

$458 holds 0 for `ntsc-j`, which takes in Taiwan and Korea, 1 for `ntsc-u` and 2 for `pal`. Where it holds 3, which
Dolphin reads as region-free or unknown, a producer leaves `region` out.

The country letter in `game_code` is narrower. Sources disagree on some letters. `E` is the United States, except on a
Korean release, whose version is $30 or more. `game_code` keeps the letter whichever way it reads.

## The save

A GameCube game keeps its saves on a memory card, never on its disc. A disc's `save` is an empty array, and its `clock`
is absent.

## Not carried

- **The burst cutting area**, which differs between pressings and only some drives read.
- **The streaming buffer size, the debug monitor and the offsets** of the executable and the file system.
- **The banner's titles**, which are in `opening.bnr` on the disc rather than in a header.

## Example

The North American Super Smash Bros. Melee, version 1.02.

```text
{
  0: "gc",
  1: [],
  9: "GALE",
  10: "01",
  11: 1,
  12: 2,
  13: "ntsc-u",
  14: false,
}
```
