---
title: arduboy
description: An Arduboy game's title, author and version, and the device it is built for.
slug: specifications/media/arduboy
---

**Systems:** `arduboy` · **Read from:** an `.arduboy` package's `info.json`, an FX slot header · **Status:** normative
schema, optional to carry

An Arduboy game reaches a player in one of two ways. An `.arduboy` package is a ZIP whose `info.json` names the game and
the device each binary in it is built for. A game on an Arduboy FX also sits in a slot on the FX flash chip, behind a
256-byte header with strings of its own.
[ardugotools](https://pkg.go.dev/github.com/randomouscrap98/ardugotools/arduboy) documents both.

## Schema

```cddl file=./arduboy.cddl

```

## Keys

| Key | Name          | Type | Notes                                                                          |
| --- | ------------- | ---- | ------------------------------------------------------------------------------ |
| 8   | `title`       | text | `title` in `info.json`, or an FX slot's title string.                          |
| 9   | `author`      | text | `author` in `info.json`, or an FX slot's developer string.                     |
| 10  | `version`     | text | `version` in `info.json`, or an FX slot's version string.                      |
| 11  | `description` | text | `description` in `info.json`, or an FX slot's info string.                     |
| 12  | `device`      | text | `arduboy`, `arduboy-fx` or `arduboy-mini`: the device the binary is built for. |

A package can carry binaries for several devices. Each is its own ROM, with hashes of its own. `device` is the one the
`game` map's hashes are of: `Arduboy`, `ArduboyFX` or `ArduboyMini` in that binary's entry.

`info.json` cannot say which binary was hashed. A producer writes the device from the entry of the binary it hashed.
Where it cannot tell which binary that is, it writes `device` only if every binary in the package names the same device.
It compares the names without regard to case, as ardugotools does. An FX slot's header names no device, and a slot holds
an Arduboy game as readily as one built for the FX. A producer that reads only the slot leaves `device` out.

## The save

An Arduboy keeps every game's save in the console's 1 KiB EEPROM, with no id to tell one game's from another's. An FX
game saves to an area of the FX flash chip, whose page its slot header gives. Neither is the game's own, so `save` and
`clock` are always absent.

## Not carried

- **The slot's place on the chip**: the previous and next slots, and where the program, data and save start. These
  describe one FX chip's layout, not the game.
- **The slot's SHA-256**, which verifies a slot. The hashes in `game` already identify one.
- **The FX category**, an index into a list the chip's menu keeps.
- **Keys packages add beyond the ones above**, such as `date`, `genre` or `license`, which no specification fixes.

## Example

An illustrative game built for the Arduboy FX.

```text
{
  0: "arduboy",
  8: "Example Game",
  9: "A. Developer",
  10: "1.1",
  12: "arduboy-fx",
}
```
