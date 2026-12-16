---
title: virtualboy
description: A Virtual Boy game pak's title, codes and version, from the header at the end of its ROM.
slug: specifications/media/virtualboy
---

**Systems:** `virtualboy` · **Read from:** the header in the last 0x220 bytes of the ROM, the game pak · **Status:**
normative schema, optional to carry

A Virtual Boy game pak carries its header at $FFFFFDE0 to $FFFFFDFF, just before the vectors at the top of the address
space. The ROM mirrors up to there, so the header is 0x220 bytes from the end of a dump of any size.
[The Sacred Tech Scroll](http://perfectkiosk.net/stsvb.html) is the reference for every field.

## Schema

```cddl file=./virtualboy.cddl

```

## Keys

| Key | Name        | Type | Notes                                                                               |
| --- | ----------- | ---- | ----------------------------------------------------------------------------------- |
| 8   | `title`     | text | The 20 bytes at $FFFFFDE0, in Shift JIS.                                            |
| 9   | `game_code` | text | The four characters at $FFFFFDFB, which the label prints as `VUE-` and the code.    |
| 10  | `maker`     | text | The two characters at $FFFFFDF9, as Nintendo's list of maker codes gives them.      |
| 11  | `version`   | uint | The minor version at $FFFFFDFF. The major version is always 1, so 0 is version 1.0. |
| 12  | `rom`       | uint | ROM, in bytes, which the header does not give and the dump's size does.             |

## The save

A game pak can have RAM at $06000000, and a battery keeps it on every commercial pak that has any. The header says
neither whether there is RAM nor how much. A producer writes `save` from the pak in hand or a database, and leaves it
out otherwise. A pak has no clock.

## Not carried

- **The reserved bytes** at $FFFFFDF4.
- **The expansion area** at $04000000, which no commercial pak uses.

## Example

A pak of 2 MiB in its first version. `save` comes from the pak in hand, which has no RAM, and not from the header. The
header and the dump's size give the other keys.

```text
{
  0: "virtualboy",
  1: [],
  10: "01",
  11: 0,
  12: 2097152,
}
```
