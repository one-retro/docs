---
title: intellivision
description: An Intellivision cartridge's title and year, the hardware it needs or uses, and its JLP flash.
slug: specifications/media/intellivision
---

**Systems:** `intellivision` · **Read from:** the universal data block, a CFG file, ROM metadata tags · **Status:**
normative schema, optional to carry

An Intellivision cartridge written for the console's EXEC starts with a universal data block at $5000. Its word at
$500A
points at a record of the year and the title, which the console shows after "Mattel Electronics presents". Nearly every
Mattel cartridge and many others have one, and homebrew that does not use the EXEC might not. A dump records the rest. A
`.bin` file comes with a `.cfg` file, whose `[vars]` section
[as1600](https://github.com/FujiNetWIFI/jzintv/blob/master/doc/utilities/as1600.txt) defines. A `.rom` file can end with
[metadata tags](https://github.com/FujiNetWIFI/jzintv/blob/master/doc/rom_fmt/id_tag.txt).

A `.rom` file's segments say where its words sit. A producer reads a `.bin` file through jzIntv's map for a `.bin`
without a `.cfg` file. That map puts file words $0000 to $1FFF at $5000, $2000 to $2FFF at $D000, and $3000 to $3FFF at
$F000. A producer finds the universal data block and the title record through it, and does not read the `.cfg` file's
`[mapping]` section for this.

## Schema

```cddl file=./intellivision.cddl

```

## Keys

| Key | Name           | Type  | Notes                                              |
| --- | -------------- | ----- | -------------------------------------------------- |
| 8   | `title`        | text  | The title in the universal data block's record.    |
| 9   | `year`         | text  | The year in that record, which holds it less 1900. |
| 10  | `requires`     | array | What the game needs. See [Hardware](#hardware).    |
| 11  | `supports`     | array | What the game uses where it is present.            |
| 12  | `incompatible` | array | What stops the game running.                       |
| 13  | `lto_mapper`   | bool  | Whether the game uses the LTO Flash! mapper.       |
| 14  | `jlp`          | text  | What the JLP board starts as. See [JLP](#jlp).     |

## Hardware

`requires`, `supports` and `incompatible` are sets of these:

| Value                | Hardware                           | `.cfg` variable |
| -------------------- | ---------------------------------- | --------------- |
| `ecs`                | The Entertainment Computer System. | `ecs_compat`    |
| `intellivision-2`    | An Intellivision II console.       | `intv2_compat`  |
| `intellivoice`       | The Intellivoice.                  | `voice_compat`  |
| `keyboard-component` | The Keyboard Component.            | `kc_compat`     |
| `tutorvision`        | The TutorVision.                   | none            |

A `.cfg` variable reads 0 for incompatible, 1 for no preference, 2 for supported and 3 for required. A `.rom` file's
compatibility tag gives each two bits: 00 for no preference, 01 supported, 10 required, 11 incompatible. Hardware the
game has no preference about is in none of the three.

## JLP

| Value                    | `jlp` | The JLP board                                      |
| ------------------------ | ----- | -------------------------------------------------- |
| `accelerators`           | 1     | Starts with its accelerators on, and has no flash. |
| `flash`                  | 2     | Starts with its accelerators off, and has flash.   |
| `accelerators-and-flash` | 3     | Starts with its accelerators on, and has flash.    |

A producer leaves `jlp` out for a game that does not use the JLP board. A producer writes `lto_mapper` either way where
a `.cfg` file or a tag gives it. A `.cfg` file that does not set its `lto_mapper` variable gives false, jzIntv's
default. Tags give it only where the compatibility tag holds its byte 3, and a producer leaves `lto_mapper` out for tags
without it.

## The save

A JLP board with flash keeps a save there, in sectors of 1536 bytes. The `.cfg` variable `jlp_flash` gives the number of
sectors, and is 4 where the board has flash and the variable is absent. The entry is `flash`, at that many sectors: 6144
bytes for 4. Every other cartridge keeps no save, and `save` is `[]`.

as1600 says `jlp_flash` should not be 0 where the `.cfg` variable `jlp` is 2 or 3, and a 0 there turns the flash off. A
producer leaves `save` out for such a cartridge. A dump with neither a `.cfg` file nor tags does not say whether the
game uses a JLP board. A producer leaves `save` out for it too.

## Not carried

- **The universal data block's other words**: its addresses, its flags and its colour stack.
- **A `.cfg` file's or a tag's credits, URLs, licence, description and names**, which describe the work rather than the
  cartridge.
- **A `.rom` file's segments and CRCs.**

## Example

A homebrew cartridge on a JLP board with four sectors of flash, which needs the ECS and speaks through an Intellivoice
where one is fitted.

```text
{
  0: "intellivision",
  1: [{ 0: "flash", 1: 6144 }],
  8: "Example Quest",
  9: "2019",
  10: ["ecs"],
  11: ["intellivoice"],
  13: false,
  14: "accelerators-and-flash",
}
```
