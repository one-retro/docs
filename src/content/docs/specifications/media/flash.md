---
title: flash
description: A Flash movie's SWF version, the ActionScript machine it needs, and the size of its stage.
slug: specifications/media/flash
---

**Systems:** `flash` · **Read from:** the SWF header and its `FileAttributes` tag · **Status:** normative schema,
optional to carry

A Flash game is a SWF file. Its header gives the SWF version and the size of its stage, and a `FileAttributes` tag can
say whether its code is ActionScript 3. The
[SWF File Format Specification](https://open-flash.github.io/mirrors/swf-spec-19.pdf), version 19, defines both.

## Schema

```cddl file=./flash.cddl

```

## Keys

| Key | Name      | Type | Notes                                                                     |
| --- | --------- | ---- | ------------------------------------------------------------------------- |
| 8   | `version` | uint | The SWF version, which sets the oldest Flash Player that plays the movie. |
| 9   | `avm`     | uint | 1 or 2: the ActionScript virtual machine the movie needs.                 |
| 10  | `width`   | uint | The stage's width, in pixels.                                             |
| 11  | `height`  | uint | The stage's height, in pixels.                                            |

From SWF 8 on, the specification puts `FileAttributes` first among a movie's tags. A producer looks for it there alone.
`avm` is 2 where the first tag is `FileAttributes` and sets its ActionScript 3 flag, and 1 for every other movie. Such a
movie's code, if it has any, is ActionScript 1 or 2. A movie whose first tag is another is 1, even where a
`FileAttributes` tag comes later.

The header gives the stage as a rectangle in twips, twenty to a pixel. `width` and `height` are its sides in pixels,
rounded down.

## The save

A Flash game saves to a local shared object, which Flash Player keeps under the movie's domain, its path and the
object's name. None of these is in the movie, so `save` and `clock` are always absent. A producer that knows where the
movie was served from records it elsewhere.

## Not carried

- **The frame rate**, an 8.8 fixed-point number, and **the frame count**.
- **The file's length** and whether it is compressed, which describe the file.
- **The `Metadata` tag**, which few movies fill.

## Example

An illustrative ActionScript 3 movie for SWF 10, on a 640 by 480 stage.

```text
{
  0: "flash",
  8: 10,
  9: 2,
  10: 640,
  11: 480,
}
```
