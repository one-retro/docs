---
title: Saves
description: The `save` shape, which is one game's in-game save and the only document a producer of saves has to read.
---

A `save` bundle is one game's in-game save, as the medium stored it. An emulator or a cartridge reader carrying in-game
saves needs only this document. Cards and collections are other shapes, with documents of their own. A save state is a
[state](/specifications/states/), never a save.

## Header

`shape` is `"save"`. Everything else identifies what the bytes are.

| Key | Name          | Req? | Notes                                                                                                                                                                                         |
| --- | ------------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0   | `shape`       | yes  | `"save"`.                                                                                                                                                                                     |
| 1   | `system`      | no   | What will load these bytes. See the [System Registry](/registries/systems/). Required on an N64 cartridge's save, a 64DD disk's, a DS game card's, a 3DS game's and a Wii title's; see below. |
| 2   | `game`        | no   | Identification hints. Absent means unidentified, which is a valid save.                                                                                                                       |
| 3   | `source`      | no   | What produced it.                                                                                                                                                                             |
| 5   | `description` | no   | Free-form note.                                                                                                                                                                               |
| 6   | `bundled_at`  | no   | When the bundle was assembled, not when the player saved.                                                                                                                                     |

`card` is forbidden. A save that came off a card is still a save; the card it came off is a
[card bundle](/specifications/cards/) that holds it.

The full definitions are in the [header map](/specifications/bundle/#0-header-map). Everything about the save that is
not in a payload belongs here, because the header is what survives the bundle being carried anywhere.

## Parts

One part, and that part is the save. Its payload is the bytes the console wrote, its `sha256` is the digest of those
bytes, and other part keys are usually absent: `kind` defaults to `save`, `role` to `primary`, `path` to nothing. The
bytes are in the order the console's hardware addresses them, whatever order the file they came from keeps; see
[Byte order](/specifications/bundle/#byte-order).

A consumer **MAY** refuse a save bundle with more than one part. A producer that writes one part is therefore the
producer most consumers can read, and an emulator writing a cartridge save has no reason to write more.

| Key | Name      | Req? | Notes                                             |
| --- | --------- | ---- | ------------------------------------------------- |
| 0   | `id`      | yes  | Unique in the bundle. A lone part's is usually 0. |
| 9   | `sha256`  | yes  | Tag 18540 over the payload.                       |
| -1  | `payload` | yes  | The bytes, after every other integer key.         |

Most other keys are for a save the container gave more than one part, and [Bundle](/specifications/bundle/#part-map)
defines them all. [`binding`](/specifications/bundle/#bound-payloads) is not: a save bound to its console says so
whatever its part count.

An N64 cartridge's save is the other exception. Its part carries the role `cartridge`, and
[`x.1sav.n64`](/specifications/extensions/x.1sav.n64/) naming the chip, because the bytes cannot say which chip they
came from. That page also fixes the payload's length and order.

- A producer **MUST** name `n64` as the `system` of a bundle holding an N64 cartridge's save.

### Deterministic encoding

Every container is definite-length and deterministically encoded per RFC 8949 section 4.2: map keys in canonical order,
preferred integer heads, no indefinite lengths. Text is NFC. The rule and its reasons are in
[One encoding per bundle](/specifications/universal-saves-format/#one-encoding-per-bundle), and a producer that emits
canonical CBOR meets it without doing anything special.

### When there is more than one

Three cases need it.

- **Several sockets.** One game's save spans two places on the same system. That covers a 3DS game card's save chip in
  `cartridge` beside its extdata on `sd`, and a Wii save in NAND beside files its game keeps on `sd`.
  [`role`](/registries/roles/) tells them apart.
- **Several files.** A PS2 save is a directory, and so is a [Wii save](#a-wii-save). A [3DS save](#a-3ds-save) is the
  files of one or two archives. An arcade board is the same case in different clothes: its save is battery-backed NVRAM
  and an EEPROM and sometimes a timekeeper chip, one part each. [`path`](/specifications/bundle/#part-map) tells those
  apart, carrying the name the dumping tool uses for the chip. A [`mame` medium](/specifications/media/mame/#the-save)
  lists the chips under the same names.
- **Anything else binary.** An [`aux` part](/specifications/bundle/#part-kinds) with a `content_type`.

A save's parts are never [`bundle` parts](/specifications/bundle/#nested-bundles). A save on a memory card is never a
part of another save either. A Controller Pak is a card, and one game's note on it is a save on that card like any
other. A game's cartridge save and its note together are a [device](/specifications/device/): the cartridge's save, and
a pak card holding that note.

- A part of a save or a state **MUST NOT** carry a role that names a memory card's slot: `memcard-<n>`,
  `controller-pak-<n>` or `neogeo-card`.

One system's software wrapping another's save is not a nesting either. The NES save memory in a Wii
[Virtual Console title's](#virtual-console-titles) file is an `nes` save once taken out of it, the same as any other,
and what wrapped it is [`source`](/specifications/bundle/#source-map) provenance.

Two parts of one kind never agree on `role`, `path` and `slot` together, which is
[how a consumer names one](/specifications/bundle/#part-map).

## A 64DD disk

A 64DD disk keeps a game's saves in its RAM area, the part of the disk a game can write. Its save is an `n64dd` save
whose one `save` part holds that area. Nothing outside it belongs in the save: the rest of the disk is the game, as its
dump holds it. libleo refuses to write below the RAM area, and the drive write-protects the zone holding the system area
and the disk ID, so whatever a game writes lands in it.

The disk's type, 0 to 6, fixes where the RAM area starts, and it runs from there to the disk's last block. A block's
length falls from 19720 bytes in the outer zones to 9520 in the inner ones, so each type's area has a length of its own.
Blocks are numbered as libleo numbers them, from the first block after the system area:

| Type | First block | Blocks | Payload in bytes |
| ---- | ----------- | ------ | ---------------- |
| 0    | 1418        | 2874   | 38444480         |
| 1    | 1966        | 2326   | 29501120         |
| 2    | 2514        | 1778   | 21303040         |
| 3    | 3062        | 1230   | 13850240         |
| 4    | 3610        | 682    | 7142720          |
| 5    | 4088        | 204    | 1942080          |
| 6    | none        | 0      | no save          |

- A producer **MUST** name `n64dd` as the `system` of a 64DD disk's save.
- A producer **MUST** put the RAM area in a `save` part with no `role`.
- A 64DD disk's save **MUST NOT** hold another `save` part.
- A producer **MUST** put the RAM area's blocks in the payload in ascending block order, each as the drive transfers it.
- A payload **MUST** be as long as the table gives for its disk's type.

The length is how a consumer tells the type back, so a disk's save carries no key for it. A decoder finds the area as
the one `save` part in a `save` bundle naming `n64dd`, and checks its role and its length. A
[state](/specifications/states/) carries what its emulator keeps, as that page says.

mupen64plus, Project64 and MiSTer's N64 core keep the area as a `.ram` file in exactly that form, the first two by
default. Either of those can keep a full copy of the disk instead, as `.ndr`, and does whatever its setting when the
image is in MAME's format. Mupen64Plus-Next keeps a full copy as `.disk_save`, and ares as `.disk`. SummerCart64 writes
a game's changes into the `.ndd` image itself. MAME keeps nothing: what a game writes is gone once the disk is unloaded.

A copy follows the layout of the image it came from, except ares's. A retail dump runs in block order, and MAME's image
runs in the disk's physical order, where finding a block takes the disk's defect table. ares converts every disk to
MAME's order, and writes its own name and the date it loaded the disk into the disk ID, so its copy differs from the
dump outside the RAM area too. A producer reading a copy takes the RAM area's blocks out of it. A consumer rebuilding a
copy needs the disk's image as well, since the save holds the RAM area alone.

The drive keeps the 64DD's clock, so a disk's save does not carry it. A
[device](/specifications/device/#the-consoles-clock) does, on its header, as
[`x.1sav.rtc.n64dd`](/specifications/extensions/x.1sav.rtc.n64dd/) says. The dates a game's file system stamps on its
files come from that clock, and travel inside the RAM area. A game that saves to its cartridge as well as its disk, as
F-Zero X does with its Expansion Kit, has two saves, an `n64` one and an `n64dd` one, and a
[collection](/specifications/collections/) holds both in one file.

## A DS game card

A DS game card keeps its saves in one serial chip on the card's SPI bus: an EEPROM, a FRAM or a flash chip. Each size of
chip takes the same commands whatever kind it is, so the length of its memory is all a console or an emulator needs, and
a DS save carries no key naming the chip. Its one `save` part holds every byte of the chip, in address order.

| Save memory     | Payload in bytes | For example                                |
| --------------- | ---------------- | ------------------------------------------ |
| 4 Kbit EEPROM   | 512              | Bomberman, Contra 4                        |
| 64 Kbit EEPROM  | 8192             | Tetris DS, Mario Party DS                  |
| 256 Kbit FRAM   | 32768            |                                            |
| 512 Kbit EEPROM | 65536            | Etrian Odyssey                             |
| 1 Mbit EEPROM   | 131072           | Pokémon Mystery Dungeon: Explorers of Sky  |
| 2 Mbit flash    | 262144           | Mario Kart DS, Animal Crossing: Wild World |
| 4 Mbit flash    | 524288           | Pokémon Pearl, Pokémon HeartGold           |
| 8 Mbit flash    | 1048576          | Picross 3D                                 |

- A producer **MUST** name `nds` as the `system` of a DS game card's save.
- A payload **MUST** be as long as the table gives for its chip.

A handful of cards carry NAND of 8 MiB or more instead, which a game reaches through commands of its own. This version
does not cover them, and a producer carries a NAND card's save as an [`aux` part](/specifications/bundle/#part-kinds)
named by its `filename`.

The card's header names the game in four characters at `0x0C`, such as `AMCE`, and says nothing about its chip. Nothing
a game asks the chip tells its size either, so an emulator looks the code up in a table of games, as melonDS, NooDS and
SkyEmu do, or works the size out from the addresses the game sends, as DeSmuME does. A producer tells the chip the same
ways: from the game, or from a file that its tool keeps at the chip's own length.

- A producer that cannot tell the chip **MUST NOT** carry the bytes as a `save` part.

It carries the file it read as an `aux` part named by its `filename` instead, as it does an
[N64 cartridge's](/specifications/extensions/x.1sav.n64/) whose chip it cannot tell.

A producer with the card or its ROM in hand **MAY** also name the chip in the `game` map's
[`medium`](/specifications/media/nds/), whose `save` describes the card rather than the payload.

A file is not always as long as its chip. melonDS, melonDS DS and NooDS write the chip as it is, and so do flash
cartridges and card readers. DeSmuME pads the chip out to the size it worked out, then appends 122 bytes of its own; it
takes a 1 Mbit EEPROM for 2 Mbit flash, and writes 256 KiB of it. SkyEmu writes 8 MiB for every game, the chip at the
start and `0x00` after it. An Action Replay DS puts a header of its own in front of the chip, and the converters that
write its files pad every chip to 256 KiB, or cut a larger one down to it.

- A producer **MUST** fill a payload the file left short with `0xFF`, up to its chip's length.
- A producer **MUST NOT** make a save for a chip from a file holding anything past that chip's end but the file's
  padding, `0xFF` or the byte its tool pads with, or the chip again, as a reader that reads past a chip's end reads it.

melonDS DS and SkyEmu start a chip no game has written from `0x00`, where the chip itself and the other emulators hold
`0xFF`. Those bytes are the tool's rather than the game's, but nothing tells them from bytes the game wrote, so they
stay in the payload as the file holds them. A save made in either then differs from the same save made anywhere else
wherever the game has not written, and the [content hash](/specifications/bundle/#content-hash) tells the two apart.

A DS keeps its clock in the console, and no DS card carries one, so a DS save carries no clock. SkyEmu writes the
console clock's registers to a `.rtc` file beside the save, but it sets them from the host's clock every frame, so the
file holds nothing a game needs.

## A 3DS save

A 3DS game keeps its save in a **save archive**: a small file system holding files and directories, which the game reads
and writes through the console. A game card keeps its archive in the card's own save memory: a flash chip on a `card1`
card, a writable area of the ROM chip on a `card2` one, as its [`3ds` medium](/specifications/media/3ds/#the-save) says.
A downloaded game keeps its archive on the SD card. Either may also keep **extdata**, a second archive, which is always
on the SD card. Some games keep their progress there, and some keep downloaded content. A card with no save memory of
its own, such as Fantasy Life's, keeps its whole save in extdata.

The console encrypts every archive. A game card's is encrypted under keys every 3DS shares, so the card plays in any
console. An archive on the SD card is encrypted under a key derived from `movable.sed`, which is unique to each console,
so it opens only on the console that wrote it. Nothing that reads a save without the console's help can see inside it.

So one save reaches a producer in one of three forms:

| Form     | What a part holds                                           | Kept by                                   | Bound          |
| -------- | ----------------------------------------------------------- | ----------------------------------------- | -------------- |
| Files    | One file of an archive, as the game reads it                | Checkpoint, JKSM, Citra, Azahar, Panda3DS | no             |
| Card     | The game card's save memory, as a cartridge reader reads it | Cartridge readers, GodMode9               | no             |
| SD files | One encrypted file, as the console keeps it on its SD card  | A computer reading a console's SD card    | to its console |

The files form is the only one a consumer can read, or restore to a console other than the one that wrote it. A save
manager running on a 3DS, and every emulator, keep a save that way. A console that runs no homebrew gives up its saves
only in the other two forms: its SD card holds encrypted files, and a cartridge reader dumps a card's save memory.
Neither can be turned into the files form without keys no consumer holds, and the files form cannot be turned back into
either.

- A producer **MUST** name `3ds` as the `system` of a 3DS game's save, or `new-3ds` for a game only a New 3DS runs.
- A save whose `game` carries a [`3ds` medium](/specifications/media/3ds/) **MUST** name `3ds` or `new-3ds` as its
  `system`.

A decoder cannot tell a 3DS game's save from its bytes, so it cannot check the first rule on its own. A `3ds` medium
says the game is a 3DS one, and the format checks a medium's `kind`, so the second rule is the first made checkable.

A game only a New 3DS runs is the one whose [`medium`](/specifications/media/3ds/#new-3ds) says `exclusive`. A DS or DSi
game played on a 3DS is an `nds` or a `dsi` save, as its own system's.

A `save` part's `role` says which form it is in: none for the files form, `cartridge` for the card form, and `sd` for
the SD files form.

- A save **MUST NOT** hold a part in the files form beside a part in either other form.

A save in the files form is a whole save on its own, and so is one in the other forms. Holding both would give a
consumer two copies of one save to restore, and nothing saying which is current. A card's save memory and the SD files
of its extdata may sit together, since a console that runs no homebrew gives up a card game's save no other way.

### The files form

Each file of an archive is a `save` part of its own, its payload the file's bytes as the game reads them. Its
[`path`](/specifications/bundle/#paths) names the archive in its first segment, then the file's path inside it:

- `savedata`, for a file of the game's save archive, such as `["savedata", "main"]`.
- `extdata`, for a file of its extdata, such as `["extdata", "user", "progress.bin"]`.

Checkpoint and JKSM keep a backup as the archive's files under a directory of their own, one per backup, and the path
inside that directory is the file's. JKSM keeps a game's save archive under `JKSV/Saves/<game>/<date>/` and its extdata
under `JKSV/ExtData/<game>/<date>/`. Citra and Azahar keep a game's save archive under
`sdmc/Nintendo 3DS/<id0>/<id1>/title/00040000/<title>/data/00000001/`, and its extdata under
`sdmc/Nintendo 3DS/<id0>/<id1>/extdata/00000000/<extdata ID>/`. In each case, the segments a producer carries after the
first are the ones below that directory.

- A producer **MUST** make `savedata` or `extdata` the first segment of the `path` of a part in the files form.
- A part in the files form **MUST** carry a `path` of at least two segments.
- A producer **MUST** carry each file's bytes as the game reads them, decrypted.
- A part in the files form **MUST NOT** carry a `role`.
- A part in the files form **MUST NOT** carry `binding`.

The same files restore to a game card or to a downloaded copy of one release, since both share a title ID. Which socket
they came out of says nothing about where they can go, so the part names none. Emulators keep the save archive of a card
game and of a download in one place, and cannot tell which a game was.

A save archive has a format a console fixes when it creates the archive: its size, how many files and directories it
holds at most, and whether it keeps a second copy of each file. A console rebuilding a save needs it. Citra and Azahar
keep it in a file of their own, beside a save archive's folder and inside an extdata archive's. Some games also check a
**secure value**, which the console keeps in its own storage rather than in the archive, and refuse a save restored
without it. A file system holds empty directories too, which no part can carry.
[`x.1sav.3ds`](/specifications/extensions/x.1sav.3ds/) carries all three.

### The card form

The payload is every byte of the game card's save memory, in address order, as a cartridge reader reads it. It is still
encrypted, and still holds the archive's own structure. The part carries the role `cartridge` and no `path`. Its length
is the memory's size, which a `card1` card's medium gives in its `save` list.

- A producer **MUST** give a part in the card form the role `cartridge`.
- A part in the card form **MUST NOT** carry a `path`.
- A producer **MUST NOT** set `binding` on a part in the card form.

The keys are every console's, so the bytes play in any 3DS that holds the card.

### The SD files form

A console keeps each archive on its SD card as encrypted files under `Nintendo 3DS/<id0>/<id1>/`. `<id0>` is a name
derived from the console's `movable.sed`, and `<id1>` one derived from the SD card. A downloaded game's save archive is
one file, `title/00040000/<title>/data/00000001.sav`. Its extdata is a directory of files under
`extdata/00000000/<extdata ID>/`. Each file is a `save` part of its own, with the role `sd`, and its `path` is the
file's path from the SD card's root, such as
`["Nintendo 3DS", "<id0>", "<id1>", "title", "00040000", "<title>", "data", "00000001.sav"]`.

- A producer **MUST** give a part in the SD files form the role `sd`.
- A producer **MUST** set the `path` of a part in the SD files form to the file's path from the SD card's root, whose
  first segment is `Nintendo 3DS`.
- A producer **MUST** set `binding` to `device` on a part in the SD files form.

Its first segment is `Nintendo 3DS`, which no part in the files form's is, and it is where a writer puts the file back.
`bound_to` takes the console's `<id0>` as `device`: the 16 bytes its 32 hexadecimal digits spell, in the order they
spell them. That is not the order of the hash the console derives it from. The console takes the first 16 bytes of a
SHA-256 hash of part of `movable.sed`, and writes them as four 32-bit words, each read little-endian. Taking the bytes
from the name means a producer needs only the path, never the console's key.

- A `device` in the `bound_to` of a part in the SD files form **MUST** be 16 bytes long.

This version covers a game's own archives only. A console's system saves, and extdata shared by many games, are no one
game's, and a producer carries them as [`aux` parts](/specifications/bundle/#part-kinds) named by `filename`.

## A Wii save

A Wii keeps its saves in the NAND storage inside the console. Each **title** has a directory of its own there,
`title/<high>/<low>/data/`, and the files in it are the title's save. `<high>` and `<low>` are the two halves of the
title ID, in hexadecimal. A title is anything the console runs, and every kind keeps its save the same way:

| High half  | Titles                                                        |
| ---------- | ------------------------------------------------------------- |
| `00010000` | Games on disc.                                                |
| `00010001` | Downloads: WiiWare, Virtual Console games and some channels.  |
| `00010002` | Channels the console comes with.                              |
| `00010004` | Games on disc that install a channel, such as Mario Kart Wii. |

The low half is the title's four-character code: `524d4745` is `RMGE`. The Wii mode of a Wii U keeps its saves in the
same directories, and they are Wii saves like any other.

A save reaches a producer in one of two forms:

| Form   | What a part holds                                                         | Kept by                                    | Bound |
| ------ | ------------------------------------------------------------------------- | ------------------------------------------ | ----- |
| Files  | One file of the title's `data` directory, as the game reads it            | Dolphin, SaveGame Manager GX               | no    |
| Export | `data.bin`, the file a console writes when it copies a save to an SD card | The Wii Menu, Dolphin, SaveGame Manager GX | no    |

An export holds the same files, encrypted under a key every Wii shares and signed by the console that wrote it. A Wii
accepts one whichever console signed it, so
[a save on an SD card works on another console](https://en-americas-support.nintendo.com/app/answers/detail/a_id/2518).
A program that holds the shared key can turn either form into the other.

- A producer **MUST** name `wii` as the `system` of a Wii title's save.
- A save whose `game` carries a [`wii` medium](/specifications/media/wii/) **MUST** name `wii` as its `system`.
- A save **MUST NOT** hold an export beside a part in the files form, or beside another export.
- A `save` part of a Wii save **MUST NOT** carry the role `internal`.

As with a [3DS save](#a-3ds-save), a decoder cannot check the first rule from the bytes, and the second is the first
made checkable. A `save` part's `role` says where it came from: none for the files form, and `sd` for a file on the SD
card, an export included. The NAND is storage built into the console, and a file from it still takes no role.

The title ID belongs to the game, so it is the `wii` medium's `title_id`. A producer reads it from the names of the
save's directories, or from an export. A writer needs all of it, since two titles can share a code and differ in the
high half. The paths of the files form begin below those directories, so they do not give it.

- A producer that knows the title ID of a save in the files form **MUST** carry it as the medium's `title_id`.

A dump of the whole NAND, such as BootMii's `nand.bin`, is no one title's save, and is encrypted under keys of its own
console. A producer that can read one makes a save for each title, and a [collection](/specifications/collections/)
holds them in one file. Files that belong to no title, such as the console's Miis and settings, go in one more `wii`
save in that collection, which carries no `game`. Each is an [`aux` part](/specifications/bundle/#part-kinds) whose
`filename` is its path from the NAND's root, such as `["shared2", "sys", "SYSCONF"]`.

A GameCube game played on a Wii saves to a GameCube memory card, which is a [card](/specifications/cards/).

### A Wii save's files

Each file is a `save` part of its own, its payload the file's bytes as the game reads them. Its
[`path`](/specifications/bundle/#paths) is the file's path below the title's `data` directory, such as `["banner.bin"]`
or `["nocopy", "dummy"]`.

- A part in the files form **MUST** carry a `path`.
- A part in the files form **MUST NOT** carry a `role`.
- A producer **MUST** carry each file's bytes as the game reads them, decrypted.
- A producer **MUST** spell each segment as the console does.

The console binds none of these files to itself. A game can still tie a file of its own to the console it runs on. That
file is a [bound payload](/specifications/bundle/#bound-payloads), and the rules there say when its part carries
`binding`.

`banner.bin` is the file the Wii Menu lists a save by: its title, its subtitle, its banner and its icon. It is a file of
the save like any other, and a producer carries it as a part.

Tools rename a file whose name their own file system cannot hold, and a producer undoes that. Dolphin writes such a
character as its code in two hexadecimal digits between double underscores, so `:` is `__3a__`. SaveGame Manager GX
writes it as a name between `&` and `;`:

| Character | Written as | Character | Written as |
| --------- | ---------- | --------- | ---------- |
| `:`       | `&cl;`     | `\|`      | `&vb;`     |
| `*`       | `&st;`     | `<`       | `&lt;`     |
| `"`       | `&qt;`     | `>`       | `&gt;`     |
| `?`       | `&qm;`     |           |            |

The console keeps permissions for each file and directory, and a file system holds empty directories, which no part can
carry. [`x.1sav.wii`](/specifications/extensions/x.1sav.wii/) carries both.

### A Wii save's export

A Wii writes an export to `private/wii/title/<code>/data.bin` on its SD card. `<code>` is the title's four-character
code. [WiiBrew](https://wiibrew.org/wiki/Savegame_Files) describes the file.

- An export **MUST** be one `save` part, its payload the whole of `data.bin`.
- A producer **MUST** give an export the role `sd`.
- A producer **MUST** set an export's `path` to `["private", "wii", "title", "<code>", "data.bin"]`.
- An export **MUST NOT** carry `binding`.

That path is how a decoder tells an export from any other file on the SD card. A producer that finds the file somewhere
else, or under another name, still gives it that path. The code is in plain text at `0xF124` of the file, and the whole
title ID at `0xF120`.

- A producer that can decrypt an export **SHOULD** carry its files instead.

An export can hold a file its game ties to one console. Any Wii still accepts the export, so the export is not bound,
but the game refuses that file on another console. Only the files form can say so, with `binding` on that file's part.

The console signs each export with a new key, so two exports of one save never hold the same bytes and never share a
[content hash](/specifications/bundle/#content-hash). An export also names the console that wrote it, by its ID and its
MAC address. The files hold neither.

An export's decrypted header gives the size of `banner.bin` at `0x08`, and holds the file from `0x20`. A record for each
other file gives its path, joined by `/`, and its size. The export pads every file, so a producer cuts each one to its
size.

The Wii Menu will not export a save whose `banner.bin` has bit 0 of the byte at `0x07` set. Dolphin exports it, and
clears that bit in the copy.

### A Wii game's own files on the SD card

Some games keep files of their own on the SD card, beside the save in NAND. Super Smash Bros. Brawl keeps stages under
`private/wii/app/RSBE/st/`. A producer **MAY** carry them with the save, in either form, as a `save` part each.

- A producer **MUST** give a file from the SD card the role `sd`.
- A part with the role `sd` **MUST** carry a `path`, the file's path from the SD card's root.

### Virtual Console titles

A Virtual Console title runs another system's game, and keeps that system's save memory in one of its own files. A
producer can carry either:

- The save memory alone, taken out of the file, is the other system's save, and follows that system's rules. Only its
  [`source`](/specifications/bundle/#source-map) mentions the Wii.
- The title's files, or its export, are a `wii` save, since a Wii is what loads them.

The save memory's `source` names the emulator that wrote it. Its `device_kind` is `emulator`, its `app` is
`virtual-console` and its `platform` is `wii`. Its `core` is `wii-vc-snes` for a Super NES title, and `wii-vc-n64` for a
Nintendo 64 one. For any other system, a producer leaves `core` out unless the
[Emulator Cores registry](/registries/cores/) lists the emulator.

A Super NES title keeps the cartridge's SRAM as it is, in `savedata.bin`. A Nintendo 64 title keeps its cartridge's chip
in the order the console reads it, in a file named for the cartridge's game code, not the title's. `RAM_NZLP` is SRAM.
`EEP_NZSP` is EEPROM or FlashRAM. Either file can be longer than the chip, with `0xAA` after the chip's bytes, and
[`x.1sav.n64`](/specifications/extensions/x.1sav.n64/#length) says what a producer does with the rest. A PC Engine title
scrambles its save memory, in `pcengine.bup`.

- A producer that cannot tell the save memory from what the title added **MUST** carry the title's files or its export
  instead.

## A Triforce cabinet

The Triforce is an arcade board built on the GameCube. Its saves name `mame`, as every arcade board's do. They can be in
three places, and each place holds a save of its own:

- The cabinet's own memory holds its settings, its credits and its records.
- A player's magnetic card holds that player's progress in F-Zero AX or a Mario Kart Arcade GP game.
- A player's IC card does the same in Virtua Striker 4, Gekitou Pro Yakyuu and The Key of Avalon.

A player takes a card from one cabinet to another, so a card is never a part of the cabinet's save. The parts of each
save name the place by [`role`](/registries/roles/): `internal`, `magnetic-card` or `ic-card-<n>`. The cabinet's memory
and the cards read with it are a [device](/specifications/device/), which holds each as the save it is alone, in a
component of the same role. F-Zero AX also reads a GameCube memory card, which is a [card](/specifications/cards/) like
any other.

The cabinet's save has a `save` part for each memory it uses, told apart by `path`:

| Path     | Memory                                                                                                    |
| -------- | --------------------------------------------------------------------------------------------------------- |
| `backup` | The baseboard's 32 KiB backup memory.                                                                     |
| `dimm`   | The part of the media board's DIMM memory a game keeps data in, such as F-Zero AX's tables of best times. |

A card's save is one `save` part with no `path`. An IC card with several chips has a part for each, in the order the
reader numbers them, with a `path` of `chip-1`, `chip-2` and so on.

A game's image holds a file, `boot.id`, with the game's code, region and maker. Dolphin builds a six-character ID from
them, such as `GGGE6E` for F-Zero AX, and names every file it keeps for the game by it. The disc header has an ID of its
own, which several games can share.

- A producer that knows a Triforce game's ID **MUST** write the one Dolphin builds as `serial`, never the disc header's.

Dolphin keeps these files in its `Triforce` folder:

| File                      | Holds                                                                                    |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| `tribackup_<id>.bin`      | The backup memory.                                                                       |
| `tridimm_<id>.bin`        | The DIMM memory. It is empty for a game that keeps nothing there.                        |
| `tricard_<id>.bin`        | A magnetic card: one, two or three tracks of 69 bytes.                                   |
| `tricard_<id>_slot1.bin`  | Player 1's IC card, 2 KiB when full. Player 2's is `slot2`.                              |
| `tricard_<id>_slot1b.bin` | A second chip on player 1's IC card, and `slot1c` a third. No game makes one in Dolphin. |

The folder's other files are no part of a save. `backup_<id>.bin` is one Dolphin writes and never reads back.
`trinetcfg.bin`, `trinetctrl.bin` and `triextra.bin` are the media board's own settings, and every game shares them.
`tricard_<id>_deck.json` is a list of cards a user writes for The Key of Avalon.

Dolphin writes a save's file only as far as the game has, so any but a magnetic card's can be shorter than its memory.

- A producer **MUST** carry such a file as it is, without padding, and leave out one that is empty.

Dolphin gives a player with no IC card a blank one, and its file holds only the chip's serial number and its use count,
in bytes 32 to 47.

- A producer **MUST NOT** make a save from an IC card whose other bytes are all zero or absent.

## Extension keys

These attach to the header, because they describe the save and travel with it:

- [`x.1sav.label`](/specifications/extensions/x.1sav.label/), what a console calls the save.
- [`x.1sav.icon`](/specifications/extensions/x.1sav.icon/), the picture it shows for it.
- [`x.1sav.rtc`](/specifications/extensions/x.1sav.rtc/), a clock reading, where the save carries one.
- [`x.1sav.3ds`](/specifications/extensions/x.1sav.3ds/), what a console needs to rebuild a 3DS save's archives.
- [`x.1sav.wii`](/specifications/extensions/x.1sav.wii/), the permissions of a Wii save's files, and its empty
  directories.

These attach to a part, because they describe those bytes:

- [`x.1sav.n64`](/specifications/extensions/x.1sav.n64/), the chip an N64 cartridge's part holds. It is required there.
- [`x.1sav.rtc`](/specifications/extensions/x.1sav.rtc/), where the clock sits beside one part's memory rather than the
  whole save's.
- [`x.1sav.dirent`](/specifications/extensions/x.1sav.dirent/) and its per-format keys, on a part that carries a
  directory entry, such as a file of a PS2 save.

## The smallest valid save

A shape, one part, and the digest of its payload:

```text
827539798([
  { 0: "save", 1: "gb" },
  [ { 0: 0, 9: 18540(h'…32 bytes…'), -1: h'…the SRAM…' } ]
])
```

Everything else is optional. A save with no `game` is unidentified rather than malformed, and a consumer stores it and
lets the user associate it later.

## What a saves producer can ignore

The `card` map, `slot`, `dirent` and directory entries belong to [Cards](/specifications/cards/). Nesting and what a
shape may hold matter only where a bundle holds another one. A producer writing single saves needs none of it.
