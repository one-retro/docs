---
title: wii-u
description: A Wii U title's product code, IDs, names, regions, save sizes and accessories, from its meta.xml.
slug: specifications/media/wii-u
---

**Systems:** `wii-u` · **Read from:** the title's `meta/meta.xml` and TMD · **Status:** normative schema, optional to
carry

A Wii U title describes itself in `meta/meta.xml`, an XML file [WiiUBrew](https://wiiubrew.org/wiki/Meta.xml) documents.
It sits in the game partition of a disc and in an installed title alike. A disc is encrypted with a key of its own that
the image does not hold. A producer needs the disc decrypted to read the file. What the file says is still a fact about
the release. Numbers the file gives in hexadecimal are read as numbers.

The file's root element is `menu`. WiiUBrew notes that a few titles carry an exact copy of their `app.xml` in its place,
whose root element is `app`. A producer reads either root the same way, and leaves out each key whose element is
missing.

## Schema

```cddl file=./wii-u.cddl

```

## Keys

| Key | Name                | Type  | Notes                                                                                   |
| --- | ------------------- | ----- | --------------------------------------------------------------------------------------- |
| 8   | `product_code`      | text  | `product_code`: `WUP-P-ARPE`.                                                           |
| 9   | `title_id`          | uint  | `title_id`.                                                                             |
| 10  | `version`           | uint  | The title version. Where `title_version` and the TMD disagree, the TMD's.               |
| 11  | `company`           | text  | `company_code`, as the file writes it.                                                  |
| 12  | `names`             | map   | `longname_*` in each language the file fills. See [Names](#names).                      |
| 13  | `publishers`        | map   | `publisher_*` in each language the file fills.                                          |
| 14  | `regions`           | array | The consoles the title runs on, from `region`. See [Regions](#regions).                 |
| 15  | `os_version`        | uint  | `os_version`: the title ID of the system the title runs on.                             |
| 16  | `common_save_size`  | uint  | `common_save_size`: bytes of save data every account shares.                            |
| 17  | `account_save_size` | uint  | `account_save_size`: bytes of save data for each account.                               |
| 18  | `accessories`       | array | The controllers the title supports beyond the GamePad. See [Accessories](#accessories). |

`product_code` is `WUP`, a letter for the kind of release, and four characters ending in the locale. The `game` map's
[`serial`](/specifications/bundle/#game-hints-map) holds the same code. Where the file carries the placeholder
`WUP-P-ABCD`, a producer leaves the key out.

An update's file carries the base title's `title_id`, not its own.

## Names

`names` and `publishers` map a language tag to the text of the element ending in that language. An empty one is left
out.

| Suffix | Tag  | Suffix | Tag       | Suffix | Tag       |
| ------ | ---- | ------ | --------- | ------ | --------- |
| `ja`   | `ja` | `it`   | `it`      | `nl`   | `nl`      |
| `en`   | `en` | `es`   | `es`      | `pt`   | `pt`      |
| `fr`   | `fr` | `zhs`  | `zh-Hans` | `ru`   | `ru`      |
| `de`   | `de` | `ko`   | `ko`      | `zht`  | `zh-Hant` |

## Regions

`regions` lists each region whose bit is set in `region`:

| Bit | Region      |
| --- | ----------- |
| $01 | `japan`     |
| $02 | `usa`       |
| $04 | `europe`    |
| $08 | `australia` |
| $10 | `china`     |
| $20 | `korea`     |
| $40 | `taiwan`    |

A title for every region sets $FFFFFFFF, and its `regions` lists all seven. WiiUBrew marks $08 as no longer used.

## Accessories

| Value                | Element                |
| -------------------- | ---------------------- |
| `balance-board`      | `ext_dev_board`        |
| `classic-controller` | `ext_dev_classic`      |
| `nunchuk`            | `ext_dev_nunchaku`     |
| `pro-controller`     | `ext_dev_urcc`         |
| `usb-keyboard`       | `ext_dev_usb_keyboard` |

Each is listed where its element is 1. `ext_dev_etc` names a device by text of its own, and is not carried.

## The save

A Wii U game keeps its saves in the console's storage, never on its disc. A disc's `save` is an empty array. A title
from the eShop has no disc, and `save` is absent. Neither `meta.xml` nor the TMD says which of the two a title is. A
producer writes `save` as an empty array only where it read the title off a disc, and otherwise leaves it out. Every Wii
U has a clock of its own, so `clock` is always absent.

The console makes save data the size `common_save_size` and `account_save_size` give: one area every account shares, and
one for each account that plays.

## Not carried

- **The ratings, launch settings and the IDs for online services and SpotPass.**
- **The SpotPass storage sizes**, `common_boss_size` and `account_boss_size`.
- **The disc's key and its partition table.**
- **`mastering_date`**, which dates the disc's master rather than the release.

## Example

The North American Mario Kart 8, title ID $000500001010EC00.

```text
{
  0: "wii-u",
  1: [],
  8: "WUP-P-AMKE",
  9: 1407375153097728,
  14: ["usa"],
}
```
