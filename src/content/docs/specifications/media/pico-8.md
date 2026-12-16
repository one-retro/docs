---
title: pico-8
description: A PICO-8 cartridge's title and author, and the cartdata id its save is kept under.
slug: specifications/media/pico-8
---

**Systems:** `pico-8` · **Read from:** the cartridge's code · **Status:** normative schema, optional to carry

A PICO-8 cartridge, a `.p8` text file or a `.p8.png` image, has no title field. By convention the first two lines of its
code are comments that give its title and author, which PICO-8 draws on the cartridge's label. PICO-8 keeps the
cartridge's save under an id its code passes to `cartdata()`. The
[PICO-8 manual](https://www.lexaloffle.com/dl/docs/pico-8_manual.html) describes both.

## Schema

```cddl file=./pico-8.cddl

```

## Keys

| Key | Name       | Type | Notes                                                                       |
| --- | ---------- | ---- | --------------------------------------------------------------------------- |
| 8   | `title`    | text | Line 1 of the code, a `--` comment, without its `--`.                       |
| 9   | `author`   | text | Line 2 of the code, read as line 1 is.                                      |
| 10  | `cartdata` | text | The id the code passes to `cartdata()`: up to 64 of `a-z`, `0-9`, `_`, `-`. |

The code of a `.p8` starts on the line after `__lua__`. A line follows the convention where it starts with `--`, and its
text is what comes after, without the spaces around it. A producer writes `title` only where line 1 follows the
convention and its text is not empty. It writes `author` only where it writes `title` and line 2 follows the convention
too.

## The save

`cartdata("id")` maps 256 bytes to storage PICO-8 keeps under that id, as `cdata/<id>.p8d.txt`. The storage is the
host's, not the cartridge's, so `save` and `clock` are always absent. `cartdata` is how a consumer finds it. Several
cartridges, or several versions of one, can share an id.

The id is in the code and not in a header, so a producer finds it by looking for the call. One that cannot tell what a
call passes leaves the key out. So does one that finds calls with more than one id.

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
