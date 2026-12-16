---
title: switch
description: A Nintendo Switch title's ID, versions, names and the save data the console makes for it.
slug: specifications/media/switch
---

**Systems:** `switch` · **Read from:** the CNMT and the NACP inside the title's content · **Status:** normative schema,
optional to carry

A Switch game card holds a title's content, as an eShop download does. Its own header names nothing about the game. The
title is described inside its content, which the console's keys decrypt. The [CNMT](https://switchbrew.org/wiki/CNMT)
gives its ID, its version and the system it needs. The [NACP](https://switchbrew.org/wiki/NACP) gives its names and the
save data the console makes for it. A producer needs the content decrypted to read any of them. They are still facts
about the release. All are little-endian.

## Schema

```cddl file=./switch.cddl

```

## Keys

| Key | Name              | Type | Notes                                                                |
| --- | ----------------- | ---- | -------------------------------------------------------------------- |
| 8   | `title_id`        | uint | The application's ID, from the CNMT.                                 |
| 9   | `version`         | uint | The title version, from the CNMT.                                    |
| 10  | `display_version` | text | The version the console shows, at $3060 of the NACP: `1.0.2`.        |
| 11  | `names`           | map  | The NACP's name in each language it fills. See [Names](#names).      |
| 12  | `publishers`      | map  | The NACP's publisher in each language it fills.                      |
| 13  | `save_owner_id`   | uint | Whose save data the title uses, at $3078 of the NACP.                |
| 14  | `account`         | text | Whether the title needs a user account. See [The save](#the-save).   |
| 15  | `user_save`       | map  | The save data each user account gets. See [The save](#the-save).     |
| 16  | `device_save`     | map  | The save data the console gets, shared by every account.             |
| 17  | `required_system` | uint | The lowest system version the title runs on, as the CNMT encodes it. |

The Switch has no product code in any header. The `HAC-P-` code is printed on the label, and goes in the `game` map's
[`serial`](/specifications/bundle/#game-hints-map) where a producer has it.

`save_owner_id` is usually `title_id`. It differs where titles share save data, and then names the title whose save data
this one opens.

## Names

`names` and `publishers` map a language tag to the text in that slot of the NACP. A slot left empty is left out.

| Slot | Tag     | Slot | Tag      | Slot | Tag     | Slot | Tag       |
| ---- | ------- | ---- | -------- | ---- | ------- | ---- | --------- |
| 0    | `en-US` | 4    | `de`     | 8    | `nl`    | 12   | `ko`      |
| 1    | `en-GB` | 5    | `es-419` | 9    | `fr-CA` | 13   | `zh-Hant` |
| 2    | `ja`    | 6    | `es`     | 10   | `pt`    | 14   | `zh-Hans` |
| 3    | `fr`    | 7    | `it`     | 11   | `ru`    | 15   | `pt-BR`   |

From system version 21.0.0, the byte at $3215 of the NACP says how the slots are kept. Where it reads 1, they are
Deflate-compressed. 21.0.0 also adds slots 16 and 17, for Polish and Thai, which only a compressed area has room for.
The byte is 0 in every earlier NACP. A producer reads the slots only where it reads 0. A producer leaves `names` and
`publishers` out where the slots are compressed.

## The save

A Switch game card keeps no save. Its header's backup area is always $FFFFFFFF. A card's `save` is an empty array. A
title from the eShop has no card, and `save` is absent. Neither the CNMT nor the NACP says which of the two a title is.
A producer writes `save` as an empty array only where it read the title off a card, and otherwise leaves it out.

The console keeps a title's save data itself, and makes it the size the NACP gives:

- `account` is `none`, `required` or `required-with-nsa`, from $3025 of the NACP. `required-with-nsa` is switchbrew's
  RequiredWithNetworkServiceAccountAvailable. A title that needs an account keeps save data for each one.
- `user_save` is the save data each account gets. `size` and `journal` come from $3080 and $3088. `size_max` and
  `journal_max`, the most a game can extend them to, come from $3148 and $3150.
- `device_save` is the save data the console gets, from $3090, $3098, $3158 and $3160.

Where the NACP gives the size of user or device save data as 0, the title has none, and a producer leaves its key out.
`size_max` and `journal_max` are left out where they read 0. A save can grow past `size` toward `size_max`. A writer
that rebuilds the save data makes it as large as the save it holds.

Every Switch has a clock of its own, and no card has one, so `clock` is always absent.

## Not carried

- **The card's package ID and initial data**, which belong to one card.
- **The card's capacity**, which switchbrew gives in nominal gigabytes rather than bytes.
- **The NACP's ratings, its BCAT, cache and temporary storage sizes, and its screenshot and video settings.**
- **The keys, signatures and hashes.**

## Example

The Legend of Zelda: Breath of the Wild on its game card, title ID $01007EF00011E000, as first released.

```text
{
  0: "switch",
  1: [],
  8: 72197163296350208,
  9: 0,
  10: "1.0.0",
  13: 72197163296350208,
  14: "required",
}
```
