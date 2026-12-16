---
title: apple-ii
description: The Apple II machines a disk runs on, the RAM it needs, and how it boots, from a WOZ image's INFO chunk.
slug: specifications/media/apple-ii
---

**Systems:** `apple-ii`, `apple-iigs` · **Read from:** a WOZ image's `INFO` chunk · **Status:** normative schema,
optional to carry

An Apple II disk carries no header that names its release. A [WOZ](https://applesaucefdc.com/woz/reference2/) image of
one has an `INFO` chunk, which can say which machines the disk runs on, how much RAM it needs and how it boots. Those
are facts about the disk, which whoever imaged it recorded, and this kind holds them.

## Schema

```cddl file=./apple-ii.cddl

```

## Keys

| Key | Name       | Type  | Notes                                                                       |
| --- | ---------- | ----- | --------------------------------------------------------------------------- |
| 8   | `machines` | array | The machines the disk runs on, from `INFO`'s compatible hardware field.     |
| 9   | `ram`      | uint  | The RAM the disk needs, in bytes: `INFO`'s required RAM in KiB, times 1024. |
| 10  | `sectors`  | array | `[13]`, `[16]` or `[13, 16]`: the sector formats a 5.25-inch disk boots in. |

| `machines`     | Machine                    |
| -------------- | -------------------------- |
| `ii`           | The Apple II.              |
| `ii-plus`      | The Apple II Plus.         |
| `iie`          | The Apple IIe, unenhanced. |
| `iie-enhanced` | The enhanced Apple IIe.    |
| `iic`          | The Apple IIc.             |
| `iic-plus`     | The Apple IIc Plus.        |
| `iigs`         | The Apple IIGS.            |
| `iii`          | The Apple III.             |
| `iii-plus`     | The Apple III Plus.        |

Where a field is 0, which `INFO` uses for unknown, a producer leaves its key out. Bits 0 to 8 of the compatible hardware
field name the machines, as the WOZ reference lists them. The reference reserves the bits above 8, and a producer
ignores them. `sectors` is 13 for a DOS 3.2 disk, 16 for a later one, and both for a disk that boots on either. A
producer leaves it out for a 3.5-inch disk.

## The save

A game saves to a disk, its own or another, so `save` and `clock` are always absent.

## Not carried

- **The rest of `INFO`**: the disk's type, its flags, its sides, the tool that imaged it, its timing, and its largest
  track. These describe the image.
- **The `META` chunk**, which holds a title, a publisher and the like as text whoever imaged the disk typed in.

## Example

An illustrative disk that boots in 16 sectors, runs on a II Plus or any IIe, and needs 48 KiB.

```text
{
  0: "apple-ii",
  8: ["ii-plus", "iie", "iie-enhanced"],
  9: 49152,
  10: [16],
}
```
