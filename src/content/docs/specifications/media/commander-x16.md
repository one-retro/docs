---
title: commander-x16
description: A Commander X16 cartridge's description, author and version, and its banks of ROM, RAM and NVRAM.
slug: specifications/media/commander-x16
---

**Systems:** `commander-x16` · **Read from:** the `.crt` header · **Status:** normative schema, optional to carry

A Commander X16 cartridge maps into ROM banks 32 to 255. The only thing on it the KERNAL reads is `CX16` at $C000 of
bank 32. A `.crt` file, which the emulator loads, puts a header in front of the banks that names the cartridge and says
what each bank holds. [`cartridge.h`](https://github.com/X16Community/x16-emulator/blob/master/src/cartridge.h) defines
it, and the [X16 documentation](https://github.com/X16Community/x16-docs) describes the banks.

## Schema

```cddl file=./commander-x16.cddl

```

## Keys

| Key | Name          | Type | Notes                                                       |
| --- | ------------- | ---- | ----------------------------------------------------------- |
| 8   | `description` | text | The header's description: the cartridge's name.             |
| 9   | `author`      | text | The header's author.                                        |
| 10  | `copyright`   | text | The header's copyright.                                     |
| 11  | `version`     | text | The header's program version.                               |
| 12  | `rom`         | uint | The ROM banks, in bytes.                                    |
| 13  | `ram`         | uint | The RAM banks, in bytes.                                    |
| 14  | `nvram`       | uint | The NVRAM banks, in bytes. These keep the cartridge's save. |

The header gives each bank from 32 to 255 a byte: none, ROM, RAM, initialised RAM, NVRAM or initialised NVRAM. A bank is
16 KiB, so `rom` is the count of ROM banks times 16384, and so on. Initialised RAM and NVRAM count with the rest: that
the file carries their first contents is a fact about the file. The bytes run from 0 to 5 in that order. A byte above 5
names a bank the emulator does not know. A producer counts that bank as none.

## The save

The NVRAM banks keep the cartridge's save, which the emulator writes to a `.nvram` file beside the cartridge. The `.crt`
header does not say what keeps them, so `nvram` gives their size. A producer that knows the chip also writes it as an
entry in `save`, of `nvram`'s size. One that does not leaves `save` out. The cartridge has no clock, so `clock` is
always absent.

## Not carried

- **The header's magic and version**, which describe the file.

## Example

An illustrative cartridge with 64 KiB of ROM and 16 KiB of NVRAM.

```text
{
  0: "commander-x16",
  8: "Example Game",
  9: "A. Developer",
  10: "(c) 2024 A. Developer",
  11: "1.0",
  12: 65536,
  14: 16384,
}
```
