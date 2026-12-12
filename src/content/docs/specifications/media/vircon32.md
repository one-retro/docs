---
title: vircon32
description: A Vircon32 cartridge's title and version, and the console version it was built for.
slug: specifications/media/vircon32
---

**Systems:** `vircon32` · **Read from:** the `.v32` header · **Status:** normative schema, optional to carry

A Vircon32 cartridge file begins with a 128-byte header, little-endian, signed `V32-CART`.
[`FileFormats.hpp`](https://github.com/vircon32/ComputerSoftware/blob/master/VirconDefinitions/FileFormats.hpp) defines
it.

## Schema

```cddl file=./vircon32.cddl

```

## Keys

| Key | Name              | Type | Notes                                                     |
| --- | ----------------- | ---- | --------------------------------------------------------- |
| 8   | `title`           | text | `Title`.                                                  |
| 9   | `version`         | uint | `ROMVersion`: the game's own version.                     |
| 10  | `revision`        | uint | `ROMRevision`: the game's own revision.                   |
| 11  | `vircon_version`  | uint | `VirconVersion`: the version of the console it targets.   |
| 12  | `vircon_revision` | uint | `VirconRevision`: the revision of the console it targets. |

## The save

A Vircon32 game saves to a memory card, which is the player's and not the cartridge's, so `save` and `clock` are always
absent. The standard library's
[`memcard.h`](https://github.com/vircon32/ComputerSoftware/blob/master/DevelopmentTools/Data/include/memcard.h) starts a
card with a 20-word game signature, which is how a game finds its own save. That signature is in the game's code, not
its header.

## Not carried

- **The counts of textures and sounds**, and **where each section of the ROM sits**, which describe the file.

## Example

An illustrative header: version 1.2 of a game built for Vircon32 1.0.

```text
{
  0: "vircon32",
  8: "Example Game",
  9: 1,
  10: 2,
  11: 1,
  12: 0,
}
```
