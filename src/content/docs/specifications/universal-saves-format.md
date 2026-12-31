---
title: Universal Saves Format
description: A portable, self-describing CBOR container for retro console save files and everything attached to them.
sidebar:
  label: Overview
  badge:
    text: v0.14
    variant: caution
---

This is version 0.14 of this specification, and it is not yet stabilized. Expect breaking changes; until 1.0 they happen
in place, under the same bundle tag.

## Changelog

Newest first. Nothing in a file says which version wrote it before 1.0, so this list is the only record that the rules
moved. A version covers the format, the [common types](/specifications/common-types/) it leans on, and the
[extension keys](/specifications/extensions/) these specifications own; a key belonging to a producer changes on that
producer's schedule instead.

- **0.14**, 2026-12-29.
  - Breaking: a [Wii save](/specifications/saves/#a-wii-save) names `wii`, and takes one of two forms: the files of the
    title's directory in the console's NAND, or the `data.bin` a console exports to its SD card. A part in the files
    form carries a `path` and no role. An export is one part with the role `sd` and the path the console gives it. A
    save holds one form or the other, and either may sit beside files its game keeps on the SD card. A save whose `game`
    has a `wii` [medium](/specifications/media/wii/) names `wii`. A producer that knows the title ID of a save in the
    files form carries it in that medium.
  - Breaking: a file from a Wii's NAND takes no role. A `save` part of a `wii` save with the role `internal`, which
    earlier versions gave it, is malformed.
  - Breaking: a Wii's `data.bin` is not bound, and one carrying `binding` is malformed. The console signs it, and every
    Wii accepts that signature. Earlier versions called the file bound.
  - Extensions: [`x.1sav.wii`](/specifications/extensions/x.1sav.wii/) carries the permissions of a Wii save's files and
    directories, and its empty directories. [`x.1sav.n64`](/specifications/extensions/x.1sav.n64/#length) counts `0xAA`
    past a chip's end as filler in a Wii Virtual Console title's file, so a producer can make an N64 save from one.
    Media: a `wii` medium also describes a downloaded title.
  - New: a [Triforce](/specifications/saves/#a-triforce-cabinet) arcade game's saves name `mame`. The cabinet's memory
    is one save and each player's card another, and the cabinet with the cards in it is a device. The game's serial is
    the six-character ID Dolphin builds, not the disc header's.
- **0.13**, 2026-12-15.
  - Breaking: a [path](/specifications/bundle/#paths) is a list of segments rather than text joined by `/`, and no
    segment holds `/` or `\`. A consumer writes what a path names inside the folder it chose, and renames or refuses a
    segment its filesystem cannot hold.
  - Breaking: a state's `firmware` is a list of files in order of path rather than a map. Part key 16 is `filename`, on
    an `aux` part or a kind a producer minted, so a save part carrying it is malformed. Box art and the file a bundle
    was read from are attachments in the archive map rather than `aux` parts. The `aux` part a producer carries when it
    cannot tell an N64 cartridge's or a DS card's chip names its file by `filename` rather than `path`. A hash value's
    one-per-algorithm rule covers one file's values.
  - New: the top-level array takes an [archive map](/specifications/bundle/#2-archive-map) as its third element, for
    what an archive records about a bundle. That is when and off what its bytes were read, who took part, whether
    anything altered them, its rights, and the files kept beside it. Its `restricted_until` binds everything the bundle
    holds, and each bundle inside repeats it. A later version may add elements after it, which a decoder round-trips,
    and no bundle's array ends in `null`. See [Archives](/specifications/archives/).
  - New: the `game` map takes a [`medium`](/specifications/media/), what the game's cartridge, card, disc or board is,
    read from its header or its hardware. Each kind of medium has a page and a schema.
  - New: a state takes [`excerpt`](/specifications/states/#rom-excerpts) parts. They hold the few bytes of its ROM that
    its core read and did not keep, such as an HDMA table, up to 16384 bytes in all. Part keys 17 to 19 are an excerpt's
    `offset`, `address` and `requested`.
  - New: a [3DS save](/specifications/saves/#a-3ds-save) names `3ds` or `new-3ds`, and takes one of three forms: the
    files its save archives hold, a game card's save memory as a reader dumps it, or the encrypted files a console keeps
    on its SD card. The files form's parts carry no role and no binding, and each one's path begins with the segment
    `savedata` or `extdata`. The card's is never bound either, and the SD card's files are bound to their console. A
    save holds the first form or the others, never both. Extensions:
    [`x.1sav.3ds`](/specifications/extensions/x.1sav.3ds/) carries what a console needs to rebuild a save's archives.
    Roles: a 3DS game card's save memory is `cartridge`, and what a 3DS keeps on its SD card is `sd`.
- **0.12**, 2026-12-05. New: part key 15, [`aspect`](/specifications/screenshots/#how-it-shows), gives the ratio a
  screenshot shows at, as width over height in lowest terms. Absent means unknown. A consumer stretches the image to it,
  and where it is absent may guess one or show each pixel square. Extensions: `x.1sav.icon` carries the same ratio for
  its frames, as `aspect`, and for its banner, as `banner_aspect`.
- **0.11**, 2026-11-25. Breaking: a DS game card's save names `nds`, and its one `save` part holds the card's save chip
  in address order, as long as the chip, so a decoder rejects any other length. A producer fills a file left short with
  `0xFF`, makes no save from a file holding more than the chip and its padding, and carries a file whose chip it cannot
  tell, or a NAND card's, as an `aux` part. A payload carries no padding a file's tool added, where a producer can tell
  it from the game the card's header names.
- **0.10**, 2026-11-16. Breaking: a decoder checks each part's `sha256` against its payload, and part ids are unique. An
  optional map, text or byte string is never empty, a part's `game` or `source` never equals the header's, and
  `utc_offset` is never 0. A `path` has no empty, `.` or `..` segment and no `/` at either end. A card holds no bare
  save part, a device and a collection hold only `bundle` parts, and every device component has a `role` of its own. A
  `bundle` part names no `content_type` or `binding`, and only it takes part key 12. A `card-image` names no `game`.
  Every part of one card names the same `role`, or none. Cards alone are a card or a collection, never a device, and a
  component may name another system. The schema pins every list the spec owns, and a decoder round-trips a value a later
  version adds to one. A reverse-DNS name in a field that takes only a slug is malformed. A rule on an extension page
  binds producers only, `x.1sav.n64` apart. A ROM is hashed without any header a file format or a copier added. An N64
  cartridge's save names `n64`, and a bundle holds one `cartridge` part at most. A producer that cannot tell a
  cartridge's chip carries its file as an `aux` part. A Controller Pak note is a save on a card, never a part of another
  save, and no part of a save or a state names a card's slot. A card may hold only some of its medium's saves, and a
  file's payload holds its blocks in the order its card chains them. A file that keeps a slot for every pak gives no
  card for an empty one, and a Controller Pak that switches with a button is a card per position. A 64DD disk's save
  names `n64dd`, and holds its RAM area as its one `save` part, with no role. New: part key 14,
  [`bound_to`](/specifications/bundle/#bound-payloads), names what a bound payload is bound to, and a consumer offers it
  to nothing else. Roles: `sysnand` is `internal`, 3DS extdata is `sd`, a Famicom Disk System disk takes `disk-<n>` or
  no role, `ram-cart` is common to every system, and `transfer-pak-<n>` is new. Extensions: `x.1sav.rtc` and its chip
  keys may sit on a part, and the MBC3 anchor is optional. `x.1sav.rtc` may also sit on a device's header, where it
  reads the console's own clock, and new chip keys carry the 64DD drive's
  ([`x.1sav.rtc.n64dd`](/specifications/extensions/x.1sav.rtc.n64dd/)), a Saturn's
  ([`x.1sav.rtc.smpc`](/specifications/extensions/x.1sav.rtc.smpc/)) and an MVS board's
  ([`x.1sav.rtc.upd4990a`](/specifications/extensions/x.1sav.rtc.upd4990a/)). The S-3511A sets its PM bit itself in
  24-hour mode, and its control register may be null. An `x.1sav.dirent` reading is the wall clock the entry records,
  and a Saturn entry's date is `modified_at`. `x.1sav.dirent.gc-mc`'s codes are byte strings, and an offset is never
  `0xFFFFFFFF`. The MBC3's registers and the S-3511A's control register are a byte each. An `x.1sav.icon` with one frame
  has no hold, and every frame of an animated one has one. `taken_with` takes extension keys.
- **0.9**, 2026-11-14. Breaking: an N64 cartridge's save memory sits on a save part with the role `cartridge`, in a
  bundle naming `n64`, wherever that bundle is nested. The part carries
  [`x.1sav.n64`](/specifications/extensions/x.1sav.n64/) naming its chip, and its payload is the chip in normal form. A
  missing key, an unlisted chip, a payload of another length, or the key anywhere else makes a bundle malformed. It is
  the one extension value a decoder checks. Breaking: an N64 ROM is hashed big-endian, and a 64DD disk as its retail
  dump. Breaking: a part is never compressed. Part keys 7 and 8, `encoding` and `size`, are retired, and a part carrying
  either is malformed. A transport that wants a smaller file compresses the whole of it. With nothing compressed, the
  file hash and the content hash became one value, and the spec named only the
  [content hash](/specifications/bundle/#content-hash). New: the 64DD's [disk save](/specifications/saves/#a-64dd-disk),
  under the system `n64dd`, and [`x.1sav.dirent.n64-cpak`](/specifications/extensions/x.1sav.dirent.n64-cpak/). A
  Controller Pak of several banks is one card whose `capacity` counts every bank.
- **0.8**, 2026-11-10. Breaking: a medium addressed only in whole words, such as a serial EEPROM, holds each word
  [most significant byte first](/specifications/bundle/#byte-order), as every order this spec chooses is. Under 0.7 an
  MBC7's or a GBA EEPROM's payload followed the CPU and was low byte first. A payload is the medium's bytes
  [and nothing else](/specifications/bundle/#byte-order): not the other byte lane of a 16-bit bus, and not the padding a
  file adds past the chip. A [`source`](/specifications/bundle/#source-map) can say how far the scale its clock anchors
  are on is from UTC, in new key 8, [`utc_offset`](/specifications/bundle/#the-scale-of-a-clocks-anchor). A decoder that
  does not know the key round-trips it, as it does any integer key a later version assigns.
- **0.7**, 2026-11-03. Breaking: a Neo Geo card's
  [`system_area`](/specifications/memory-cards/#what-splitting-a-card-drops) is its whole 64-byte header block, where it
  was the 16-byte username. A Neo Geo save's `path` is spelled from its NGH and sub-number, and an N64 note's through
  its pak's character table, as [Spelling a name](/specifications/memory-cards/#spelling-a-name-as-path) says. A
  payload's bytes are in the order the console's hardware [addresses them](/specifications/bundle/#byte-order).
- **0.6**, 2026-10-29. Renamed: header key 6 is `bundled_at`, which was `created_at`. Nothing on the wire changes, and
  every bundle stays valid. A decoder that finds anything [malformed](#rejecting-a-malformed-bundle) in a file now
  rejects all of it, and keeps none of the parts it could read.
- **0.5**, 2026-10-23. Breaking: an [`x.1sav.rtc.huc3`](/specifications/extensions/x.1sav.rtc.huc3/) value carries the
  seconds its clock has counted into the minute, in required key 2. It is null where a producer's source does not keep
  them. The HuC-3's day counter is four nybbles, so its reading takes address 0x16 too.
- **0.4**, 2026-10-16. Breaking: a [`source`](/specifications/bundle/#source-map) names the core apart from the app that
  ran it. A core's registry slug moves from `app` to the new `core` key, beside `core_version`. `app` takes its slug
  from the new [Apps registry](/registries/apps/) instead. So an `app` of `"mgba"` written under 0.3 meant the mGBA
  core, and now means an app.
- **0.3**, 2026-09-18. Breaking: shapes are explicit. A bundle names one in required header key 0, and `created_at`
  moved to key 6. Breaking: an [`x.1sav.dirent`](/specifications/extensions/x.1sav.dirent/) time is a reading and an
  optional UTC offset rather than a bare instant, because no console here records the zone its clock was set to.
  Supersedes 0.2, which carried the first of those and was withdrawn before anything depended on it.
- **0.1**, 2026-08-12. First published version.

## Context

A retro save is a bare binary dump with no agreed way to say what game it belongs to, what wrote it, or what else
belongs with it. Every emulator invented its own convention:

- The game is implied by a filename or a per-game directory.
- A clock reading or a completion percentage has nowhere to live beside the bytes.
- Save states and screenshots become sidecar files, named differently by every tool.
- Multi-part media like N64 controller paks or PS1 memory cards each got their own layout.

This document specifies one portable container file, extension `.1saves`, holding typed binary parts plus whatever
identifying context, interpretation and archival description a producer has. Everything but the shape and the parts is
optional: a save that says nothing but its bytes is a valid bundle. It is for moving saves around, not for an emulator
to read in place.

The encoding is CBOR ([RFC 8949](https://datatracker.ietf.org/doc/html/rfc8949)), which keeps bytes as bytes and has a
defined [deterministic form](https://datatracker.ietf.org/doc/html/rfc8949#name-deterministically-encoded-c).

## Format Overview

- **Extension**: `.1saves`
- **MIME**: `application/vnd.1saves+cbor`
- **Framing**: the whole file is a single CBOR value: the array envelope wrapped in one application CBOR tag. There are
  no non-CBOR bytes, so any conforming CBOR reader can walk the structure even without knowing the application tag.

  ```text
  [0..5]   0xDA 0x31 0x53 0x41 0x56  bundle tag #827539798, ASCII "1SAV" from byte 1
  [5..]    CBOR array envelope
  ```

  - The envelope CBOR tag is `827539798` (`0x31534156`), whose 5-byte encoding is the file magic: `1SAV` in a hex dump,
    starting at byte 1. Byte 0 is the tag's head byte `0xDA`. Reading as ASCII magic follows
    [RFC 9277](https://datatracker.ietf.org/doc/rfc9277/), except that this format omits the self-describe tag #55799
    that convention puts in front, so the magic sits at byte 0. A bundle never carries #55799.
  - From 1.0, the major version lives in the tag number. A breaking format then uses a different tag, so an old decoder
    rejects a new-major file on its own, with no separate version field to check. Before 1.0 the tag stays, and the
    [changelog](#changelog) is the record of each break.
  - Additive changes happen _inside_ the bundle, as new optional integer keys in the header or part maps, or as new
    optional elements at the end of the top-level array; see [Additive integer keys](#additive-integer-keys).
  - The only other tags the format defines are tag 1 on an epoch field and the
    [hash value](/specifications/common-types/hash-value/) tags: on a part's `sha256`, in `rom_hashes`, and in
    `taken_with`'s `firmware`. What sits under an [extension key](#extensions) may carry any tag.

- **Determinism**: RFC 8949 section 4.2, with no deviations from it. Definite-length items, preferred serialization for
  every head (so integer map keys and floats both encode shortest), map keys sorted bytewise on their encodings, no
  duplicate keys. A generic deterministic-CBOR validator accepts a conforming bundle as-is, with no exceptions to
  unteach it.

  Five further rules sit on top, and a generic validator will not check them. Text is in NFC. Parts are sorted by
  strictly ascending `id`. Every list of one file's [hash values](/specifications/common-types/hash-value/) follows that
  page's ordering rule. A list of entries keyed by [path](/specifications/bundle/#paths) is in ascending order of path,
  with no path repeated. An [archive map](/specifications/bundle/#2-archive-map)'s `subjects`, and each list in its
  `relations`, are in ascending order with nothing repeated. What deterministic encoding does not settle at all is a
  data model that can say one thing two ways; see [One encoding per bundle](#one-encoding-per-bundle).

  Deterministic encoding covers every byte of a bundle, extension values included. The further rules and the next
  section stop at an extension key: what sits under one is its owner's to spell.

### Semantics, not bytes

What a bundle preserves is what the hardware reads, not the bytes it was read from. Two dumps of one card that differ
only where nothing looks are the same save, and a bundle written from either says the same thing.

That is why so much of this format declines to carry what it could. Block positions are
[not stored](/specifications/memory-cards/#why-there-are-no-block-positions), because the number is wrong the moment the
save lands on another card. Block counts are not stored, because the payload's length and the format's block size
already give them. A writer [regenerates](/specifications/memory-cards/#what-a-writer-regenerates) every chain, table,
mirror and checksum rather than reading them back, and `capacity` counts the data area rather than the length of a dump.
None of those is a space optimisation. Each is a field that could disagree with the bytes, removed so that it cannot.

A producer that wants the original file kept anyway keeps it beside the parts. A whole card goes in a
[`card-image`](/specifications/bundle/#part-kinds) part. Any other file goes in the
[archive map](/specifications/bundle/#2-archive-map) as an [attachment](/specifications/bundle/#attachments), with its
filename and `content_type`. That is archival, riding alongside, and a consumer that rebuilds from the parts never has
to consult it. A producer that keeps only a record of the file names it, its length and its hash values in the archive
map's [`files`](/specifications/bundle/#files).

Where bytes are carried verbatim, it is because nothing has decoded them and so nobody can say which of them are read.
[`dirent`](/specifications/bundle/#part-map) and [`system_area`](/specifications/bundle/#card-map) are that case, not
exceptions to this rule: the format holds them whole precisely because it cannot tell what inside them matters.

### One encoding per bundle

A bundle's [content hash](/specifications/bundle/#content-hash) is the identifier a store keys on and the value a
[`bundle` part](/specifications/bundle/#nested-bundles) carries. So it has to be a function of what the bundle says, not
of how a producer chose to say it. Deterministic encoding gets most of the way: it fixes how a given value is written.
What it cannot fix is a format that offers two ways to say the same thing.

So this one offers one, everywhere:

- **Nothing is absence.** An optional field has exactly one encoding of empty, and that is not being there. An empty
  map, array, text string or byte string in an optional field is malformed: an empty `game`, `source`, `taken_with`,
  `description` or `dirent`, for instance. A `parts` array is never empty. A payload is not optional, so a payload of no
  bytes is a payload.
- **A default is absence.** Where a field has a default, the default is written by leaving the key out, and spelling it
  out is malformed. A part's [`kind`](/specifications/bundle/#part-kinds) means `save` when absent, its
  [`role`](/specifications/bundle/#part-map) means `primary`, and its [`path`](/specifications/bundle/#part-map) means
  the role is the whole address. A part's `game` or `source` that equals the header's is a default spelled out too.
- **One type per value.** A field that could take an integer or a float takes the integer, because
  [RFC 8949 section 4.2.2](https://datatracker.ietf.org/doc/html/rfc8949#name-additional-deterministic-en) declines to
  choose between them. Every epoch field here is whole seconds.

Each is a rule a producer follows and a decoder enforces. Breaking one is malformed rather than merely unusual, because
a consumer that accepted both spellings would compute two content hashes for one save.

### Byte order

Wherever this spec chooses the order of a value's bytes, it is most significant byte first, network order. A
[`crc32`](/specifications/common-types/hash-value/) value is in that order, and so is each word of a medium addressed
only in whole words, such as a serial EEPROM. CBOR's own integers already are.

Bytes a console addresses one at a time are not the spec's to order. They keep the order the hardware addresses them in,
whatever numbers a game has written into them. [Byte order](/specifications/bundle/#byte-order) says how that applies to
a payload.

### Rejecting a malformed bundle

A bundle is malformed when anything in it breaks a rule of this specification, at any depth. A card holding one
malformed save is a malformed card, however sound its other saves are.

- A decoder that finds anything malformed **MUST** reject the whole file, the outermost bundle included.
- It **MUST NOT** keep the parts it could read and drop the one it could not.

Whatever it kept would be a bundle its producer never wrote, still under that producer's `source`.

What a decoder does not recognise is not malformed. An integer key from a later version is round-tripped, as the
sections below say, and so is a [slug](/specifications/common-types/slug/) a later version adds to a list this spec
owns: a shape, a card `format`, a `binding`. So is an element a later version adds to the
[top-level array](/specifications/bundle/#top-level-cbor-document). A [kind](/specifications/bundle/#part-kinds) the
decoder does not know is read as `aux`. Three things look like a later version's and are malformed instead: a
[retired key](#additive-integer-keys), a hash value under a tag its [page](/specifications/common-types/hash-value/)
does not list, and a chip [`x.1sav.n64`](/specifications/extensions/x.1sav.n64/) does not list.

Every extension value is round-tripped too, whatever it holds and wherever it sits. A page that defines a key states
rules for the producer that carries it. Apart from `x.1sav.n64`, which says how long a payload is, a bundle that breaks
one of those rules is not malformed, and the format never looks inside a value. A [medium](/specifications/media/)'s
keys from 8 up are held the same way. The page for its kind binds the producer, and a bundle that breaks it is not
malformed.

### Additive integer keys

Integer keys belong to this specification, in every map it defines. Text keys belong to producers; that is the
[extension](#extensions) mechanism, and the two never meet.

So a decoder that meets an integer key it does not recognize **MUST** ignore it and round-trip it unchanged. There is
only one thing an unfamiliar integer key can be: a field a later version assigned after this decoder shipped.

A later version assigns the next free key in whatever map needs it. Where a later version needs a whole new section of
the bundle, it adds an element at the end of the top-level array instead. Every element after the parts is optional, and
a decoder that meets one past those it knows **MUST** round-trip it unchanged, as it does an unfamiliar key. Before 1.0,
a change that cannot be expressed either way happens in place and the changelog says so. From 1.0 it takes a new bundle
tag and a new major version, which old decoders reject on the tag alone.

A retired key is never free again, and the rule above does not cover it:

- Part keys 7 and 8 are retired. A part carrying either is malformed.

### Names

Wherever this format names a category, the field says which of three kinds of name it holds, and there is nothing more
to it than that.

- **Free-form text**, where the value is a human's to write: a `description`, a `rom_filename`.
- **A [slug](/specifications/common-types/slug/)**, where the value comes from a list this spec or a registry keeps: a
  `system`, a card `format`, a `role`, a `device_kind`. A producer takes a name from the list rather than inventing one,
  and the list grows by a PR.
- **A [reverse-DNS name](/specifications/common-types/reverse-dns-name/)**, where the value is the producer's own to
  mint with nobody to ask: an extension key, or a part's `kind` it invented.

A source's `app`, `core` and `platform` take either of the last two: a registry's slug where the software is listed, and
otherwise a name its owner minted.

The two named types are normative and their pages carry the rules, including what a consumer does with a name it has
never seen. Each field in [Bundle](/specifications/bundle/) says which kind it holds.

## Shapes

[`shape`](/specifications/bundle/#0-header-map) names one of six, and each has a document that defines what its parts
mean:

| Shape                                        | The bundle is                     | Its parts are                                           |
| -------------------------------------------- | --------------------------------- | ------------------------------------------------------- |
| [`save`](/specifications/saves/)             | one game's in-game save           | the regions or files that save is made of               |
| [`state`](/specifications/states/)           | one save state                    | the core's data, its screenshot, what the emulator kept |
| [`screenshot`](/specifications/screenshots/) | one image of a game's screen      | the image                                               |
| [`card`](/specifications/cards/)             | one memory card                   | one `bundle` part per save, and the card's own          |
| [`device`](/specifications/device/)          | one console's storage, read whole | one `bundle` part per component, each with a `role`     |
| [`collection`](/specifications/collections/) | several bundles in one file       | one `bundle` part per entry, any shape but a collection |

A decoder reads `shape` rather than inferring it from what the header happens to carry. The vocabulary is spec-owned,
and a later version assigns a new one with a document to go with it.

A shape is a [slug](/specifications/common-types/slug/) and follows that page's rules, which is what keeps a new one
additive. A decoder meeting a shape it does not know **MUST** parse the bundle and round-trip it unchanged, exactly as
it does for an integer key a later version assigned. It **MUST NOT** guess what the shape means. It **MUST** decline any
operation that depends on knowing: walking the parts, restoring a save, rebuilding a card. Refusing to act on a bundle
is not the same as rejecting it, and only the second loses the bytes.

The schema is the narrower of the two on purpose. It pins the six shapes this version defines, and every other list this
spec owns, so validating against it says "this is a conforming 0.14 bundle" rather than "some decoder can read this".
[Additive integer keys](#additive-integer-keys) describes the same asymmetry.

A bundle names its shape and a decoder reads it; what the parts then mean is that shape's document, and
[Bundle](/specifications/bundle/) is where every field those documents refer to is defined.

## Extensions

The spec owns the integer-keyed namespace of every map it defines. Everything else attaches through **extension keys**:
map entries whose key is a text string in [reverse-DNS form](/specifications/common-types/reverse-dns-name/)
(`x.1sav.rtc`, `com.1retro.forge`). This is how a clock reading, parser-extracted gameplay tags, emulator-native
structures and third-party annotations ride along, without the spec needing to know anything about them.

The [header](/specifications/bundle/#0-header-map), a [`Part`](/specifications/bundle/#part-map), the
[`game`](/specifications/bundle/#game-hints-map) map either one carries, and a state's
[`taken_with`](/specifications/bundle/#taken_with-map) all take them, flat, alongside their integer keys. Those are the
maps whose keys this spec numbers. `taken_with`'s `firmware` and `options` are keyed by a core's own names instead, and
take no extension keys. The rules:

- An extension key **MUST** be a well-formed reverse-DNS name, and there is no unnamespaced alternative. A producer with
  no domain to reverse takes a name in the [`x` tree](/specifications/common-types/reverse-dns-name/#the-x-tree). The
  namespace is the whole of what stops two producers meaning different things by one key.
- **What sits under the key is entirely the producer's.** Any CBOR value of any shape: a map, a text string, a byte
  string, a number. Apart from [`x.1sav.n64`](/specifications/extensions/x.1sav.n64/), which fixes how long the payload
  beside it is, the spec never looks inside one or imposes anything on it. The rule that integer keys belong to the spec
  stops at the key.
- Decoders **MUST** round-trip an unknown extension key unchanged, value included.
- The integer namespace belongs to the spec, so an integer key is never an extension. Unknown ones are handled by
  [Additive integer keys](#additive-integer-keys).
- A field that becomes first-class moves from an extension key to an integer key in a later version.

A producer with several fields to attach SHOULD put a map under one key rather than take a key each. The name is a
namespace, not a field label, so paying for it once buys single-byte integer keys inside a space nobody else can reach:

```text
"com.1retro.forge": { 0: "ff7", 1: { 0: "Aeris", 1: 42 } }
```

Whether a key is [listed](/specifications/extensions/) is a social matter and not a structural one. A catalogued key and
one a producer invented this morning are the same thing on the wire, and no decoder can tell them apart. The catalogue
exists so a producer finds an existing key instead of inventing one that overlaps.

## Out of scope of this specification

The spec deliberately does _not_ cover:

- **Encryption.** The bundle is plaintext CBOR. Confidentiality is the transport's responsibility (TLS) or a separate
  envelope. Unbinding a [bound payload](/specifications/bundle/#bound-payloads) is out too: decryption, where it is even
  possible, needs keys this format does not carry.
- **Compression.** The format defines none, for a whole bundle or for a part. A transport that wants a smaller file
  compresses the file it carries, and hands a decoder the bundle as it was.
- **Authentication / signing.** No signatures inside the bundle. If signed bundles are ever needed, they belong in a new
  outer CBOR tag that wraps this one.
- **On-disk canonicalization for emulator save directories.** Devices that natively read `.sav` / `.srm` continue to do
  so; the bundle is for transport and archival, not for in-place emulator consumption.
- **Per-part deduplication across bundles.** Two bundles that share an identical part each carry a full copy.
  Deduplication, if you want it, is a storage-layer concern that works from each part's `sha256`.
- **Migration from any specific legacy save layout.** How a producer or consumer chooses to coexist with raw
  `.sav`/`.srm`/emulator-native formats is a deployment concern, not part of the format.
