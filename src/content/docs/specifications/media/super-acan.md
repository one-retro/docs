---
title: super-acan
description: A Super A'Can cartridge's save SRAM, which no header records.
slug: specifications/media/super-acan
---

**Systems:** `super-acan` · **Read from:** MAME's software list · **Status:** normative schema, optional to carry

A Super A'Can cartridge has no documented header. What it keeps a save in is known from
[MAME's software list](https://github.com/mamedev/mame/tree/master/hash). This kind has no keys of its own.

## Schema

```cddl file=./super-acan.cddl

```

## The save

Six cartridges have 32 KiB of SRAM a battery keeps, `{ 0: "sram", 1: 32768 }`:

- The Son of Evil
- Super Taiwanese Baseball League
- Super Light Saga: Dragon Force
- Monopoly: Adventure in Africa
- Gambling Lord
- Rebel Star

Every other cartridge keeps no save, and `save` is `[]`.

## Example

```text
{
  0: "super-acan",
  1: [{ 0: "sram", 1: 32768 }],
}
```
