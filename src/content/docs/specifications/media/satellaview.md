---
title: satellaview
description: A Satellaview program's title, maker and how it runs, from the header of its file in a Memory Pack.
slug: specifications/media/satellaview
---

**Systems:** `satellaview` · **Read from:** the file header at $FFB0 of a Memory Pack dump · **Status:** normative
schema, optional to carry

A Satellaview program was broadcast to the Super Famicom's BS-X and written into a Memory Pack, a flash cartridge that
plugs into the BS-X cartridge. Each program carries a header at $00FFB0 to $00FFDF, which looks like a Super NES
cartridge's but is not one. A producer tells them apart by the checksum, which over a program leaves out $FFB0 to $FFDF.
[fullsnes](https://problemkaputt.de/fullsnes.htm) is the reference for every field. The BS-X cartridge itself, and a
game cartridge with a Data Pack slot, are [`snes`](/specifications/media/snes/).

## Schema

```cddl file=./satellaview.cddl

```

## Keys

| Key | Name           | Type | Notes                                                                                 |
| --- | -------------- | ---- | ------------------------------------------------------------------------------------- |
| 8   | `title`        | text | The 16 bytes at $FFC0. See [Title](#title).                                           |
| 9   | `maker`        | text | The two characters at $FFB0. Absent where $FFDB reads $01, which leaves them garbage. |
| 10  | `program`      | text | What the program is: `interpreter` or `65c816`.                                       |
| 11  | `map_mode`     | text | `lorom` where $FFD8 reads $20 or $30, `hirom` where it reads $21 or $31.              |
| 12  | `runs_from`    | text | Where the program runs: `flash` or `psram`.                                           |
| 13  | `receiver_off` | bool | Whether the program powers the satellite receiver down, from bit 4 of $FFD9.          |
| 14  | `skip_intro`   | bool | Whether the program skips St.GIGA's intro, from bit 7 of $FFD9.                       |
| 15  | `size`         | uint | The program's size, in bytes. See [Size](#size).                                      |

`program` is `interpreter` where $FFB2 reads $00000100: the program is tokens for the BS-X's own interpreter. Anything
else there is `65c816`, a program of machine code. A producer reads the four bytes at
$FFB2 as one little-endian
number, as fullsnes does. In file order, an interpreter's bytes are $00, $01, $00, $00.

`runs_from` is `flash` where bits 5 and 6 of $FFD9 read 0, and the program runs from the Memory Pack. It is `psram`
where they read 1, and the BS-X copies the program into its PSRAM first.

The flags are written `true` or `false`.

## Title

The title mixes 7-bit ASCII, 8-bit JIS and Shift JIS, padded with spaces. A producer decodes it into Unicode. Some
programs run their title on into $FFD0, and a producer reads only the 16 bytes.

## Size

$FFD0 marks which of a Memory Pack's 32 blocks of 128 KiB a program fills. The BS-X rewrites it when it writes the
program, so which blocks are marked describes one copy. How many are marked does not: `size` is 131072 for each one.

## The save

A Satellaview program keeps its save in the BS-X cartridge's 32 KiB of SRAM, or in the Memory Pack it was written to, or
nowhere. The SRAM is the BS-X cartridge's, and the Memory Pack holds other programs too, so neither is this medium's and
`save` is absent. A program has no clock of its own.

## Not carried

- **What changes as the program is used.** $FFD4 counts down the starts a limited program has left, and marks it deleted
  when they run out. Dumps exist with it expired.
- **The date** at $FFD6, which the BS-X sets from the broadcast when it writes the program. Two copies of one program,
  written from two broadcasts, differ in it.
- **The checksum and its complement** at $FFDC, the fixed $33 at $FFDA, the unknown byte at $FFDB, and the vectors.
- **The Memory Pack's flash chip.** A pack is not a program. All known packs hold 1 MiB.

## Example

A program of 1 MiB in LoROM, which the BS-X runs from the Memory Pack itself.

```text
{
  0: "satellaview",
  10: "65c816",
  11: "lorom",
  12: "flash",
  13: false,
  14: false,
  15: 1048576,
}
```
