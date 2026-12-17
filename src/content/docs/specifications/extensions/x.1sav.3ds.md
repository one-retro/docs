---
title: x.1sav.3ds
description: What a console needs to rebuild a 3DS save's archives, beyond the files they hold.
slug: specifications/extensions/x.1sav.3ds
---

**Owner:** these specifications, under a [reserved name](/registries/vendors/) · **Applies to:** the header of a `3ds`
or `new-3ds` save in the files form · **Status:** normative schema, optional to carry

A [3DS save in the files form](/specifications/saves/#the-files-form) carries the files of its archives, one part each.
A console restoring it needs more than the files: the format it created each archive with, its empty directories, and
for some games a value it keeps outside the archive. This key carries those. The values are the console's, so the name
sits in the [`x` tree](/specifications/common-types/reverse-dns-name/#the-x-tree).

## Schema

```cddl file=./x.1sav.3ds.cddl

```

| Key | Name           | Notes                                                                                     |
| --- | -------------- | ----------------------------------------------------------------------------------------- |
| 0   | `savedata`     | The game's save archive: its format, and its empty directories.                           |
| 1   | `extdata`      | Its extdata, the same way.                                                                |
| 2   | `secure_value` | The value the console keeps for the save outside the archive, for a game that checks one. |

Each archive's map holds the format the console created it with, and the directories in it that hold nothing:

| Key | Name             | Notes                                                                     |
| --- | ---------------- | ------------------------------------------------------------------------- |
| 0   | `size`           | The archive's size in bytes, or the quota an extdata archive was given.   |
| 1   | `directories`    | The most directories the archive holds.                                   |
| 2   | `files`          | The most files the archive holds.                                         |
| 3   | `duplicate_data` | Whether the archive keeps a second copy of each file. Save archives only. |
| 4   | `empty`          | The directories in the archive holding no file or directory, by path.     |

Citra and Azahar keep the first four in a file of their own. For a save archive it is `00000001.metadata`, beside the
archive's folder. For extdata it is `metadata`, inside the archive's folder and beside its `user` and `boss` folders.
That file is the emulator's rather than the game's, so a producer reads it as the format and makes no part of it. Either
file is 16 bytes. Size, directories and files are little-endian numbers of 32 bits, and `duplicate_data` is the byte
after them, as 0 or 1. The last three bytes are padding, which neither emulator clears. In extdata's file the emulators
can leave the `duplicate_data` byte unset. They write a size of `0xFFFFFFFF` for extdata created with no quota, and a
producer leaves `size` out for it. A save manager on a 3DS asks the console for all four. `directories` and `files` are
the format: a console cannot create the archive without them. A producer that has no format, as one reading a backup
that keeps only the files does, carries `empty` alone.

The `icon` file beside an extdata archive's `metadata` is different. It is the save's icon, which the game gives the
console when it creates the extdata. A producer carries it as a part, at `["extdata", "icon"]`, as it carries a PS2
save's `icon.sys`.

`empty` takes each directory's [path](/specifications/bundle/#paths) inside its archive, with no `savedata` or `extdata`
segment in front of it. A directory holding a file is already named by that file's part, so only an empty one needs
listing here.

The ID a console files a game's extdata under is the game's, not the save's, so it is the
[`3ds` medium](/specifications/media/3ds/)'s `extdata_id` rather than a key here.

The secure value is eight bytes, which the console keeps beside its record of the save and checks against the archive
when the game opens it. A game that checks one refuses a save restored without it, which is how Pokémon games stop an
older save being put back. Checkpoint asks the console for it on a backup and sets it on a restore. An emulator keeps
none.

The rules:

- A producer **MUST** carry this key only on the header of a `3ds` or `new-3ds` save in the files form.
- A producer **MUST NOT** carry `extdata` for a save with no part whose path begins with `extdata`.
- A producer **MUST NOT** carry `duplicate_data` on `extdata`.
- A producer **MUST NOT** carry a `secure_value` it did not read from the console.
- A producer **MUST NOT** carry an empty map.

A consumer restoring a save to a console creates each archive with the format this key gives, where it gives one. Where
it gives none, the consumer uses what the console already holds for the game, or the format its own tool would choose.
