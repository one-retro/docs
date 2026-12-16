---
title: n-gage
description: An N-Gage game's application UID, and its version where a SIS file gives one.
slug: specifications/media/n-gage
---

**Systems:** `n-gage` · **Read from:** the application, a SIS file's header · **Status:** normative schema, optional to
carry

An N-Gage game is a Symbian application, sold on a memory card or installed from a SIS file. What identifies it is the
application's UID, its third Symbian UID. A SIS file's header also gives a version. The N-Gage's SIS files are of EPOC
release 6: their second UID is $10003A12, and their header is 100 bytes long. Alexander Thoukydides's
[SIS file format](https://thoukydides.github.io/riscos-psifs/sis.html) documents that header.

## Schema

```cddl file=./n-gage.cddl

```

## Keys

| Key | Name      | Type | Notes                                                                                            |
| --- | --------- | ---- | ------------------------------------------------------------------------------------------------ |
| 8   | `uid`     | uint | The application's UID3, a 32-bit number, usually shown in hexadecimal.                           |
| 9   | `version` | text | A SIS file's major version, minor version and variant, at $28, $2A and $2C, in decimal: `1.0.0`. |

A game sold on a memory card comes with no SIS file, and has no `version`.

## The save

No header says where an N-Gage game keeps its saves, and the clock a game reads is the phone's. So `save` and `clock`
are always absent.

## Not carried

- **The rest of a SIS file's header**: its checksums, its languages, its file count and its install options, which
  describe the file rather than the game.

## Example

A game installed from a SIS file.

```text
{
  0: "n-gage",
  8: 268458911,
  9: "1.0.0",
}
```
