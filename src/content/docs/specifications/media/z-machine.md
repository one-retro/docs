---
title: z-machine
description: A Z-machine story file's version, release, serial and checksum, which a Quetzal save repeats.
slug: specifications/media/z-machine
---

**Systems:** `z-machine` · **Read from:** the story file's header · **Status:** normative schema, optional to carry

A Z-machine story file, an Infocom game or one Inform compiled, begins with a 64-byte header. Its release number, serial
code and checksum identify the release, and a [Quetzal](https://inform-fiction.org/zmachine/standards/quetzal/) save
repeats all three in its `IFhd` chunk. An interpreter refuses to restore a save whose three differ from the story's. So
they are exactly what a consumer needs to pair a save with its story. Section 11 of the
[Z-Machine Standard](https://inform-fiction.org/zmachine/standards/z1point1/sect11.html) is the reference.

## Schema

```cddl file=./z-machine.cddl

```

## Keys

| Key | Name       | Type | Notes                                                                        |
| --- | ---------- | ---- | ---------------------------------------------------------------------------- |
| 8   | `version`  | uint | The Z-machine version at $00, from 1 to 8.                                   |
| 9   | `release`  | uint | The release number at $02.                                                   |
| 10  | `serial`   | text | The six characters at $12, by convention the date it was compiled, `YYMMDD`. |
| 11  | `checksum` | uint | The checksum at $1C, from version 3.                                         |
| 12  | `ifid`     | text | The IFID a modern Inform story embeds, between `UUID://` and `//`.           |

`version` decides the opcodes, how a packed address scales and how a save is laid out.

`serial` keeps all six characters, as a code does. It is the header's serial, not the `game` map's
[`serial`](/specifications/bundle/#game-hints-map), which names a product's serial code.

`checksum` is the sum of the story's bytes from $40 to its end, modulo 65536. Versions 1 and 2 have none, and some early
version 3 stories hold 0 there. A producer writes what the header holds from version 3 up, 0 included, since that is the
value a Quetzal save repeats.

The [Treaty of Babel](https://babel.ifarchive.org/) builds an IFID for an older story from `release`, `serial` and
`checksum`. So `ifid` is only for a story that embeds its own.

## The save

A Z-machine story file has no memory of its own. An interpreter writes a save to a file, so `save` and `clock` are
always absent.

## Not carried

- **Flags 1 and 2**, which say what the game wants from the interpreter's screen.
- **The file length** at $1A, which describes the file.
- **The Standard revision** at $32, which the interpreter writes, not the story.

## Example

Zork I, release 88, serial 840726.

```text
{
  0: "z-machine",
  8: 3,
  9: 88,
  10: "840726",
}
```
