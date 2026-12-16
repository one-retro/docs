---
title: genesis
description: A Mega Drive, 32X or Pico cartridge's header at $100, its save memory and the board around it.
slug: specifications/media/genesis
---

**Systems:** `genesis`, `sega-32x`, `sega-pico` · **Read from:** the cartridge header at $100, the board · **Status:**
normative schema, optional to carry

A Mega Drive cartridge carries its header at $100 to $1FF, as [plutiedev](https://plutiedev.com/rom-header) describes
it. A 32X cartridge and a Pico cartridge carry the same one, with their own system type. One kind covers the three. A
Mega-CD disc carries one too, and is [`sega-cd`](/specifications/media/sega-cd/).

Numbers in the header are big-endian. Text is ASCII padded with spaces, and the domestic title can be Shift JIS.

## Schema

```cddl file=./genesis.cddl

```

## Keys

| Key | Name             | Type  | Notes                                                                    |
| --- | ---------------- | ----- | ------------------------------------------------------------------------ |
| 8   | `domestic_title` | text  | The title for Japan, at $120.                                            |
| 9   | `overseas_title` | text  | The title for elsewhere, at $150.                                        |
| 10  | `maker`          | text  | The maker in the copyright line at $110: `SEGA`, or a licensee's `T-50`. |
| 11  | `date`           | text  | The year and month in the copyright line, as `"1991-04"`.                |
| 12  | `serial_type`    | text  | `game` for `GM` at $180, `educational` for `AI`.                         |
| 13  | `product_number` | text  | The product number in the serial: `MK-1079`, `T-50086`.                  |
| 14  | `revision`       | uint  | The two digits after the product number. 0 is the first release.         |
| 15  | `regions`        | array | The console variants the header names. See [Regions](#regions).          |
| 16  | `devices`        | array | The devices the header names. See [Devices](#devices).                   |
| 17  | `system_type`    | text  | The system type at $100. See [System type](#system-type).                |
| 18  | `lanes`          | text  | Which bytes of the bus the save memory sits on: `odd`, `even` or `both`. |
| 19  | `mapper`         | text  | The mapper. See [The board](#the-board).                                 |
| 20  | `eeprom_wiring`  | text  | How an EEPROM is wired to the bus. See [The board](#the-board).          |
| 21  | `features`       | array | What the cartridge has beyond its memory. See [The board](#the-board).   |

## Identity

The copyright line at $110 reads `(C)XXXX YYYY.MMM`: a maker, a year and a three-letter month. The layout gives the
maker four characters, but licensees wrote longer ones. `maker` is the text after `(C)`, up to the first space or the
start of a four-digit year and a `.`, whichever comes first. `(C)T-1451994.DEC` gives `T-145`, and `(C)KONAMI 1994`
gives `KONAMI`. A line that does not open with `(C)`, or holds nothing before that point, leaves `maker` out. Sega's
licensee codes, the `T-xx` here, are the same numbers that start a licensee's product numbers and appear in a Saturn
disc's maker ID.

`date` takes the year from $118 and the month from $11D. Where a longer maker pushes them out of place, a producer
leaves `date` out.

The serial at $180 reads `TT NNNNNNNN-RR`. `TT` is the type, `NNNNNNNN` the product number, and `RR` the revision. The
product number's spacing varies, and `product_number` is its characters without the spaces at either end. The `game`
map's [`serial`](/specifications/bundle/#game-hints-map) can hold the same product number.

## Regions

The region field at $1F0 is written two ways. Letters in any order, padded with spaces: `J` for Japan, `U` for the
Americas, `E` for Europe. Or a single hex digit, one bit per console variant. `regions` holds the variants either way
names, in the terms of the console's own version register.

| Value           | Letter     | Bit | Console                                            |
| --------------- | ---------- | --- | -------------------------------------------------- |
| `domestic-ntsc` | `J` or `K` | 0   | A 60 Hz console for Japan, South Korea and Taiwan. |
| `domestic-pal`  | none       | 1   | A 50 Hz domestic console.                          |
| `overseas-ntsc` | `U`        | 2   | A 60 Hz console for North America and Brazil.      |
| `overseas-pal`  | `E`        | 3   | A 50 Hz console for Europe and Hong Kong.          |

`E` is both a letter and a hex digit. A producer reads it as the letter, as plutiedev, Genesis Plus GX and ares do. A
producer reads the spelled-out forms some games use, such as `JAPAN`, `EUROPE` or `USA`, as the letters they stand for.
A producer leaves `regions` out where the field holds any other character, even beside letters it knows.

`regions` is what the header declares, and the header is often wrong. A game that names a region it does not run in
still names it here. Where the cartridge locks out a console, that lock is in the game's code, not in this key.

## Devices

| Value               | Letter | Device                                            |
| ------------------- | ------ | ------------------------------------------------- |
| `3-button-pad`      | `J`    | The three-button control pad                      |
| `6-button-pad`      | `6`    | The six-button control pad                        |
| `master-system-pad` | `0`    | A Master System control pad                       |
| `analog-joystick`   | `A`    | An analog joystick                                |
| `multitap`          | `4`    | A multitap: Sega's Team Player or EA's 4-Way Play |
| `light-gun`         | `G`    | The Menacer light gun                             |
| `activator`         | `L`    | The Activator                                     |
| `mouse`             | `M`    | A mouse                                           |
| `trackball`         | `B`    | A trackball                                       |
| `tablet`            | `T`    | A tablet                                          |
| `paddle`            | `V`    | A paddle                                          |
| `keyboard`          | `K`    | A keyboard or keypad                              |
| `rs-232`            | `R`    | An RS-232 port                                    |
| `printer`           | `P`    | A printer                                         |
| `cd-rom`            | `C`    | The Mega-CD                                       |
| `floppy`            | `F`    | A floppy drive                                    |

A letter not listed, such as `D`, whose meaning no source settles, is left out. Codemasters' headers list every letter,
`OJKRPTBVFCA`, whatever the game supports. A producer **SHOULD** leave `devices` out for a header like that.

## System type

| Value        | $100              | Meaning                                       |
| ------------ | ----------------- | --------------------------------------------- |
| `mega-drive` | `SEGA MEGA DRIVE` | A Mega Drive cartridge.                       |
| `genesis`    | `SEGA GENESIS`    | A Genesis cartridge.                          |
| `32x`        | `SEGA 32X`        | A 32X cartridge.                              |
| `pico`       | `SEGA PICO`       | A Pico cartridge.                             |
| `tera68k`    | `SEGA TERA68K`    | A Teradrive cartridge for its 68000.          |
| `tera286`    | `SEGA TERA286`    | A Teradrive cartridge for its 80286.          |
| `ssf`        | `SEGA SSF`        | Homebrew for the Everdrive's extended mapper. |
| `ssf2`       | `SEGA SSF2`       | Homebrew for the same.                        |
| `megasd`     | `SEGA MEGASD`     | Homebrew for the MegaSD.                      |
| `everdrive`  | `SEGA EVERDRIVE`  | Homebrew for an Everdrive.                    |
| `megawifi`   | `SEGA MEGAWIFI`   | Homebrew for the MegaWiFi.                    |

The console checks only that the field starts with `SEGA`. A field that is none of these leaves `system_type` out.

## The save

The extra memory field at $1B0 is an `RA` block, or spaces where the cartridge declares none:

| Byte | Content                                                    |
| ---- | ---------------------------------------------------------- |
| 0, 1 | `RA`                                                       |
| 2    | Whether the memory keeps its contents, and on which bytes. |
| 3    | $20 for SRAM, $40 for EEPROM.                              |
| 4-7  | The start address.                                         |
| 8-11 | The end address.                                           |

Byte 2 reads `%1x1yz000`. `x` is 1 for memory that keeps its contents and 0 for memory that does not. `yz` is `10` for
even bytes, `11` for odd bytes, `00` for both, and `01` for neither, as a serial EEPROM is wired.

Retail SRAM is usually `$F8 $20`: kept, on odd bytes. Its size is `(end - start + 2) / 2` on odd or even bytes, and
`end - start + 1` on both. A block that keeps its contents gives a `save` entry, and `lanes` says which bytes it sits
on. An EEPROM on neither has no `lanes`.

The block is what the developer typed, not what is on the board. Emulators keep tables of where it is wrong:

- It declares more than the chip holds. Electronic Arts' headers declare 32 KiB for 8 KiB chips.
- It is absent from a cartridge that has memory, as on PGA Tour Golf and Buck Rogers.
- It declares memory a cartridge does not have, or uses differently. Pugsy writes to a RAM it lacks as copy protection.
- It never says whether a battery keeps the memory. Sonic the Hedgehog 3 saves to FRAM, which needs none.
- It never gives an EEPROM's size or wiring.

A producer **SHOULD** check the block against a table of these exceptions, such as
[Genesis Plus GX's](https://github.com/ekeeke/Genesis-Plus-GX) `sram.c` or ares's `mega-drive.cpp`. It **SHOULD** leave
`save` and `lanes` out for a cartridge that neither the board nor such a table vouches for. It **SHOULD** write an
EEPROM's size and `part` only from one of them. The EEPROMs found on retail cartridges run from an X24C01 or 24C01 of
128 bytes to a 24C65 of 8 KiB. Two games, Barkley Shut Up and Jam 2 and Unnecessary Roughness '95, have an M28C16 of 2
KiB, on odd bytes.

On a 32X cartridge the same block applies. NFL Quarterback Club has a 24C02 of 256 bytes, and NBA Jam Tournament Edition
a 24C04 of 512 bytes. No Pico cartridge is known to keep a save. No cartridge in this kind has a clock.

## The board

`mapper` names a board that switches banks or reaches through to another cartridge. A board that does neither is `none`.

| Value     | Board                                                                     |
| --------- | ------------------------------------------------------------------------- |
| `none`    | No mapper.                                                                |
| `ssf2`    | Sega's mapper for Super Street Fighter II, with its registers at $A130F3. |
| `realtec` | Realtec's.                                                                |
| `t-5740`  | The T-5740 bank-shift board.                                              |
| `lock-on` | Sonic & Knuckles, which runs a cartridge locked on top of it.             |

`eeprom_wiring` says which lines of the bus carry an EEPROM's data and clock, which differ by publisher.

| Value         | Wiring                                                                        |
| ------------- | ----------------------------------------------------------------------------- |
| `sega`        | Sega's: Wonder Boy in Monster World, Mega Man: The Wily Wars.                 |
| `ea`          | Electronic Arts': Rings of Power, NHLPA Hockey '93.                           |
| `acclaim-16m` | Acclaim's 16-megabit board: NBA Jam.                                          |
| `acclaim-32m` | Acclaim's 32-megabit board: NBA Jam Tournament Edition, NFL Quarterback Club. |
| `codemasters` | Codemasters', on the J-Cart: Micro Machines 2.                                |

| `features`   | The cartridge has                                                                |
| ------------ | -------------------------------------------------------------------------------- |
| `j-cart`     | Two more control pad ports, on Codemasters' J-Cart.                              |
| `microphone` | A modem game's microphone, which the modem field at $1BC names.                  |
| `modem`      | Support for the Mega Modem, which the modem field at $1BC names.                 |
| `svp`        | The SVP chip, a Samsung SSP1601 DSP. `SV` at $1C8 marks it, as on Virtua Racing. |

None of `mapper`, `eeprom_wiring` or `j-cart` is in the header. A producer writes them from the board or a database.

## Not carried

- **The checksum** at $18E, a sum of every word after $200. It verifies a dump.
- **The ROM and RAM address ranges** at $1A0 and $1A8. The dump's length gives the ROM's size.
- **The modem field's publisher, game number and version**, a key for matchmaking rather than for the game.
- **The 32X's second header** at $3C0. Its module name and version have no settled meaning in retail games.

## Example

A header that declares, at $1B0, `RA` `$F8 $20` from $200001 to $203FFF, on a board where a battery keeps the RAM. Its
region field reads `JUE`, its devices `J`, and its system type `SEGA GENESIS`.

```text
{
  0: "genesis",
  1: [{ 0: "sram", 1: 8192 }],
  15: ["domestic-ntsc", "overseas-ntsc", "overseas-pal"],
  16: ["3-button-pad"],
  17: "genesis",
  18: "odd",
}
```
