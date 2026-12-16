---
title: xbox-360
description: An Xbox 360 disc's title ID, media ID, versions, disc set and regions, from the headers of its default.xex.
slug: specifications/media/xbox-360
---

**Systems:** `xbox-360` · **Read from:** the headers of default.xex · **Status:** normative schema, optional to carry

An Xbox 360 disc starts its game from `default.xex`, whose optional headers describe the release.
[Free60](https://free60.org/System-Software/Formats/XEX/) describes the format, and
[Xenia](https://github.com/xenia-project/xenia/blob/master/src/xenia/kernel/util/xex2_info.h) reads it. Most of the keys
here come from the execution ID header, `0x40006`.

## Schema

```cddl file=./xbox-360.cddl

```

## Keys

| Key | Name                  | Type  | Notes                                                                              |
| --- | --------------------- | ----- | ---------------------------------------------------------------------------------- |
| 8   | `title_id`            | uint  | The title ID, from the execution ID.                                               |
| 9   | `media_id`            | uint  | The media ID, from the execution ID.                                               |
| 10  | `version`             | text  | The version, from the execution ID. See [Versions](#versions).                     |
| 11  | `base_version`        | text  | The base version, from the execution ID.                                           |
| 12  | `disc_number`         | uint  | The disc number, from the execution ID, as it holds it.                            |
| 13  | `disc_count`          | uint  | The disc count, from the execution ID, as it holds it.                             |
| 14  | `regions`             | array | The regions, from the security info. See [Regions](#regions).                      |
| 15  | `alternate_title_ids` | array | The alternate title ids header, `0x407FF`, in its order.                           |
| 16  | `other_media_ids`     | array | The multidisc media ids header, `0x406FF`: the media ids of the set's other discs. |

`title_id` is a 32-bit number whose high 16 bits are two ASCII letters naming the publisher. It is usually shown as
eight hexadecimal digits. A save is filed under the profile and the title ID, which is what ties it to the game. The
`game` map's [`serial`](/specifications/bundle/#game-hints-map) holds the code printed on the disc, which need not be
this one.

`media_id` names this disc, and `other_media_ids` names the others of its set, so that together they identify a set.

The headers `0x406FF` and `0x407FF` each open with their length in bytes, that word included. One 32-bit id follows for
each entry. Where a header holds no id, a producer leaves its key out.

## Versions

A version packs four numbers into a big-endian 32-bit word. From its top bits down, they are a major version of 4 bits,
a minor of 4, a build of 16 and a QFE of 8. Each key holds them in decimal, separated by dots, as the console's own
dashboard versions read: `0x20449700` is `2.0.17559.0`. `base_version` is the disc's version, and `version` rises when a
title update replaces the executable.

`disc_number` and `disc_count` are one byte each, kept as the header holds them.

## Regions

`regions` is a set, decoded from the region field of the security info, one value for each byte with any bit set.

| Value    | Byte         | Region                          |
| -------- | ------------ | ------------------------------- |
| `ntsc-u` | `0x000000FF` | North America                   |
| `ntsc-j` | `0x0000FF00` | Japan and the rest of NTSC Asia |
| `pal`    | `0x00FF0000` | The PAL regions                 |
| `other`  | `0xFF000000` | The rest of the world           |

A region-free disc, `0xFFFFFFFF`, has all four. The bits within a byte, such as `0x00000100` for Japan alone or
`0x00010000` for Australia and New Zealand, are not carried.

## The save

An Xbox 360 disc keeps no save, and has no clock. Saves are kept by the console, signed for one console and one profile.
A disc's `save` is an empty array. A title from Xbox Live has no disc, and `save` is absent. A producer writes `save` as
an empty array only where it read the title off a disc, and otherwise leaves it out. `clock` is always absent.

## Not carried

- **The game ratings**, `0x40310`. Free60 gives one byte to each board and Xenia four, so their layout is not settled.
- **The savegame ID** in the execution ID, whose meaning is not documented.
- **The LAN key**, which is a key, and **the system and image flags** and **allowed media**, which load the game rather
  than describe it.
- **The mastering string in the disc's DMI**, which is the disc's, read by a drive.

## Example

A single region-free disc whose version is its base version.

```text
{
  0: "xbox-360",
  1: [],
  8: 1297287170,
  9: 714017857,
  10: "2.0.17559.0",
  11: "2.0.17559.0",
  12: 1,
  13: 1,
  14: ["ntsc-j", "ntsc-u", "other", "pal"],
}
```
