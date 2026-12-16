---
title: xbox
description:
  An Xbox disc's title ID, title, version, disc number, regions and alternate titles, from its XBE certificate.
slug: specifications/media/xbox
---

**Systems:** `xbox` · **Read from:** the certificate in default.xbe · **Status:** normative schema, optional to carry

An Xbox disc starts its game from `default.xbe`, and the certificate inside that executable describes the release.
[xboxdevwiki](https://xboxdevwiki.net/Xbe) lists its fields, and
[Cxbx-Reloaded](https://github.com/Cxbx-Reloaded/Cxbx-Reloaded/blob/master/src/common/xbe/Xbe.h) reads them. Each key
here is one of them.

## Schema

```cddl file=./xbox.cddl

```

## Keys

| Key | Name                  | Type  | Notes                                                                |
| --- | --------------------- | ----- | -------------------------------------------------------------------- |
| 8   | `title_id`            | uint  | The title ID, at $008 of the certificate. See [Title id](#title-id). |
| 9   | `title`               | text  | The title name, at $00C: 40 characters of UTF-16.                    |
| 10  | `version`             | uint  | The version, at $0AC, as the certificate holds it.                   |
| 11  | `disc_number`         | uint  | The disc number, at $0A8, as the certificate holds it.               |
| 12  | `regions`             | array | The game regions, at $0A0. See [Regions](#regions).                  |
| 13  | `alternate_title_ids` | array | The alternate title ids, at $05C, in the certificate's order.        |

## Title id

`title_id` is a 32-bit number. Its high 16 bits are two ASCII letters naming the publisher, and its low 16 bits number
the game. So `0x45410017` is shown as `EA-023`: `EA`, then 23 in decimal. The letters are listed on xboxdevwiki. A save
is kept in a folder named for the title ID in hexadecimal, which is what ties it to the game. The `game` map's
[`serial`](/specifications/bundle/#game-hints-map) holds the code printed on the disc, which need not be this one.

`alternate_title_ids` lists the other title ids the game can read saves and content of, leaving out the certificate's
unused zeros.

## Version and disc

`version` and `disc_number` are kept as the numbers the certificate holds. Cxbx-Reloaded reads the low byte of the
version as the disc's version and the rest as a patch version. xboxdevwiki gives no encoding at all. Neither source says
whether a disc number counts from 0 or from 1.

## Regions

`regions` is a set, decoded from the bits of the game region field.

| Value           | Bit          | The game plays on                         |
| --------------- | ------------ | ----------------------------------------- |
| `north-america` | `0x00000001` | North American consoles                   |
| `japan`         | `0x00000002` | Japanese consoles                         |
| `rest-of-world` | `0x00000004` | The other consoles, the PAL ones included |
| `manufacturing` | `0x80000000` | Manufacturing and debug consoles          |

## The save

An Xbox disc keeps no save, and has no clock. Saves go to the console's hard disk or a memory unit. A disc's `save` is
an empty array. A game run from the hard disk has no disc, and `save` is absent. A producer writes `save` as an empty
array only where it read the game off a disc, and otherwise leaves it out. `clock` is always absent.

## Not carried

- **The keys in the certificate**: the LAN key, the signature key and the alternate signature keys. The key that signs a
  save is derived from the signature key, and a key is not a description.
- **The game ratings**, whose encoding no source checked here gives.
- **The allowed media**, the certificate's time stamp and the rest of the XBE header, which load the game rather than
  describe it.
- **The mastering code in the disc's DMI**, and the region letter a disc's code ends in. They are the disc's, read by a
  drive, rather than the certificate's.

## Example

A certificate for `EA-023` that plays in North America and the rest of the world.

```text
{
  0: "xbox",
  8: 1161887767,
  9: "Example Title",
  10: 0,
  11: 1,
  12: ["north-america", "rest-of-world"],
}
```
