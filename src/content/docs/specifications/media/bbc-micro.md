---
title: bbc-micro
description: A BBC Micro or Acorn Electron program's paged ROM header, and the machine its UEF is for.
slug: specifications/media/bbc-micro
---

**Systems:** `bbc-micro`, `acorn-electron` · **Read from:** a paged ROM's header, a UEF file · **Status:** normative
schema, optional to carry

A BBC Micro sideways ROM, or an Electron cartridge for the Plus 1, begins with a
[paged ROM header](https://beebwiki.mdfs.net/Paged_ROM): its entry points, its type, its version and its title. A tape
or disk program has nothing of the kind. A [UEF](http://electrem.emuunlim.com/UEFSpecs.html) file, which holds a tape,
can say which machine it is for.

## Schema

```cddl file=./bbc-micro.cddl

```

## Keys

| Key | Name        | Type | Notes                                                                          |
| --- | ----------- | ---- | ------------------------------------------------------------------------------ |
| 8   | `title`     | text | A paged ROM's title, at &09.                                                   |
| 9   | `version`   | uint | A paged ROM's binary version, at &08.                                          |
| 10  | `copyright` | text | A paged ROM's copyright string, from its `(C)`, which the offset at &07 finds. |
| 11  | `machine`   | text | The machine a UEF's target machine chunk, &0005, names. See below.             |

| `machine`  | The high four bits of chunk &0005 |
| ---------- | --------------------------------- |
| `bbc-a`    | 0, a BBC Model A.                 |
| `electron` | 1, an Acorn Electron.             |
| `bbc-b`    | 2, a BBC Model B.                 |
| `master`   | 3, a BBC Master.                  |

A UEF chunk for the Atom names no machine this kind covers. Nor does a value above 4, which the UEF specification does
not list. A UEF file without chunk &0005 might hold an Atom's tape. A producer that knows the machine from nothing else
leaves `medium` out for each of these files.

`title` and `copyright` are text in the machines' character set. It is printable ASCII, &20 to &7E, except that &60 is a
pound sign, `£`. A producer leaves either key out where it holds another byte, or only the spaces that pad it.

## The save

A ROM has no memory to keep a save in, and a tape program saves to another tape or a disk. So `save` and `clock` are
always absent.

## Not carried

- **A paged ROM's entry points and type byte**, which say how the operating system calls it.
- **A paged ROM's version string**, which repeats `version` and adds a date in free text.
- **A UEF's other chunks**: its origin, its instructions, its short title, and the ROMs it hints at.
- **A disc's title**, twelve characters of a DFS catalogue.

## Example

An illustrative cartridge ROM for the Electron.

```text
{
  0: "bbc-micro",
  8: "EXAMPLE",
  9: 1,
  10: "(C)1984 Example",
}
```
