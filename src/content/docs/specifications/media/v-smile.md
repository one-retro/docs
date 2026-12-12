---
title: v-smile
description: A V.Smile cartridge's save SRAM, which no header records.
slug: specifications/media/v-smile
---

**Systems:** `v-smile` · **Read from:** MAME's software list · **Status:** normative schema, optional to carry

A V.Smile cartridge has no documented header. What it keeps a save in is known from
[MAME's software list](https://github.com/mamedev/mame/tree/master/hash). This kind has no keys of its own.

## Schema

```cddl file=./v-smile.cddl

```

## The save

The Art Studio cartridges, in each language they were sold in, have 128 KiB of SRAM: `{ 0: "sram", 1: 131072 }`. Every
other cartridge keeps no save, and `save` is `[]`.

## Example

```text
{
  0: "v-smile",
  1: [{ 0: "sram", 1: 131072 }],
}
```
