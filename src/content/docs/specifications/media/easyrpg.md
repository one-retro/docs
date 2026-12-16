---
title: easyrpg
description: An RPG Maker 2000 or 2003 game's title, engine, patches and code page, which decide how its saves read.
slug: specifications/media/easyrpg
---

**Systems:** `easyrpg` · **Read from:** `RPG_RT.ini`, the database and the executable · **Status:** normative schema,
optional to carry

An RPG Maker 2000 or 2003 game is a folder: `RPG_RT.ini`, a database in `RPG_RT.ldb`, a map tree, maps, and the
`RPG_RT.exe` it shipped with. [EasyRPG Player](https://www.mankier.com/6/easyrpg-player) runs them. It tells which
engine and which patches a game uses from the database and the executable. Which engine and which patches decide how a
`SaveNN.lsd` file is laid out, which is why this kind carries them.

## Schema

```cddl file=./easyrpg.cddl

```

## Keys

| Key | Name       | Type  | Notes                                                                                      |
| --- | ---------- | ----- | ------------------------------------------------------------------------------------------ |
| 8   | `title`    | text  | `GameTitle` in `RPG_RT.ini`'s `[RPG_RT]` section, decoded by `codepage`.                   |
| 9   | `engine`   | text  | The engine the game runs on. See [Engine](#engine).                                        |
| 10  | `patches`  | array | The patches the game uses. See [Patches](#patches).                                        |
| 11  | `codepage` | uint  | The Windows code page the game's text is in: 932 for Shift JIS, 1252 for Western European. |

None of the game's files names its code page, and EasyRPG Player guesses it from the text. A producer that does not know
the code page leaves `codepage` out. It then writes `title` only where `GameTitle` is printable ASCII, and leaves it out
otherwise.

## Engine

These are EasyRPG Player's names for each engine.

| Value        | Engine                         |
| ------------ | ------------------------------ |
| `rpg2k`      | RPG Maker 2000, 1.00 to 1.10.  |
| `rpg2kv150`  | RPG Maker 2000, 1.50 to 1.51.  |
| `rpg2ke`     | RPG Maker 2000, English 1.61.  |
| `rpg2k3`     | RPG Maker 2003, 1.00 to 1.04.  |
| `rpg2k3v105` | RPG Maker 2003, 1.05 to 1.09a. |
| `rpg2k3e`    | RPG Maker 2003, English 1.12.  |

A producer reads the engine from `RPG_RT.exe` as EasyRPG Player does, where the executable tells it. The database alone
tells only `rpg2ke` for certain: its `ldb_id` is not 2003, and its `version` is 1 or more. These are liblcf's names for
the two fields. A producer that has only the database writes no other engine.

## Patches

| Value         | Patch         |
| ------------- | ------------- |
| `common-this` | Common This.  |
| `dynrpg`      | DynRPG.       |
| `key-patch`   | Key Patch.    |
| `maniac`      | Maniac Patch. |
| `pic-unlock`  | Pic Unlock.   |

A patch changes what a save holds. The Maniac Patch widens variables to 32 bits, so a save read as though it had none is
read wrong. A producer that cannot tell which patches a game uses leaves `patches` out, rather than write an empty set.

The game's own files never tell the whole set. Common This and Pic Unlock leave no mark in them, and EasyRPG Player
finds DynRPG and the Key Patch by the libraries beside them. A producer that reads only `RPG_RT.ini`, the database and
the executable leaves `patches` out.

## The save

A save is a `SaveNN.lsd` file beside the game, so `save` and `clock` are always absent.

## Not carried

- **An `[EasyRPG]` section in `RPG_RT.ini`**, which tells EasyRPG Player which encoding and patches to use. It
  configures the player, and the keys above describe the game.

## Example

An illustrative Japanese RPG Maker 2003 game that uses the Maniac Patch.

```text
{
  0: "easyrpg",
  8: "サンプル",
  9: "rpg2k3v105",
  10: ["maniac"],
  11: 932,
}
```
