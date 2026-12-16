---
title: atari-jaguar
description: An Atari Jaguar cartridge's save EEPROM, which no header records.
slug: specifications/media/atari-jaguar
---

**Systems:** `atari-jaguar` · **Read from:** a database · **Status:** normative schema, optional to carry

A Jaguar cartridge starts with a boot block of $2000 bytes, which the console checks and runs. It has no title,
publisher or region, and nothing in it describes the save. What a cartridge keeps a save in is known from databases,
such as the one [Virtual Jaguar](https://github.com/libretro/virtualjaguar-libretro) keeps. This kind has no keys of its
own.

## Schema

```cddl file=./atari-jaguar.cddl

```

## The save

A commercial cartridge has a 93C46 serial EEPROM of 128 bytes, used as 64 16-bit words:
`{ 0: "eeprom", 1: 128, 2: "93C46", 3: 16 }`. Some homebrew uses a larger Microwire chip, up to the 2 KiB of a 93LC86. A
producer writes the `part` the database gives.

The Jaguar CD's Memory Track is a cartridge of 128 KiB of flash that every CD game shares. It is not a game's medium.

## Not carried

- **The boot block**, its encrypted blocks and the range its MD5 covers.
- **The ROM's bus setting** at $800400 and **the entry point** at $800404.

## Example

A commercial cartridge.

```text
{
  0: "atari-jaguar",
  1: [{ 0: "eeprom", 1: 128, 2: "93C46", 3: 16 }],
}
```
