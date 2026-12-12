---
title: sega-cd
description: A Mega-CD disc's Mega Drive-style header and the region its security code boots in.
slug: specifications/media/sega-cd
---

**Systems:** `sega-cd` · **Read from:** sector 0 of the disc's data track · **Status:** normative schema, optional to
carry

The first sector of a Mega-CD disc's data track holds three things. A volume and system header is at
$000, and a header laid out like a Mega Drive cartridge's is at $100. The initial program starts at $200, and opens with
Sega's security code for one region. This kind holds what the second says, and the region the third boots in. Its keys
from 8 to 16 mean what [`genesis`](/specifications/media/genesis/) gives them, and are read the same way.

## Schema

```cddl file=./sega-cd.cddl

```

## Keys

| Key | Name             | Type  | Notes                                                                                                             |
| --- | ---------------- | ----- | ----------------------------------------------------------------------------------------------------------------- |
| 8   | `domestic_title` | text  | The title for Japan, at $120.                                                                                     |
| 9   | `overseas_title` | text  | The title for elsewhere, at $150.                                                                                 |
| 10  | `maker`          | text  | The maker in the copyright line at $110.                                                                          |
| 11  | `date`           | text  | The year and month in the copyright line.                                                                         |
| 12  | `serial_type`    | text  | `game` or `educational`, from the serial at $180.                                                                 |
| 13  | `product_number` | text  | The product number in the serial.                                                                                 |
| 14  | `revision`       | uint  | The two digits after the product number.                                                                          |
| 15  | `regions`        | array | The console variants the letters at $1F0 name, as [`genesis`](/specifications/media/genesis/#regions) reads them. |
| 16  | `devices`        | array | The devices the letters at $190 name, as [`genesis`](/specifications/media/genesis/#devices) reads them.          |
| 17  | `boot_region`    | text  | The region whose security code the disc carries: `japan`, `americas` or `europe`.                                 |

## Regions

The letters at $1F0 are what the disc declares. The BIOS goes by the security code at $200 instead, which differs by
region, and boots only the disc whose code it knows. `boot_region` is that region, and it can disagree with `regions`. A
producer finds it as ares does, from the CRC-32 of the code:

| `boot_region` | Bytes from $200 | CRC-32      |
| ------------- | --------------- | ----------- |
| `japan`       | 340             | `$4571F623` |
| `americas`    | 1412            | `$F361AB57` |
| `europe`      | 1390            | `$6FFB4732` |

Genesis Plus GX reads byte $20B instead: $A1 for Japan, $64 for Europe, and anything else for the Americas.

## The save

A Mega-CD game saves to the console's internal backup RAM or to a backup RAM cartridge. Nothing on the disc says which
it supports, and the disc keeps no save: `save` is `[]` where a producer writes it. A disc has no clock.

## Not carried

- **The volume and system header** at
  $000: the disc type, the volume and system names and versions, and the offsets
  and sizes of the initial and sub programs. Its date at $050
  is documented by one source only.
- **The security code itself**, which `boot_region` replaces.
- **Whether the disc needs a 32X** as well, which only a database says.

## Example

A disc whose region letters read `U` and whose security code is the American one.

```text
{
  0: "sega-cd",
  1: [],
  12: "game",
  15: ["overseas-ntsc"],
  16: ["3-button-pad", "cd-rom"],
  17: "americas",
}
```
