---
title: pico-8
description: A PICO-8 cartridge's title and author, and the cartdata id its save is kept under.
slug: specifications/media/pico-8
---

**Systems:** `pico-8` · **Read from:** the cartridge's code · **Status:** normative schema, optional to carry

A PICO-8 cartridge, a `.p8` text file or a `.p8.png` image, has no title field. By convention its first two comment
lines are its title and author, which PICO-8 draws on the cartridge's label. Its save is kept under an id its code
passes to `cartdata()`. The [PICO-8 manual](https://www.lexaloffle.com/dl/docs/pico-8_manual.html) describes both.

## Schema

```cddl file=./pico-8.cddl

```

## Keys

| Key | Name       | Type | Notes                                                                  |
| --- | ---------- | ---- | ---------------------------------------------------------------------- |
| 8   | `title`    | text | The first `--` comment line, without its `--`.                         |
| 9   | `author`   | text | The second `--` comment line, without its `--`.                        |
| 10  | `cartdata` | text | The id the code passes to `cartdata()`: up to 64 of `a-z`, `0-9`, `_`. |

A producer writes `title` and `author` only for a cartridge that follows the convention.

## The save

`cartdata("id")` maps 256 bytes to storage PICO-8 keeps under that id, as `cdata/<id>.p8d.txt`. The storage is the
host's, not the cartridge's, so `save` and `clock` are always absent. `cartdata` is how a consumer finds it. Several
cartridges, or several versions of one, can share an id.

The id is in the code and not in a header, so a producer finds it by looking for the call. One that cannot tell what a
call passes leaves the key out.

## Not carried

- **The BBS id**, `#name` plus a revision, which the BBS assigns. It is a catalog's key, and belongs in the `game` map's
  [`game_id`](/specifications/bundle/#game-hints-map).
- **The label image** and **the file format's version**, at the head of a `.p8` file.

## Example

An illustrative cartridge that keeps its save under `example_highscores`.

```text
{
  0: "pico-8",
  8: "example game",
  9: "by a. developer",
  10: "example_highscores",
}
```
