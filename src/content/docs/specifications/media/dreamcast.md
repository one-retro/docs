---
title: dreamcast
description: A Dreamcast disc's IP.BIN meta, from its product number and areas to the controller it requires.
slug: specifications/media/dreamcast
---

**Systems:** `dreamcast` · **Read from:** IP.BIN, the first 256 bytes of the system area · **Status:** normative schema,
optional to carry

A Dreamcast disc opens the system area of its first data track with IP.BIN, whose first 256 bytes describe the disc. A
GD-ROM repeats them in its high-density area. [Marcus Comstedt](http://mc.pp.se/dc/ip0000.bin.html) documents every
field. All of them are ASCII, padded with spaces.

## Schema

```cddl file=./dreamcast.cddl

```

## Keys

| Key | Name             | Type  | Notes                                                                                   |
| --- | ---------------- | ----- | --------------------------------------------------------------------------------------- |
| 8   | `title`          | text  | The software name at $80.                                                               |
| 9   | `producer`       | text  | The producer at $70: the publisher or developer, in its own words.                      |
| 10  | `product_number` | text  | The product number at $40: `HDR-nnnn`, `MK-51nnn`, `T-nnnnnX`.                          |
| 11  | `version`        | text  | The product version at $4A, as written: `V1.000`.                                       |
| 12  | `date`           | text  | The release date at $50.                                                                |
| 13  | `disc`           | uint  | The disc's number in its set, from `n/m` at $2B.                                        |
| 14  | `discs`          | uint  | How many discs the set has, from the same field.                                        |
| 15  | `areas`          | array | The areas the disc declares. See [Areas](#areas).                                       |
| 16  | `windows_ce`     | bool  | Whether the game runs on Windows CE.                                                    |
| 17  | `vga`            | bool  | Whether the game supports the VGA box.                                                  |
| 18  | `expansions`     | array | The expansion units the game supports. See [Peripherals](#peripherals).                 |
| 19  | `controls`       | array | What a controller must have for the game to accept it. See [Peripherals](#peripherals). |
| 20  | `peripherals`    | array | The optional peripherals the game supports. See [Peripherals](#peripherals).            |

## Areas

The eight characters at $30 hold one area each, and a space where the disc does not support it. Only the first three are
assigned.

| Value    | Position | Symbol | Area                         |
| -------- | -------- | ------ | ---------------------------- |
| `japan`  | 1        | `J`    | Japan and East Asia          |
| `usa`    | 2        | `U`    | The United States and Canada |
| `europe` | 3        | `E`    | Europe                       |

## Peripherals

The seven hex digits at $38 are a 28-bit field, bit 0 being the lowest bit of the last digit. Bit 0 is `windows_ce`, and
bit 4 is `vga`. A producer that reads the field writes both, `true` or `false`. The other bits fall into three groups,
and each group is a key. A bit not listed is left out.

| `expansions`     | Bit | The game supports      |
| ---------------- | --- | ---------------------- |
| `other`          | 8   | Other expansion units  |
| `vibration-pack` | 9   | The Puru Puru Pack     |
| `microphone`     | 10  | The microphone         |
| `memory-card`    | 11  | The Visual Memory Unit |

| `controls`                   | Bit | A controller must have                  |
| ---------------------------- | --- | --------------------------------------- |
| `start-a-b-direction`        | 12  | Start, A, B and the directional buttons |
| `c-button`                   | 13  | The C button                            |
| `d-button`                   | 14  | The D button                            |
| `x-button`                   | 15  | The X button                            |
| `y-button`                   | 16  | The Y button                            |
| `z-button`                   | 17  | The Z button                            |
| `expanded-direction`         | 18  | The expanded directional buttons        |
| `analog-r`                   | 19  | The analog R trigger                    |
| `analog-l`                   | 20  | The analog L trigger                    |
| `analog-horizontal`          | 21  | The analog horizontal axis              |
| `analog-vertical`            | 22  | The analog vertical axis                |
| `expanded-analog-horizontal` | 23  | The expanded analog horizontal axis     |
| `expanded-analog-vertical`   | 24  | The expanded analog vertical axis       |

| `peripherals` | Bit | The game supports |
| ------------- | --- | ----------------- |
| `gun`         | 25  | A light gun       |
| `keyboard`    | 26  | A keyboard        |
| `mouse`       | 27  | A mouse           |

`controls` are requirements, and the other two keys what the game can use. A consumer that checks a controller against a
game reads `controls`.

## The save

A Dreamcast game saves files to a Visual Memory Unit, by name. The disc keeps no save, and nothing in IP.BIN is needed
to read one: `save` is `[]` where a producer writes it. A disc has no clock.

## Not carried

- **The hardware ID and maker ID** at $00 and $10, which are the same on every disc.
- **The CRC** at $20, a CRC-16 of the product number and version that verifies the header.
- **The media string** at $24, `GD-ROM`, after a space, on a GD-ROM. What a MIL-CD carries there is not settled.
- **The boot file name** at $60. `0WINCE.BIN` there means the same as `windows_ce`.

## Example

An illustrative IP.BIN: a single disc for the United States and Europe. It needs a controller with an analog stick,
supports the VMU and the Puru Puru Pack, and runs without Windows CE.

```text
{
  0: "dreamcast",
  1: [],
  10: "MK-51000",
  11: "V1.000",
  12: "1999-09-09",
  13: 1,
  14: 1,
  15: ["europe", "usa"],
  16: false,
  17: true,
  18: ["memory-card", "vibration-pack"],
  19: ["analog-horizontal", "analog-vertical", "start-a-b-direction"],
}
```
