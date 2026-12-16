---
title: cd-i
description:
  A CD-i disc's album, volume and publisher, its place in its album, its creation date and the program it starts.
slug: specifications/media/cd-i
---

**Systems:** `cd-i` · **Read from:** the disc label in block 16 · **Status:** normative schema, optional to carry

A CD-i disc carries a disc label in block 16 of its first track, laid out by the
[Green Book](https://www.icdia.co.uk/docs/GRNBK/BY_NUMBER/chap3). It holds no product code, region or version. It names
the disc, the album it belongs to and who published it.

## Schema

```cddl file=./cd-i.cddl

```

## Keys

| Key | Name          | Type | Notes                                                                               |
| --- | ------------- | ---- | ----------------------------------------------------------------------------------- |
| 8   | `album`       | text | The album identifier, at byte 191.                                                  |
| 9   | `volume`      | text | The volume identifier, at byte 41.                                                  |
| 10  | `publisher`   | text | The publisher identifier, at byte 319.                                              |
| 11  | `disc_number` | uint | The album set sequence number, at byte 127: which disc this is, from 1.             |
| 12  | `disc_count`  | uint | The number of volumes in the album, at byte 123.                                    |
| 13  | `created`     | text | The volume creation date, at byte 814, as a [date](/specifications/media/#values).  |
| 14  | `application` | text | The application identifier, at byte 575: the path of the program the player starts. |

The byte positions count from 1, as the Green Book does. The text fields are padded with spaces, which are removed.

An album is a set of discs. A producer writes `disc_number` and `disc_count` both or neither.

`created` is the date in the label's `YYYYMMDDHHMMSStt` creation date, written as a full date. The time of day is left
out.

## The save

A CD-i disc keeps no save, and has no clock. A game keeps its saves in the player's own memory, under names it chooses.
`save` is an empty array, and `clock` is always absent.

## Not carried

- **The data preparer**, which names who mastered the disc rather than who published it.
- **The copyright, abstract and bibliographic file names**, and **the modification, expiration and effective dates**.
- **The volume space size**, which is the image's.

## Example

The first of two discs in an album, created on 14 June 1993.

```text
{
  0: "cd-i",
  1: [],
  8: "EXAMPLE ALBUM",
  9: "EXAMPLE DISC 1",
  10: "EXAMPLE PUBLISHER",
  11: 1,
  12: 2,
  13: "1993-06-14",
  14: "/CDI/PLAY",
}
```
