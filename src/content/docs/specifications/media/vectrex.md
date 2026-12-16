---
title: vectrex
description: A Vectrex cartridge's title and year, from the header the BIOS shows.
slug: specifications/media/vectrex
---

**Systems:** `vectrex` · **Read from:** the header at $0000 · **Status:** normative schema, optional to carry

A Vectrex cartridge starts with a header the BIOS checks and shows. It opens with `g GCE` and a year, where `g` is the
copyright sign in the Vectrex's font. The title follows, in one line or more. MAME refuses a cartridge that does not
start this way.

## Schema

```cddl file=./vectrex.cddl

```

## Keys

| Key | Name    | Type  | Notes                          |
| --- | ------- | ----- | ------------------------------ |
| 8   | `title` | array | The title's lines, top first.  |
| 9   | `year`  | text  | The four digits after `g GCE`. |

Each line of the title is a height, a width, a position and its text, ended by $80, and a $00 ends the title. `title`
holds the text of each line, in the order the header gives them. A line of only spaces lays the title out on screen and
holds none of it, so `title` skips it.

Some homebrew puts `SRAM` where the year goes, which MAME reads as a cartridge with SRAM. MAME notes it does not know
how much, and keeps none of it. A producer leaves `year` out for such a cartridge, and leaves `save` out too.

Any other Vectrex cartridge keeps no save, and `save` is `[]`.

## Not carried

- **The title music's address**, after the year.

## Example

A cartridge whose header reads `g GCE 1983` and gives a title of two lines.

```text
{
  0: "vectrex",
  1: [],
  8: ["SPACE", "MISSION"],
  9: "1983",
}
```
