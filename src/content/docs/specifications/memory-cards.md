---
title: Memory Cards
description:
  What a writer has to regenerate to put saves back on a memory card, the per-format facts it needs, and worked examples
  of real cards.
---

[Cards](/specifications/cards/) says how a card is represented. The card is a bundle of `shape` `"card"`, and its `card`
map holds the card's own properties. Each save is a `bundle` part carrying that save's directory entry. This page is the
other half, the part that is specific to real hardware. What a writer has to regenerate. What each format fixes. What
splitting costs, worked through on actual cards.

That representation is enough to write the saves back onto a card of the same kind. It is not enough to reproduce the
original card byte for byte, and it is not meant to be. A producer that wants byte-exact fidelity keeps a
[`card-image`](/specifications/bundle/#part-kinds) part alongside the split saves.

## Per-format facts

`format` fixes two numbers, both in bytes: the length of a `dirent`, and the size of a block.

| Format       | `dirent` | Block | Notes                                                                                                                                                                                                                                                               |
| ------------ | -------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ps1-mc`     | 128      | 8192  | The 128 is one directory frame, and a block is 64 of them.                                                                                                                                                                                                          |
| `ps2-mc`     | 512      | 1024  | One entry for the save's directory, one per file inside it. A block is a cluster of two 512-byte pages.                                                                                                                                                             |
| `n64-cpak`   | 32       | 256   | The pak's own word for a block is a page. A pak of several banks is one filesystem whose notes can span banks, so its `capacity` is 32768 times its bank count. Its ID block records that count, and a writer sets it from `capacity`.                              |
| `gc-mc`      | 64       | 8192  |                                                                                                                                                                                                                                                                     |
| `vmu`        | 32       | 512   |                                                                                                                                                                                                                                                                     |
| `neogeo-mc`  | 4        | 64    | Cards run from 2 KiB to 16 KiB and every one of them uses the same block. A Neo Geo CD takes no card: it keeps an 8 KiB one in the console.                                                                                                                         |
| `saturn-bup` | 30       | 64    | The entry sits at the head of the save's own first block rather than in a directory region, and the block list that follows it is the writer's. The 64 is the console's internal memory. A backup cartridge's block is larger, and this table does not give it yet. |

The names are the ones already in circulation for these layouts, not system slugs with a suffix. That is why `ps1-mc`
says `ps1` where the [registry](/registries/systems/) says `psx`, and why `vmu` carries no system at all. Reading a
system out of one of these names is a mistake; that is what [`system`](/specifications/bundle/#0-header-map) is for.

The table covers the formats this spec has rebuild rules for, not every backup medium ever built. PC Engine internal
backup RAM, a Famicom Disk System disk, a WonderSwan's internal EEPROM and several others have no entry yet. Adding one
means documenting its `dirent` length and its rebuild rules alongside the name.

A large N64 pak is one of two kinds. libultra switches a pak's banks itself, by writing a bank's number to the pak at
0x8000, and a pak built for that is the one the table describes: bank 0 holds the ID block, an index page for every bank
and the directory, and a note runs on from one bank into the next. Most large third-party paks switch with a button or a
dial on the pak instead, and show the console one ordinary 32 KiB pak at a time, each with a filesystem of its own. Each
position is then a pak of one bank to the console, and a card of its own here. A dump of every position is a
[collection](/specifications/collections/) of those cards, each part's `slot` the position it was read from. The ID
block tells the two kinds apart: a banked pak's records how many banks it has, and each position of a switched pak
records one.

ares keeps a banked pak in one file, bank 0 first, and takes paks of 1, 4, 16 or 62 banks. N64FlashcartMenu dumps a
physical pak's banks to one file the same way. MiSTer's N64 core, mupen64plus, Project64 and gopher64 keep 32 KiB a pak,
and ignore a write that switches banks.

## Capacity and out-of-band bytes

[`capacity`](/specifications/bundle/#card-map) is the size of the card's data area: every byte the console can address
on it, the blocks the filesystem keeps for itself included. It is the figure the card is sold under, and it does not
move when the card fills up.

It is not the room a save has. Every format here spends part of its data area on a header, a directory and a FAT, and
some spend a great deal more. A VMU addresses 256 blocks and hands saves 200 of them. A GameCube Memory Card 59 has 64
blocks and is named for the 59 that survive its header, its directory and its block allocation table, the last two
mirrored. `capacity` on those two is 131072 and 524288, the whole area in both cases. What actually fits is that number
minus what the format reserves, which is a rebuild rule rather than a field: a writer allocating blocks has to know it,
and nothing else does.

It is not necessarily the length of a dump either, because some media carry an out-of-band area that is invisible to the
filesystem. PS2 is the case that bites. An 8 MB PS2 card holds 8388608 bytes of data, and a raw dump from a hardware
reader is 8650752 bytes, because every 512-byte page carries 16 further bytes of spare area holding ECC. So `capacity`
on a PS2 card is 8388608, and a byte-exact [`card-image`](/specifications/bundle/#part-kinds) part of the same card is
8650752 bytes, and the two are _supposed_ to disagree. Read the image's length off its own payload; never derive it from
`capacity`.

The split follows what a writer does. ECC is regenerated on write, like every other structural field below, so a save's
payload never carries it and `capacity` never counts it. A `card-image` keeps it, because keeping the card byte for byte
is the only reason that part exists.

- A writer **MUST NOT** write a `card-image` onto a medium with a smaller `capacity` than its card's.

A 2 KiB Neo Geo card shows what goes wrong, because it wraps every address past its end back to its start. An 8 KiB
card's header still promises room past that line. Once the first 2 KiB fill, the BIOS places the next save there, and it
lands on the header.

## Why there are no block positions

Because no console addresses a save by block, and every tool that moves saves between cards throws that field away:

- The PS1 memory card format specifies that a `.mcs` importer parse the filename and the filesize "while other fields
  should be ignored", reconstructing the rest against the destination card.
- Dreamcast's `.dci` specification says outright that "the 'location of first block' field should be ignored when
  reading".
- MPKEdit writes `0xCAFE` over the start-page field when it exports an N64 `.note`, and uses that as the file's type
  magic.
- Dolphin overwrites a `.gci`'s stored first block on every load, allocating fresh blocks at the destination.

Consoles open saves by name and identifier instead: `bu00:BASLUS-XXXXX` on PS1, gamecode plus makercode plus filename on
GameCube, company and game code plus note name on N64, NGH plus sub-number on Neo Geo. Block placement is an allocator's
business, so recording it would preserve a number that is wrong the moment the save lands anywhere else.

Block _counts_ are a different thing, and they are still not stored, because they are derivable. Each file's payload is
the file as its entry records it. On most formats a file fills whole blocks, so a save's block count is the sum of its
files' payloads divided by the format's [block size](#per-format-facts). A PS2 file is the exception: its payload is the
file's exact length, and a writer allocates whole 1024-byte clusters for it. A count for a Saturn backup cartridge
cannot be derived yet, since the table gives the block size of the console's internal memory alone.

A file's payload holds its blocks in the order the format chains them, starting at its first block. An N64 note's pages
follow the pak's index table from the entry's start page, and a PS1 file's blocks follow its directory frames.

- A producer **MUST** put a file's blocks in its payload in the order its card chains them.

## What a writer regenerates

Everything structural: block chains, the FAT or BAT and its mirrors, every checksum, the header block, directory
ordering, and ECC where the medium has it. A writer builds them for the medium it writes to, whatever `capacity` the
saves' card had. `dirent` plus the payload is sufficient input for every format here, which is what `.mcs`, `.psu`,
`.note` and `.gci` each demonstrate in production, since none of them carries more than that. A
[`system` part](/specifications/cards/#system-entries) is rebuilt the same way as a save, from its `dirent` and its
payload, at the place its `path` names.

Three cases need more:

- **Saturn** stores its own block chain inside the save's first block, so a writer rewrites those numbers rather than
  treating the payload as opaque. It is the only format here where that is true. The `dirent` ahead of that chain is not
  affected. Every field in it — name, language, comment, date, length — is the same wherever the save sits. So it is
  carried verbatim like any other format's, and only the chain is rebuilt.
- **GameCube** saves for Phantasy Star Online and F-Zero GX embed the destination card's flash serial and a CRC32 over
  it, and the game rejects a save whose serial does not match. A writer re-signs them, as Dolphin does on every copy.
- **Dreamcast** mini-games must start at block 0 and stay contiguous, because they execute in place from flash. The
  dirent's type byte distinguishes them (`0xCC` for a mini-game, `0x33` for data), so a writer can tell without
  understanding the payload.

## What splitting a card drops

[`system_area`](/specifications/bundle/#card-map) is what a writer needs to rebuild a card's own identity rather than
only its contents. It holds an N64 controller pak's 32-byte label, a Neo Geo card's 64-byte header block, or a Dreamcast
VMU's custom colour and icon shape. None of it belongs to any save, so splitting a card would otherwise drop it, and
keeping it would otherwise mean keeping a whole `card-image` for a few dozen bytes.

The Neo Geo header carries the cardholder's username and whether one is set. It also carries the region of the console
that formatted the card, at `0x30`. It holds structural fields too, which a writer rebuilds in place.

- A writer **MUST** regenerate a Neo Geo header's card size, both FAT checksums and its `NEO-GEO` magic.

The size is the field that bites. One copied from a larger card promises room the medium does not have, as
[capacity](#capacity-and-out-of-band-bytes) shows.

Whole files and directories that belong to no game are not `system_area` either. They are entries in the card's
filesystem rather than bytes at a fixed place, and they travel as [`system` parts](#entries-belonging-to-no-game).

What neither covers is the residue of deleted saves, whose payload blocks a card keeps intact long after the directory
stops pointing at them, and the contents of free blocks. Neither belongs to any save, so neither survives a split, and a
producer that wants them keeps a `card-image` too. That is the whole of what splitting a card costs.

## Entries belonging to no game

Some consoles keep data of their own in the card's filesystem, as ordinary files and directories beside the saves. They
belong to no game, so none is a save. Each entry is a [`system` part](/specifications/cards/#system-entries) instead: a
directory's part first, with an empty payload, then a part per file in it, its `path` the directory's name and then its
own. A writer lays each one down where its `path` says, after the directory it sits in.

A producer classifies an entry by the tables below, never by a name failing to look like a game's. An entry this page
does not list is a save, even one no game wrote, such as a homebrew loader's folder. Where nothing identifies it, it is
[unidentified](/specifications/bundle/#0-header-map).

### PS2

The PS2 keeps these in the root, beside the game save directories. `?` is the console's region as the browser names it:
`I` for Japan, `A` for North America and the rest of Asia, `E` for Europe, `C` for China.

| Directory          | What writes it                                                                                                                         | What it holds                                                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `B?DATA-SYSTEM`    | The browser, each time it boots a disc. Listed as "Your System Configuration", and marked hidden from games.                           | `history`, which drives the start-up animation, `history.old`, `icon.sys`, and on a Chinese console `_SCE8`.                         |
| `B?EXEC-SYSTEM`    | A system update, which the boot ROM looks for at start-up and runs. Free McBoot installs itself here too.                              | `osdXXX.elf` or `osdmain.elf`, by ROM version.                                                                                       |
| `B?EXEC-DVDPLAYER` | The DVD player a utility disc installs onto the card.                                                                                  | `dvdplayer.elf`, `dvdplayer.id` and a `.ver` file.                                                                                   |
| `BWNETCNF`         | Sony's network configuration library, from the Network Adaptor Start-up Disc or a game's own network setup. It takes no region letter. | `BWNETCNF`, a 964-byte `icon.sys`, a 33,688-byte `SYS_NET.ICO`, and an `ifcNNN.dat`, `devNNN.dat` or `netNNN.dat` per configuration. |
| `BWLINUX`          | Linux for PlayStation 2, whose memory-card filesystem keeps to this one directory.                                                     | Whatever the kit writes.                                                                                                             |

The region letters, the browser's history and the update folders follow ps2homebrew's
[OSD-Initialization-Libraries](https://github.com/ps2homebrew/OSD-Initialization-Libraries/tree/0af6484eb7883b9fc4bb0ba92f0d19a528ac9106/osd/common),
which reimplements the browser. The network settings are as ps2sdk's
[`netcnf`](https://github.com/ps2dev/ps2sdk/blob/f1ca58a468ead937155ab818d9a38e52c8adf861/iop/network/netcnf/src/netcnf.c#L1081-L1260)
writes them, and `BWLINUX` is the kernel's
[`PS2MC_BASEDIR`](https://github.com/rickgaiser/linux-2.4.17-ps2/blob/69d1691010e92b14133758864c1433042de028cf/include/linux/ps2/mcio.h#L17).

A card no game has saved to yet commonly holds `B?DATA-SYSTEM` and nothing else, since booting a disc writes it. That
card is still split: its `system` parts are its parts, and it needs no `card-image`.

## Several saves for the same game

A card routinely holds more than one save for a single game, because many of them write one file per save slot. Final
Fantasy VII is the extreme case: one 8192-byte block per save, named `BASCUS-94163FF7-S01` through `-S15` on the US
release, which is fifteen separate directory entries and every block a PS1 card has. A card can be nothing but Final
Fantasy VII saves. Each is a separate save, and nothing about the game identifies which is which.

Two details of that naming are worth having, because they are what `path` and `slot` are each for:

- **The `-Sxx` number is the game's slot, not the card's.** It is the slot Final Fantasy VII shows in its own menu, and
  it lands in whatever directory slot the card's allocator picked. Save to the game's slot 7 on an empty card and
  `…FF7-S07` sits in directory slot 1. `path` carries the first, `slot` the second, and they are independent.
- **All three US discs share one save name.** The discs are `SCUS-94163`, `SCUS-94164` and `SCUS-94165`, but the save
  filename always carries the disc-1 code so every disc reads the same saves. A `serial` taken from a card filename is
  the save's product code, not necessarily the code of the disc that wrote it.

## Spelling a name as `path`

`path` is the name a card's directory holds for a save, as the one segment of a [path](/specifications/bundle/#paths).
On most formats that name is text already: a PS1 or PS2 directory's name, a GameCube or VMU file's. Two formats hold
something else, so this page spells it for them.

A Neo Geo game numbers its saves itself, with a sub-number from 0 to 15 beside its NGH number. The card holds both as
numbers rather than text, so `path` spells them: the NGH number in four hex digits, a dash, then the sub-number in one
hex digit. Metal Slug's first save is `["0201-0"]`.

- A producer **MUST** spell a Neo Geo save's `path` that way, in lowercase.

An N64 note has a 16-byte name and a 4-byte extension, both in the pak's own character set. `path` is the name decoded
through the table below, up to its first NUL. Where the extension's first byte is not NUL, a `.` and the decoded
extension follow, again up to its first NUL. A note named `GAME` with the extension `A` is `["GAME.A"]`.

- A producer **MUST** spell an N64 note's `path` that way.
- A producer **MUST** omit `path` from a note whose name or extension holds a byte the table leaves empty, or whose
  spelling `path` forbids.

| Bytes         | Characters                                                                               |
| ------------- | ---------------------------------------------------------------------------------------- |
| `0x0F`        | space                                                                                    |
| `0x10`–`0x19` | `0`–`9`                                                                                  |
| `0x1A`–`0x33` | `A`–`Z`                                                                                  |
| `0x34`–`0x41` | `! " # ' * + , - . / : = ? @`                                                            |
| `0x42`–`0x44` | 。゛゜                                                                                   |
| `0x45`–`0x4F` | ァィゥェォッャュョヲン                                                                   |
| `0x50`–`0x7B` | アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワ |
| `0x7C`–`0x94` | ガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポ                                       |

`0x00` is NUL, which pads both fields. The bytes from `0x01` to `0x0E` and from `0x95` up have no character. The table
is the one [N64brew](https://n64brew.dev/wiki/Controller_Pak/Filesystem) documents.

## Saves made of several files

A PS2 save is a directory: `BASLUS-20312/` holding `icon.sys`, an icon file and the game's own data. Those are the parts
of that save's nested bundle, distinguished by [`path`](/specifications/bundle/#part-map) exactly as `path` already
covers 3DS extdata.

The directory has a directory entry of its own, carrying its mode bits and timestamps, and it belongs to no file. That
one rides on the outer `bundle` part, alongside the slot. `.psu` is laid out the same way, with the directory's entry
first and `.` and `..` behind it.

Not every directory in a PS2's root is a save. The console's own are [`system` parts](#entries-belonging-to-no-game),
flat rather than nested, since no game's save is in them.

## Worked example: a PS1 card

Three saves on a 128 KiB card, two of them for the same game. The Final Fantasy VII saves went to the game's slots 1 and
3, and landed in directory slots 1 and 2 in the order they were written.

```text
[0] header:
{
  0: "card",
  1: "psx",
  4: { 0: "ps1-mc", 1: 131072 },
}

[1] parts:
  { 0: 0, 1: "bundle", 2: "memcard-1", 3: ["BASCUS-94163FF7-S01"], 4: 1, 5: h'…128 bytes…',
    9: 18540(h'…'), 11: { 3: "SCUS-94163", 4: "Final Fantasy VII" }, 12: "psx",
    -1: h'DA31534156…' }

  { 0: 1, 1: "bundle", 2: "memcard-1", 3: ["BASCUS-94163FF7-S03"], 4: 2, 5: h'…128 bytes…',
    9: 18540(h'…'), 11: { 3: "SCUS-94163", 4: "Final Fantasy VII" }, 12: "psx",
    -1: h'DA31534156…' }

  { 0: 2, 1: "bundle", 2: "memcard-1", 3: ["BASLUS-00594"], 4: 3, 5: h'…128 bytes…',
    9: 18540(h'…'), 11: { 3: "SLUS-00594", 4: "Metal Gear Solid" }, 12: "psx",
    -1: h'DA31534156…' }
```

Each payload is a complete bundle holding one part, the save's 8192 bytes, plus the inner bundle's own framing. The
header carries no `game`, because none of the three describes the card. Each inner payload covers every block the save
occupied, so a save spanning two blocks is one part of 16384 bytes, and the fact that its two blocks were not adjacent
is not recorded.

Inside the first payload:

```text
[0] header:
{
  0: "save",
  1: "psx",
  2: { 3: "SCUS-94163", 4: "Final Fantasy VII" },
  5: "Midgar, before the reactor",
}

[1] parts:
  { 0: 0, 9: 18540(h'…'), -1: h'…8192 bytes…' }
```

The inner part carries no `slot` and no `dirent`. A Final Fantasy VII save is one file with one directory entry, and
that entry is on the outer part. That is the whole difference from the PS2 case below, where the save is a directory and
its files have entries of their own.

### A card of one game

Fifteen Final Fantasy VII saves fill a PS1 card, and the arrangement above still holds. Three things about that card are
worth knowing before you build one.

Such a card may name Final Fantasy VII in its own header, because for once a single game does describe the whole card.
That is the exception to the rule that a card has no header `game`, and it is what makes the card answer "yes" to
[the identified test](/specifications/bundle/#0-header-map).

The `game` map then appears sixteen times: once in each of the fifteen nested bundles, and once in the card's header.
The inner copies are not removable. [Nothing is inherited](/specifications/bundle/#nested-bundles) across the nesting
boundary, which is exactly what lets a save be sliced out of the card as a byte copy and still say what game it belongs
to. The outer parts carry no copy. Each would equal the header's `game`, which is a
[default spelled out](/specifications/universal-saves-format/#one-encoding-per-bundle), and a consumer listing the card
reads the header instead.

The other thing the full card shows is what splitting is worth. Fifteen saves come to 128505 bytes against the 131072 of
a raw card image, so splitting a card that is genuinely full saves nothing. What it buys is that each save is separately
addressable, extractable and content-hashed.

## Worked example: a PS2 save

One game, three files plus the directory's own entry, on an 8 MB card. `capacity` is the card's data capacity, which is
not the length of a dump of it; see [Capacity and out-of-band bytes](#capacity-and-out-of-band-bytes).

```text
[0] header:
{
  0: "card",
  1: "ps2",
  4: { 0: "ps2-mc", 1: 8388608 },
}

[1] parts:
  { 0: 0, 1: "bundle", 2: "memcard-1", 3: ["BASLUS-20312"], 4: 3, 5: h'…512 bytes…',
    9: 18540(h'…'), 11: { 3: "SLUS-20312", 4: "Final Fantasy X" }, 12: "ps2",
    -1: h'DA31534156…' }
```

and inside that payload, the save itself:

```text
[0] header:
{
  0: "save",
  1: "ps2",
  2: { 3: "SLUS-20312", 4: "Final Fantasy X" },
}

[1] parts:
  { 0: 0, 3: ["icon.sys"],     4: 2, 5: h'…512 bytes…', 9: 18540(h'…'), -1: h'…' }
  { 0: 1, 3: ["list.ico"],     4: 3, 5: h'…512 bytes…', 9: 18540(h'…'), -1: h'…' }
  { 0: 2, 3: ["BASLUS-20312"], 4: 4, 5: h'…512 bytes…', 9: 18540(h'…'), -1: h'…' }
```

The directory's own entry is on the outer part, which is what a writer needs to recreate the directory with the right
mode bits and timestamps. Each file's entry is on its own inner part. The outer payload is the three inner payloads plus
the inner bundle's framing, most of which is the three 512-byte dirents. A card holding several PS2 saves repeats this
arrangement once per save, and nothing has to infer where one save ends and the next begins. The nesting is
[required](/specifications/bundle/#nested-bundles) rather than an arrangement this page happens to choose.

## Worked example: an N64 cartridge and its Controller Pak

Mario Kart 64 keeps progress in the cartridge's EEPROM and its ghosts in a Controller Pak. Dumping both gives two
storage components rather than one game's bytes, so the bundle is a [device](/specifications/device/): the pak holds
notes for games the cartridge knows nothing about, and neither component is inside the other.

```text
[0] header:
{
  0: "device",
  1: "n64",
}

[1] parts:
  { 0: 0, 1: "bundle", 2: "cartridge", 9: 18540(h'…'),
    11: { 3: "NUS-NKTE", 4: "Mario Kart 64" }, 12: "n64", -1: h'DA31534156…' }

  { 0: 1, 1: "bundle", 2: "controller-pak-1", 9: 18540(h'…'), 12: "n64", -1: h'DA31534156…' }
```

The cartridge's payload is a plain save of one part, which holds the cartridge's 4 Kbit EEPROM:

```text
[0] header:
{
  0: "save",
  1: "n64",
  2: { 3: "NUS-NKTE", 4: "Mario Kart 64" },
}

[1] parts:
  { 0: 0, 2: "cartridge", 9: 18540(h'…'), -1: h'…512 bytes of EEPROM…', "x.1sav.n64": { 0: "eeprom-4k" } }
```

The part has the role `cartridge` though the save has no other part, so it means the same lifted out of the device.
[`x.1sav.n64`](/specifications/extensions/x.1sav.n64/) names the chip, which fixes the payload at 512 bytes.

The pak's is a card, one nested save per note, laid out like any other card:

```text
[0] header:
{
  0: "card",
  1: "n64",
  4: { 0: "n64-cpak", 1: 32768, 2: h'…32 bytes…' },
}

[1] parts:
  { 0: 0, 1: "bundle", 2: "controller-pak-1", 3: ["MARIOKART64"], 4: 1, 5: h'…32 bytes…', 9: 18540(h'…'),
    11: { 3: "NUS-NKTE", 4: "Mario Kart 64" }, 12: "n64", -1: h'DA31534156…' }
```

The device header carries no `game`, because the pak's other notes are not Mario Kart 64's, and the outer parts carry
`game` and `system` only as an [index](/specifications/bundle/#nested-bundles) of what each component holds.

Carry only that game's note and nothing else changes: the pak's card holds that one note. A note is always a save on a
card, as a PS1 save is, so its entry stays on the card's part for a writer.

This arrangement is the `cartridge-and-pak` case in the conformance corpus.
