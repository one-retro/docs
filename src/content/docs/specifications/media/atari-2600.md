---
title: atari-2600
description: An Atari 2600 cartridge's bank switching, television and RAM, as Stella names them.
slug: specifications/media/atari-2600
---

**Systems:** `atari-2600` · **Read from:** the ROM, Stella's database · **Status:** normative schema, optional to carry

An Atari 2600 cartridge has no header, and no dump format for one has been adopted: a `.a26` file is the raw ROM. This
kind holds what [Stella](https://stella-emu.github.io/docs/index.html) detects in the ROM or keeps in its database for
it.

## Schema

```cddl file=./atari-2600.cddl

```

## Keys

| Key | Name           | Type  | Notes                                                                                   |
| --- | -------------- | ----- | --------------------------------------------------------------------------------------- |
| 8   | `scheme`       | text  | The bank switching, by Stella's `Cart.Type` name: `F8`, `F6SC`, `E0`, `DPC+`.           |
| 9   | `tv`           | text  | The television the game was made for. See [Television](#television).                    |
| 10  | `ram`          | uint  | RAM on the cartridge no battery keeps, in bytes. Absent when there is none.             |
| 11  | `save_devices` | array | `savekey`, where the game saves to a SaveKey or an AtariVox. See [The save](#the-save). |

`scheme` is Stella's name exactly as Stella writes it, since Stella's list is the one tools follow. A scheme whose name
ends in `SC` has an Atari SuperChip, which adds 128 bytes of RAM. `FA` adds 256, `CV` 1024 and `E7` 2048. Stella detects
some schemes only by a guess, and a producer that only guessed leaves `scheme` out.

## Television

Stella's `Display.Format` names the television. A game made for each is a different ROM, so this is a fact about the
release.

| Value     | Television                            |
| --------- | ------------------------------------- |
| `ntsc`    | NTSC, at 60 frames a second.          |
| `pal`     | PAL, at 50 frames a second.           |
| `secam`   | SECAM, at 50 frames a second.         |
| `ntsc50`  | NTSC colours, at 50 frames a second.  |
| `pal60`   | PAL colours, at 60 frames a second.   |
| `secam60` | SECAM colours, at 60 frames a second. |

## The save

A 2600 cartridge's RAM is lost when the console is switched off, so for nearly every scheme `save` is `[]`. An `FA2`
cartridge, the variant of CBS RAM Plus the Harmony cartridge runs, saves into its own flash, and its entry is `flash`.

A SaveKey and an AtariVox hold a 32 KiB EEPROM on a controller port, which every game that uses one shares. Neither is
the cartridge's, so a game that saves to one has `savekey` in `save_devices` and no entry in `save`. Each game keeps to
a range of the EEPROM, which AtariAge [allocates](https://atariage.com/atarivox/atarivox_mem_list.html).

## Not carried

- **The vectors** at the top of each 4 KiB bank, the only fixed bytes a cartridge has.
- **The controllers.** Stella records them under names of its own, which this version does not list.

## Example

Asteroids, on an `F8` cartridge: 8 KiB of ROM in two banks, no RAM, and no save.

```text
{
  0: "atari-2600",
  1: [],
  8: "F8",
  9: "ntsc",
}
```
