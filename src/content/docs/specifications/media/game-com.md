---
title: game-com
description: A Tiger game.com cartridge's program name and the ID its saves are kept under.
slug: specifications/media/game-com
---

**Systems:** `game-com` · **Read from:** the cartridge header · **Status:** normative schema, optional to carry

A game.com cartridge starts with a header that names its program and gives it an ID, beside the string `TigerDMGC`.
[gcdocs](https://github.com/simontime/gcdocs/blob/main/cart.md) describes it. Its fields of two bytes are big-endian.

The console's kernel hides the first 256 KiB of a 2 MiB chip. gcdocs pads an image for such a chip with 256 KiB in
front. A producer looks for the header at the start of a dump. In a dump of exactly 2 MiB, it looks at $40000 as well.

## Schema

```cddl file=./game-com.cddl

```

## Keys

| Key | Name         | Type | Notes                                                                          |
| --- | ------------ | ---- | ------------------------------------------------------------------------------ |
| 8   | `program`    | text | The nine characters at $11, which the console lists where it has no icon.      |
| 9   | `program_id` | uint | The program's ID at $1A.                                                       |
| 10  | `data_only`  | bool | Whether the cartridge holds data for the console's own programs: bit 2 of $04. |

A producer that read the header writes `data_only` either way.

## The save

A game.com keeps every game's save in the console's own memory, under the program's ID. A cartridge keeps none, so
`save` is `[]`. A consumer reading a game.com save needs `program_id` to tell whose it is.

## Not carried

- **The entry bank and address**, and **the icon's bank and address**.
- **The security checksum** at $1C, which the ID fixes.

## Example

A game cartridge whose header names it `PUZZLE` with the ID 4660.

```text
{
  0: "game-com",
  1: [],
  8: "PUZZLE",
  9: 4660,
  10: false,
}
```
