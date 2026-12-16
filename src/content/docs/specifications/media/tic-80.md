---
title: tic-80
description: A TIC-80 cartridge's metadata tags, and the saveid its save is kept under.
slug: specifications/media/tic-80
---

**Systems:** `tic-80` · **Read from:** the metadata tags in the cartridge's code · **Status:** normative schema,
optional to carry

A TIC-80 cartridge keeps no metadata in a chunk of its own. It keeps it as
[tags](https://github.com/nesbox/TIC-80/wiki/Cartridge-Metadata) in comments at the top of its code, such as
`-- title: Example Game`. This kind holds what those tags say.

## Schema

```cddl file=./tic-80.cddl

```

## Keys

| Key | Name          | Type | Notes              |
| --- | ------------- | ---- | ------------------ |
| 8   | `title`       | text | The `title` tag.   |
| 9   | `author`      | text | The `author` tag.  |
| 10  | `description` | text | The `desc` tag.    |
| 11  | `version`     | text | The `version` tag. |
| 12  | `saveid`      | text | The `saveid` tag.  |

Each value is the tag's text after its colon, with the spaces around it removed. A producer leaves out the key of a tag
the cartridge does not have.

A producer finds a tag as TIC-80's `tic_tool_metatag` does. The tag is the first place in the code that holds the
comment marker, a space, the tag's name and a colon. That place can be inside a string. The comment marker is that of
the language the cartridge's `LANG` chunk or `script` tag names, or Lua's `--`. A producer finds `saveid` by `saveid:`
alone, with no marker before it. The value runs to the end of that line. A tag with no line feed after it is absent.

A producer writes each value whole. TIC-80 reads no more than 127 bytes of a tag, and keys the memory by the first 63
bytes of `saveid`.

## The save

TIC-80 keeps a cartridge's persistent memory, 256 32-bit values, under the cartridge's `saveid`. The memory is the
host's, not the cartridge's, so `save` and `clock` are always absent. Several cartridges can share a `saveid`.

A cartridge without the tag has its memory keyed by an MD5 of its code instead, which a consumer can compute from the
cartridge. Editing the code changes that key and orphans the save, which is what the tag avoids. A producer writes only
the tag, never the derived key.

## Not carried

- **The `script`, `input` and `menu` tags**, which configure the runtime rather than name the release.
- **The `site` and `license` tags.**

## Example

An illustrative cartridge that keeps its save under `example-game`.

```text
{
  0: "tic-80",
  8: "Example Game",
  9: "A. Developer",
  11: "1.2",
  12: "example-game",
}
```
