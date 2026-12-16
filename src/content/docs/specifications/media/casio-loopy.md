---
title: casio-loopy
description: A Casio Loopy cartridge's SRAM, whose range its header gives.
slug: specifications/media/casio-loopy
---

**Systems:** `casio-loopy` · **Read from:** the cartridge header · **Status:** normative schema, optional to carry

A Loopy cartridge starts with a header of big-endian addresses: the ROM's first and last, a checksum, and its SRAM's
first and last. The [homebrew template](https://github.com/kasamikona/loopy-homebrew-template) lays it out, and
[LoopyMSE](https://github.com/PSI-Rockin/LoopyMSE) reads it. This kind has no keys of its own: the header's one fact is
the save.

The cartridge's ROM sits at $0E000000, and its space ends at $0FFFFFFF. A producer takes a dump to start with this
header only where the ROM's first address is in that space. The range from it to the last address also has to lie inside
the dump. A producer does not check the checksum.

## Schema

```cddl file=./casio-loopy.cddl

```

## The save

The SRAM's first address is at $10, normally $02000000, and its last at $14. The SRAM a battery keeps is an `sram`
entry, of the last less the first, plus 1. MAME's list agrees: 8 KiB on most cartridges, and 32 KiB on Pasokon
Collection. Where the last address comes before the first, a producer leaves `save` out.

## Not carried

- **The ROM's addresses and the checksum.**
- **The copyright and version text** that can follow at $1C, which has no fixed layout.

## Example

```text
{
  0: "casio-loopy",
  1: [{ 0: "sram", 1: 8192 }],
}
```
