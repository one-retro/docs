---
title: pokemon-mini
description: A Pokemon mini cartridge's title and game code, and why it keeps no save.
slug: specifications/media/pokemon-mini
---

**Systems:** `pokemon-mini` · **Read from:** the cartridge header at $2100 · **Status:** normative schema, optional to
carry

A Pokemon mini cartridge carries its header at $2100 to $21CF of its ROM. The first $2100 bytes of the cartridge's
address space are the console's, so that is where the cartridge's own bytes start to show.
[pm-dev-docs](https://github.com/pokemon-mini/pm-dev-docs/wiki/PM_Cartridge) is the reference for every field.

## Schema

```cddl file=./pokemon-mini.cddl

```

## Keys

| Key | Name        | Type | Notes                                              |
| --- | ----------- | ---- | -------------------------------------------------- |
| 8   | `title`     | text | The 12 bytes at $21B0, padded with $00.            |
| 9   | `game_code` | text | The four ASCII characters at $21AC.                |
| 10  | `rom`       | uint | ROM, in bytes. Commercial cartridges have 512 KiB. |

## The save

A Pokemon mini cartridge is ROM and nothing else, so `save` is empty. Games keep their saves in the console's own 8 KiB
EEPROM, which every game shares and which is not the cartridge's. How a game finds its share of that EEPROM is not
documented. The console's timer is not the cartridge's either, and `clock` is absent.

## Not carried

- **The `PM` marker** at $2100 and the jump table after it.
- **The `NINTENDO` string** at $21A4, which the console checks and every cartridge holds.
- **The `2P` bytes** at $21BC, whose purpose is unknown.

## Example

A commercial cartridge of 512 KiB.

```text
{
  0: "pokemon-mini",
  1: [],
  10: 524288,
}
```
