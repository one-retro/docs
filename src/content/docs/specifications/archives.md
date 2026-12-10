---
title: Archives
description:
  How an archive describes a bundle with the archive map, what it keeps in its own catalog instead, and how the map
  lines up with Dublin Core and PREMIS.
---

A bundle carries a save's bytes and what identifies them. An archive keeps more: when the bytes were read and what they
were read off, who played and who dumped them, whether anything changed them, and on what terms others may have them.
The [archive map](/specifications/bundle/#2-archive-map) holds that, on every shape, as the third element of the
bundle's top-level array, after the parts. [Bundle](/specifications/bundle/#2-archive-map) defines each key, and this
page says how an archive uses them.

A producer that is not an archive can ignore all of it. A bundle without the map is complete.

## What the bundle carries, and what the catalog keeps

The map is for what describes the bundle wherever it goes: where its bytes came from, who took part, and the rights in
it. A copy found far from the archive that made it still says all of that.

An archive's own administration stays in its catalog: where an item is shelved, the paperwork of its acquisition, and
who may see a record. The map's `ids` joins the two. The bundle names its entry in the catalog, and the catalog keeps
the bundle's [content hash](/specifications/bundle/#content-hash).

What an archive keeps as files goes in the map too, as [attachments](/specifications/bundle/#attachments): photos of the
item, a scan of its manual, the file a donor sent. None of them is a part. The parts stay what the bundle is, so a save
an archive described has the same parts as one it did not, and a consumer restoring it reads nothing in the map.

## Which bundle to describe

Describe the bundle that stands for what was captured. A cartridge read on its own is a save, and the save carries the
map. A card read whole is a card, and a console read whole is a device.

Most of the map describes only the bundle carrying it, so a card's map does not describe the saves on it. A card's
`alteration` says what happened to the card, and a save's says what happened to that save, so an edited card can hold an
unaltered save. The one exception is `restricted_until`. A restricted card holds back every save on it, and each save
repeats the restriction in a map of its own.

A save that an archive hands out on its own carries a map of its own, with what is true of that save: who played it, and
whether it was edited. Where the card is restricted, the save already carries the restriction, so it still holds once
the save is out. What is true of the card alone, such as its `item`, stays on the card.

A collection's map describes the collection as a whole: one donation, or the saves folder of one person's handheld. Each
entry still describes itself.

## Evidence of time

A bundle can carry several times, and each answers a different question.

| Field                                                        | Answers                                                               |
| ------------------------------------------------------------ | --------------------------------------------------------------------- |
| `played`                                                     | When the game was played to write the bytes, as far as anyone knows.  |
| [`x.1sav.dirent`](/specifications/extensions/x.1sav.dirent/) | When a card's directory says the save was created, or last written.   |
| a file's `modified_at`                                       | When the filesystem says the file holding the bytes was last written. |
| [`taken_at`](/specifications/bundle/#0-header-map)           | When a state or a screenshot was taken.                               |
| `captured_at`                                                | When the bytes were read off the item or out of the file.             |
| [`bundled_at`](/specifications/bundle/#0-header-map)         | When the bundle was assembled.                                        |

A curator works out `played` from the rest and from what a donor remembers. A directory's time and a file's time are
evidence of it, and neither stands in for it. A console clock set wrong moves the first, and copying a file can move the
second.

Most of what an archive knows about the past is approximate. A date known roughly is written as
[EDTF](/specifications/bundle/#dates) text, such as `"1999~"` or `"1998/2001"`, and never as a moment picked to stand
for it.

## Authenticity

Four fields together say how far a bundle is what a game wrote.

- `reads` says how often the capture was repeated. Two reads that agree rule out a loose contact, and one rules out
  nothing.
- `alteration` says whether anything changed the bytes after the game wrote them.
- `credits` names the `editor` who changed them, where someone did.
- `relations` names the bundle an edited or repaired one was `derived-from`, so the bytes as found stay findable.

A producer that cannot vouch for the bytes leaves `alteration` out. That is the honest answer for a save taken from a
site that accepted saves from anyone, and it says something different from `unaltered`.

## Fixity

Every part's `sha256` is a fixity value for its payload, and a decoder checks each one. The header has no value of its
own, and nor does the archive map or an attachment in it. The bundle's content hash covers all of them, and a value
cannot sit inside the bytes it is computed over. An archive keeps each bundle's content hash in its own records, as a
BagIt manifest keeps a file's.

Describing a bundle again changes its content hash, since the map is part of what the bundle says. The new description
names the one it replaces under `derived-from`, so the chain back to the first capture holds. The payloads keep their
`sha256`, so a store that deduplicates payloads keeps one copy of the bytes.

Leaving the map off a save, a state or a screenshot gives back the bundle as it was before anyone described it, with the
content hash it had then, however often the description changes. An archive can key the save on that hash, and each
description of it on the whole bundle's. A card, a device or a collection keeps that hash only while nothing it holds
carries a map of its own. Describing a save on a card changes the save's bytes, and so the card's.

## People and privacy

An archive map names people, and so does much else in a bundle. A save often holds the player's name. A bound payload's
[`bound_to`](/specifications/bundle/#bound-payloads) holds a console's or an account's identifier. An item's
`serial_number` identifies one unit, and often its owner with it.

An archive that hands a save to a player can leave the map off. The save loses its credits, its item and its
attachments, and keeps every byte a consumer restores from. What the save itself holds, such as a player's name, stays,
and taking it out is an edit like any other.

- A producer **SHOULD** credit a person only under a name they agreed to be credited by.
- A producer **SHOULD NOT** keep a directory in a file's name that names a person, such as a home directory.

`restricted_until` is how a donor's terms hold a bundle back. Until then a consumer that makes bundles public keeps it
private, whatever else it does with it. Every bundle inside a restricted one repeats the restriction, so a save split
out of a restricted card is held back too. An archive that restricts a card it has already described writes the
restriction into each save on it as well, and each save's content hash changes with the card's.

## Dublin Core and PREMIS

Non-normative. Where an archive's own records follow
[Dublin Core](https://www.dublincore.org/specifications/dublin-core/dcmi-terms/) or
[PREMIS](https://www.loc.gov/standards/premis/), these are the nearest terms. Neither is needed to read a bundle.

| Field                       | Dublin Core term         | PREMIS 3                                       |
| --------------------------- | ------------------------ | ---------------------------------------------- |
| `ids`                       | `identifier`             | `objectIdentifier`                             |
| `description`               | `description`            |                                                |
| `played`                    | `created`                |                                                |
| `captured_at`               |                          | the `eventDateTime` of a `capture` event       |
| `reads`                     |                          | the `eventOutcome` of a `capture` event        |
| `files`                     | `source`                 | `originalName`, and the original's `fixity`    |
| `item`                      | `source`                 |                                                |
| `alteration`                |                          | a `modification` event, or that there was none |
| `credits`                   | `creator`, `contributor` | an `agent`, by its `linkingAgentRole`          |
| `rights` `statement`        | `rights`                 | `rightsStatement`                              |
| `rights` `holder`           | `rightsHolder`           |                                                |
| `rights` `restricted_until` | `available`              |                                                |
| `relations` `derived-from`  | `source`                 | a `derivation` relationship                    |
| `relations` `replaces`      | `replaces`               |                                                |
| `subjects`                  | `subject`                |                                                |
| `source`                    |                          | `creatingApplication`                          |
| `bundled_at`                |                          | `dateCreatedByApplication`                     |
| a part's `sha256`           |                          | `fixity`                                       |

## An archived memory card

A museum is given a PS1 memory card. It reads the card twice with a card reader, gets the same bytes both times, and
photographs the card front and back. The card is a card bundle, and the map follows its parts:

```text
827539798([
  {
    0: "card",
    1: "psx",
    3: { 0: "cartridge-reader", 2: "x.example.reader" },
    4: { 0: "ps1-mc", 1: 131072 },
    6: 1(1795000000)
  },
  [
    { 0: 0, 1: "bundle", 3: ["BASCUS-94163FF7-S01"], 4: 1, … one save … },
    { 0: 1, 1: "bundle", 3: ["BASLUS-00594"], 4: 2, … another … }
  ],
  {
    0: { "org.example": "2026.14.1" },
    1: "1998/2001~",
    2: 1(1794913200),
    3: 2,
    5: {
      0: { "org.example": "2026.14" },
      1: "Sony",
      2: "SCPH-1020",
      5: "none",
      6: "Label worn at one corner.",
      7: [["card-front.tiff"], ["card-back.tiff"]]
    },
    6: "unaltered",
    7: { "donor": [{ 0: "A. Donor" }], "dumper": [{ 0: "Example Museum" }] },
    8: { 0: "http://rightsstatements.org/vocab/InC-EDU/1.0/", 1: "A. Donor" },
    11: [
      { 0: ["card-back.tiff"], 1: "image/tiff", -1: h'…the back…' },
      { 0: ["card-front.tiff"], 1: "image/tiff", -1: h'…the front…' }
    ]
  }
])
```

The museum's catalog numbers the card `2026.14` and its dump `2026.14.1`. The donor played between 1998 and about 2001.
A PS1 card keeps its data in flash, so `battery` is `none`. The photos are attachments, and `images` lists them front
first, which is the order to show them in. The card's parts are its two saves and nothing else. The map describes the
card alone, its `unaltered` included: nothing changed the card, and whether anything changed a save is that save's to
say. Where the museum knows something of one save, such as who played it, that save's own archive map says so.
