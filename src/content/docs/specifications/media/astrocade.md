---
title: astrocade
description: A Bally Astrocade cartridge's title, from the menu header the BIOS lists.
slug: specifications/media/astrocade
---

**Systems:** `astrocade` · **Read from:** the menu header at $2000 · **Status:** normative schema, optional to carry

An Astrocade cartridge the BIOS lists in its menu starts at $2000 with $55, a link to the next menu entry, a pointer to
its title and its start address. A cartridge whose first byte is not $55 starts on its own, and has no title to read.
8bitworkshop's [Astrocade presets](https://github.com/sehugg/8bitworkshop/tree/master/presets/astrocade) show the
layout.

## Schema

```cddl file=./astrocade.cddl

```

## Keys

| Key | Name    | Type | Notes                                               |
| --- | ------- | ---- | --------------------------------------------------- |
| 8   | `title` | text | The title the menu header points at, up to its NUL. |

An Astrocade cartridge keeps no save, and `save` is `[]`.

## Not carried

- **The menu link and the start address.**

## Example

A menued cartridge whose title reads `SPACE MISSION`.

```text
{
  0: "astrocade",
  1: [],
  8: "SPACE MISSION",
}
```
