---
title: x.1sav.wii
description: The permissions a Wii keeps for each file and directory of a save, and the directories holding nothing.
slug: specifications/extensions/x.1sav.wii
---

**Owner:** these specifications, under a [reserved name](/registries/vendors/) · **Applies to:** the header of a `wii`
save in the files form · **Status:** normative schema, optional to carry

A [Wii save in the files form](/specifications/saves/#a-wii-saves-files) carries the files of its title's directory, one
part each. The console also keeps permissions for every file and directory, and a directory can be empty. This key
carries both. The values are the console's, so the name sits in the
[`x` tree](/specifications/common-types/reverse-dns-name/#the-x-tree).

## Schema

```cddl file=./x.1sav.wii.cddl

```

| Key | Name      | Notes                                                              |
| --- | --------- | ------------------------------------------------------------------ |
| 0   | `entries` | The files and directories of the save, in ascending order of path. |

Each entry is a file or a directory:

| Key | Name          | Notes                                                                                    |
| --- | ------------- | ---------------------------------------------------------------------------------------- |
| 0   | `path`        | Its [path](/specifications/bundle/#paths) below the title's `data` directory. Required.  |
| 1   | `permissions` | Who may read and write it. See [Permissions](#permissions).                              |
| 2   | `attributes`  | The attribute byte the console keeps beside the permissions. Absent where the byte is 0. |

An entry whose `path` is a part's is that file's. Any other is a directory's.

## Permissions

`permissions` is six bits, two for each of three readers:

| Bits    | Whose access                                      |
| ------- | ------------------------------------------------- |
| 5 and 4 | The owner's: the title the save belongs to.       |
| 3 and 2 | The group's: every title from the same publisher. |
| 1 and 0 | Everyone else's.                                  |

In each pair, 1 reads, 2 writes, 3 does both and 0 does neither. `0x3C` lets the owner and the group read and write, and
nobody else do either.

An export gives the same six bits: at `0x0C` of its decrypted header for `banner.bin`, and at `0x08` of the record for
each other file or directory. The console's own file table keeps them two bits higher, above the file's type. Dolphin
keeps them for every file in `fst.bin`, at the root of its NAND.

An export gives `attributes` at `0x09` of the record for a file or directory. No source names a byte for `banner.bin`'s,
so a producer reading an export leaves the key out of that entry.

What `attributes` means is not documented. It is 0 in every export these specifications have been checked against, and
Dolphin drops it when it imports a save.

The numbers a console gives an owner and a group are its own, and no key carries them. A writer takes both from the
console it writes to.

## Rules

- A producer **MUST** carry this key only on the header of a `wii` save in the files form.
- `entries` **MUST** be in ascending order of `path`, with no path repeated.
- An entry with no `permissions` **MUST** be an empty directory's.
- An entry with no `permissions` **MUST NOT** carry `attributes`.
- A producer **MUST NOT** carry `permissions` it did not read.
- A producer **MUST NOT** list a file on the SD card.

A producer with the files alone, as one reading a folder SaveGame Manager GX extracted, lists only the empty
directories. Where there are none, it leaves the key out.

A consumer restoring a save gives each file and directory the permissions this key gives. Where it gives none, the
consumer keeps those the console already holds for that path, or lets everyone read and write, as SaveGame Manager GX
does.
