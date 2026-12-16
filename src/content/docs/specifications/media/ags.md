---
title: ags
description: An Adventure Game Studio game's title, ids and save folder, the engine that built it, and its resolution.
slug: specifications/media/ags
---

**Systems:** `ags` · **Read from:** the main game data · **Status:** normative schema, optional to carry

An Adventure Game Studio game keeps its settings in its main data file, `ac2game.dta` or `game28.dta`, or appended to
its Windows executable, signed `Adventure Creator Game File v2`. The engine's
[`gamesetupstruct` headers](https://github.com/adventuregamestudio/ags) define the fields.

## Schema

```cddl file=./ags.cddl

```

## Keys

| Key | Name             | Type | Notes                                                           |
| --- | ---------------- | ---- | --------------------------------------------------------------- |
| 8   | `title`          | text | `gamename`.                                                     |
| 9   | `unique_id`      | int  | `uniqueid`: a number the editor chose at random for the game.   |
| 10  | `guid`           | text | `guid`: the game's GUID, as the data holds it.                  |
| 11  | `engine`         | text | The AGS version the game was built with, as the data writes it. |
| 12  | `save_folder`    | text | `saveGameFolderName`: the folder the engine keeps saves in.     |
| 13  | `save_extension` | text | `saveGameFileExtension`: the extension of a save's file name.   |
| 14  | `width`          | uint | The game's native width, in pixels.                             |
| 15  | `height`         | uint | The game's native height, in pixels.                            |
| 16  | `color_depth`    | uint | 8, 16 or 32: the game's colour depth, in bits per pixel.        |

`unique_id` is a signed 32-bit number, as the data stores it.

`title`, `guid`, `save_folder` and `save_extension` come from fixed fields, each read up to its first NUL. The text is
UTF-8 where option 49, `OPT_GAMETEXTENCODING`, reads 65001. Otherwise it is in a code page the data does not name. A
producer then writes the key only where the text is printable ASCII.

From AGS 3.6.1, a name longer than its field fills the field with no NUL. The data keeps the whole name in an extension,
`v361_objnames`, further on. A producer that does not read the extension leaves out a key whose field has no NUL.

AGS 4 lays out its settings differently. A producer that does not read that layout writes none of these keys for an AGS
4 game.

## The save

An AGS save is a file the engine writes into `save_folder`, so `save` and `clock` are always absent. The save's own
header records the engine's version, the game's GUID, its title and the name of its main data file. The engine refuses a
save whose GUID is not the game's. `guid` is how a consumer pairs a save with its game, and `engine` how it knows which
layout the save has. `width`, `height` and `color_depth` say how to read the screenshot a save carries.

## Not carried

- **The data format's version**, which follows from `engine`.
- **The game's option flags.**

## Example

An illustrative game at 320 by 200 in 32-bit colour.

```text
{
  0: "ags",
  8: "Example Game",
  9: 1234567,
  10: "{01234567-89AB-CDEF-0123-456789ABCDEF}",
  11: "3.6.0.48",
  12: "Example Game",
  14: 320,
  15: 200,
  16: 32,
}
```
