---
title: 3ds
description: A Nintendo 3DS title's codes, names, regions and save size, and the card it ships on.
slug: specifications/media/3ds
---

**Systems:** `3ds`, `new-3ds` · **Read from:** the NCSD and NCCH headers, the ExHeader, the SMDH, the card · **Status:**
normative schema, optional to carry

A 3DS game card image starts with an [NCSD](https://www.3dbrew.org/wiki/NCSD) header, which describes the card. Its
first partition is an [NCCH](https://www.3dbrew.org/wiki/NCCH), whose header names the title, followed by the
[ExHeader](https://www.3dbrew.org/wiki/NCCH/Extended_Header) and an icon file, the
[SMDH](https://www.3dbrew.org/wiki/SMDH). All are little-endian. A title from the eShop has the NCCH and what follows
it, and no card.

The NCSD and NCCH headers are plain. The ExHeader and the SMDH are encrypted with keys the console holds. A producer
needs the content decrypted to read `names`, `publishers`, `regions`, `save_size`, `extdata_id` and some of `new_3ds`.
They are still facts about the release.

## Schema

```cddl file=./3ds.cddl

```

## Keys

| Key | Name            | Type  | Notes                                                                             |
| --- | --------------- | ----- | --------------------------------------------------------------------------------- |
| 8   | `product_code`  | text  | The product code at $150 of the NCCH header: `CTR-P-AJRE`.                        |
| 9   | `title_id`      | uint  | The program ID at $118 of the NCCH header.                                        |
| 10  | `maker`         | text  | The maker code at $110 of the NCCH header: `01` for Nintendo.                     |
| 11  | `version`       | uint  | The title version at $310 of the NCSD's card info.                                |
| 12  | `card_revision` | uint  | The card revision at $312 of the NCSD's card info.                                |
| 13  | `names`         | map   | The SMDH's short title in each language it fills. See [Names](#names).            |
| 14  | `publishers`    | map   | The SMDH's publisher in each language it fills.                                   |
| 15  | `regions`       | array | The consoles the title runs on, from $2018 of the SMDH. See [Regions](#regions).  |
| 16  | `card`          | text  | `card1` or `card2`: which kind of card, from the NCSD. See [The save](#the-save). |
| 17  | `save_size`     | uint  | The save data size at $1C0 of the ExHeader, in bytes.                             |
| 18  | `extdata_id`    | uint  | The extdata ID at $230 of the ExHeader.                                           |
| 19  | `new_3ds`       | text  | `enhanced` or `exclusive`. See [New 3DS](#new-3ds).                               |

`product_code` is what [3dbrew](https://www.3dbrew.org/wiki/Serials) calls a serial: `CTR` or `KTR`, a letter for the
kind of release, and four characters for the type, the title and the region. The `game` map's
[`serial`](/specifications/bundle/#game-hints-map) holds the same code. A producer reads it from the first partition.
The others carry a generic `CTR-P-CTAP`.

`version` is the title's. The two bytes at $112 of the NCCH header are the NCCH format's version, not the title's.

`extdata_id` names the extra data a game keeps on the SD card beside its save. It is present only where bit 1 of $24F is
clear. Where the bit is set, the same bytes list save data IDs the title can open instead.

## Names

`names` and `publishers` map a language tag to the text in that slot of the SMDH, decoded from UTF-16. A slot left empty
is left out.

| Slot | Tag  | Slot | Tag       | Slot | Tag       |
| ---- | ---- | ---- | --------- | ---- | --------- |
| 0    | `ja` | 4    | `it`      | 8    | `nl`      |
| 1    | `en` | 5    | `es`      | 9    | `pt`      |
| 2    | `fr` | 6    | `zh-Hans` | 10   | `ru`      |
| 3    | `de` | 7    | `ko`      | 11   | `zh-Hant` |

## Regions

`regions` lists each region whose bit is set at $2018 of the SMDH:

| Bit | Region      |
| --- | ----------- |
| $01 | `japan`     |
| $02 | `usa`       |
| $04 | `europe`    |
| $08 | `australia` |
| $10 | `china`     |
| $20 | `korea`     |
| $40 | `taiwan`    |

A region-free title sets $7FFFFFFF, and its `regions` lists all seven.

## New 3DS

`new_3ds` is `exclusive` for a title that runs only on a New 3DS. The `game` map's `system` is then `new-3ds`. Such a
title has a product code beginning `KTR`, content platform 2 at $18C of the NCCH header, and flag $1000 in the SMDH. A
producer writes `exclusive` where each of the three it can read says so. Where they disagree, it leaves `new_3ds` out.

`new_3ds` is `enhanced` for a title that runs on both and asks a New 3DS for more. Its ExHeader's byte
$20C asks for the faster clock or the L2 cache, or its byte $20D asks for more memory. A producer leaves the key out for
a title that does neither.

## The save

$18D of the NCSD gives the kind of card. A `card1` card keeps its save on a flash chip of its own. A `card2` card keeps
it in a writable area of its ROM chip, which $200
of the card info locates.

`save` lists that memory. A `card1` card's chip holds 128 KiB, 512 KiB or 1 MiB, a `flash` entry. No header says which:
a producer reads the chip's JEDEC ID, or looks the game up. $18B of the NCSD names the chip, or $18F on a card built
with SDK 2: 1 for flash, 2 for none. A `card1` card whose NCSD reads 2 there has an empty `save`.

That byte says nothing of a `card2` card, since makerom writes 2 on every one. No header gives the type or the size of a
`card2` card's writable area. A producer that has only the headers leaves `save` out for a `card2` card. A title from
the eShop has no card, and `save` is absent.

`save_size` is the size of the save's file system, which the console creates. The chip is larger than that, since what
it holds is encrypted and spread to level its wear. Neither size follows from the other.

Every 3DS has a clock of its own, and no card has one, so `clock` is always absent.

## Not carried

- **The card's chip IDs and the NCSD's initial data**, which belong to one card.
- **The signatures, keys, partition tables and hashes.**
- **The SMDH's ratings, its long titles and its StreetPass and match-making IDs.**
- **The system version a card bundles as an update.**

## Example

A card Nintendo published that keeps its save on a 1 MiB flash chip. The values are illustrative.

```text
{
  0: "3ds",
  1: [{ 0: "flash", 1: 1048576 }],
  10: "01",
  16: "card1",
}
```
