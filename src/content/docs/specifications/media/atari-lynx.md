---
title: atari-lynx
description: An Atari Lynx cartridge's banks, rotation and EEPROM, as an LNX header records them.
slug: specifications/media/atari-lynx
---

**Systems:** `atari-lynx` · **Read from:** an LNX header, the cartridge · **Status:** normative schema, optional to
carry

A Lynx cartridge has no header a producer can read. The boot ROM decrypts a loader from its first block, and the title
lives in the game's own data. A dump's 64-byte LNX header records the board.
[Handy](https://github.com/libretro/libretro-handy/blob/master/lynx/cart.h) defines it, and its fields of two bytes are
little-endian.

## Schema

```cddl file=./atari-lynx.cddl

```

## Keys

| Key | Name       | Type | Notes                                                                          |
| --- | ---------- | ---- | ------------------------------------------------------------------------------ |
| 8   | `rotation` | text | How the game turns the screen. See [Rotation](#rotation).                      |
| 9   | `bank0`    | uint | ROM on the first strobe, in bytes.                                             |
| 10  | `bank1`    | uint | ROM on the second strobe, in bytes. Few cartridges have any.                   |
| 11  | `audin`    | bool | Whether the AUDIN pin selects banks, as on 1 MiB cartridges: bit 0 of byte 59. |

A bank is 256 pages, and bytes 4 and 6 give each bank's page size: 256, 512, 1024 or 2048 bytes. A bank of 64 KiB, 128
KiB, 256 KiB or 512 KiB follows. A page size of 0 means the cartridge has no such bank. A producer leaves that bank's
key out.

## Rotation

| Value   | Byte 58 | Screen                              |
| ------- | ------- | ----------------------------------- |
| `none`  | 0       | Not turned: the Lynx is held level. |
| `left`  | 1       | Turned to the left.                 |
| `right` | 2       | Turned to the right.                |

## The save

The low three bits of byte 60 name the cartridge's EEPROM, which is `eeprom` in `save`:

| Byte 60 | Part  | Size |
| ------- | ----- | ---- |
| 1       | 93C46 | 128  |
| 2       | 93C56 | 256  |
| 3       | 93C66 | 512  |
| 4       | 93C76 | 1024 |
| 5       | 93C86 | 2048 |

Bit 7 set means the EEPROM is organised as bytes, and `width` is 8. Clear, it is organised as 16-bit words, and `width`
is 16. The two give the saved image a different byte order, so a producer always writes `width`. Bit 6 says a flash
cartridge keeps the save in a file instead, which describes that cartridge, not the release.

No Atari or Epyx release had an EEPROM. Later releases and homebrew do.

Bytes 59 and 60 were spare in the first LNX files, and a 0 there does not mean the cartridge has neither. A producer
**SHOULD NOT** write `save` as `[]`, or `audin` as false, from such a header alone. Handy keeps a database for dumps
that carry no header.

A byte 60 other than 0 shows a header that knows both bytes. From the header alone, a producer writes `audin` as false
only where byte 60 is not 0. It writes `save` only where the low three bits of byte 60 name an EEPROM in the table
above. Where they name none, it leaves `save` out, whatever the byte's other bits hold.

## Not carried

- **The name and the manufacturer** in bytes 10 to 57, which whoever made the header typed.
- **The header's version**, and bit 6 of byte 60.

## Example

A 256 KiB cartridge with a 93C46 organised as 16-bit words, held level.

```text
{
  0: "atari-lynx",
  1: [{ 0: "eeprom", 1: 128, 2: "93C46", 3: 16 }],
  8: "none",
  9: 262144,
  11: false,
}
```
