---
title: atari-5200
description: An Atari 5200 cartridge's title and year, from the trailer the BIOS shows, and its board.
slug: specifications/media/atari-5200
---

**Systems:** `atari-5200` · **Read from:** the cartridge's last 24 bytes, a CAR header · **Status:** normative schema,
optional to carry

A 5200 cartridge ends with a trailer at $BFE8 to $BFFF, which the console's BIOS reads to show a title and a year on its
logo screen. A cartridge smaller than 32 KiB is mirrored, so the trailer is always at $BFE8. cc65's
[5200 notes](https://cc65.github.io/doc/atari5200.html) describe it. A dump in atari800's
[CAR](https://github.com/atari800/atari800/blob/master/DOC/cart.txt) format adds the board.

## Schema

```cddl file=./atari-5200.cddl

```

## Keys

| Key | Name       | Type | Notes                                                  |
| --- | ---------- | ---- | ------------------------------------------------------ |
| 8   | `title`    | text | The 20 characters at $BFE8 that the logo screen shows. |
| 9   | `year`     | text | The year at $BFFC, as four digits.                     |
| 10  | `car_type` | uint | The board, by its number in atari800's CAR list.       |

Each byte of the title is an ANTIC screen code, with a colour in bits 6 and 7. A producer takes the low six bits. 0 to
31 are a space to `?`, and 32 to 63 are `@` to `_`, in ASCII's order. The BIOS centres the title by padding it with
spaces. A producer removes the spaces on either side.

The year is two screen-code digits, and the BIOS prints 19 in front of them, so `82` is `"1982"`. Where $BFFD reads $FF,
the cartridge is a diagnostic one and the BIOS skips the logo screen. A producer leaves `year` out for it.

## Board

`car_type` is atari800's number, which a CAR header holds in bytes 4 to 7. The 5200's are:

| `car_type` | Board                   |
| ---------- | ----------------------- |
| 4          | A standard 32 KiB board |
| 6          | 16 KiB on two chips     |
| 16         | 16 KiB on one chip      |
| 19         | 8 KiB                   |
| 20         | 4 KiB                   |
| 7, 159     | Bounty Bob's 40 KiB     |
| 71 to 74   | The Super Cart          |

One chip and two are wired differently. The ROM alone cannot always tell them apart.

A 5200 cartridge keeps no save, so `save` is `[]`.

## Not carried

- **The entry vector** at $BFFE.
- **The CAR checksum** in bytes 8 to 11, which verifies the file.

## Example

A standard 32 KiB board whose trailer reads `SPACE PATROL` and `83`.

```text
{
  0: "atari-5200",
  1: [],
  8: "SPACE PATROL",
  9: "1983",
  10: 4,
}
```
