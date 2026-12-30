---
title: Media
description:
  What a game's cartridge, card, disc or board is, read from its header or its hardware, under the medium key of a game
  map.
sidebar:
  label: Overview
  order: 0
---

The [`game`](/specifications/bundle/#game-hints-map) map's `medium` key describes the cartridge, card, disc or board a
game shipped on. It holds what the medium's header says, parsed into values a consumer can use without knowing the
header's layout. It also holds what the hardware is, such as an NES cartridge's mapper and memory, or a GBA cartridge's
save chip.

The key is optional. Only a producer with the ROM, the disc or the hardware in hand can write it. An emulator that
loaded the ROM has what it needs. A tool that only ever sees a save file does not, and leaves the key out. The exception
is a save that names the title it belongs to, as a [Wii save](/specifications/saves/#a-wii-save) does. The tool then
writes what the save gives and nothing else.

## What it describes

`medium` describes the release, as it was made. It never describes:

- **One copy of it.** A disk's write count, a cartridge's serial number, a chip's unique ID or a key bound to one
  console stay out. Two copies of one release carry the same `medium`, as two saves of one game carry the same `game`.
- **A file holding it.** A dump format's own version, its flags about the file and its padding stay out. What a dump
  format's header says about the medium belongs here. An iNES header's mapper is a fact about the cartridge. A ROM is
  [hashed](/specifications/bundle/#game-hints-map) without that header, so this is where the fact survives.
- **The console.** A clock or memory the console keeps for every game is not the medium's.

A fact can come from the medium's own header, from a header a dump format puts in front of it, from the hardware, or
from a database built from the hardware. These do not always agree. A Mega Drive header can declare save RAM the
cartridge does not have, and a Game Boy header can give the wrong RAM size. A key that names a field of the medium's own
header holds what that header holds, as a product code or a version does. Any other key holds what the medium is.

- A producer **MUST NOT** write a value it knows is wrong.
- A producer **SHOULD** leave out a key it cannot vouch for rather than copy a header known to misstate it. Each kind's
  page says which of its keys those are.

## Keys

| Key | Name    | Type  | Notes                                                                                                   |
| --- | ------- | ----- | ------------------------------------------------------------------------------------------------------- |
| 0   | `kind`  | text  | Which kind of medium this is, and so which page defines its keys from 8 up. One of [the kinds](#kinds). |
| 1   | `save`  | array | The memory the medium keeps a save in, one [entry](#save) per chip. Empty when it keeps none.           |
| 2   | `clock` | text  | The medium's own real-time clock, named as below.                                                       |

Keys 1 and 2 mean the same in every kind, so a consumer can read them without knowing the kind. Keys 3 to 7 are kept for
later keys that mean the same in every kind. A kind numbers its own keys from 8, and its page and schema define them.

`medium` also takes [extension keys](/specifications/universal-saves-format/#extensions). A consumer **MUST** round-trip
unchanged a `medium` of a kind it does not know. It **MAY** still read that medium's `save` and `clock`.

### `save`

Each entry is a map:

| Key | Name    | Type | Notes                                                                                 |
| --- | ------- | ---- | ------------------------------------------------------------------------------------- |
| 0   | `type`  | text | `sram`, `fram`, `eeprom`, `flash` or `nand`.                                          |
| 1   | `size`  | uint | The chip's capacity in bytes. A memory of 4-bit cells counts each cell as one.        |
| 2   | `part`  | text | The chip's part number, as its maker prints it: `24C02`, `93C46`, `MX29L010`.         |
| 3   | `width` | uint | 4, 8 or 16: the bits in one cell, where the chip has a choice of them or it is not 8. |
| 4   | `name`  | text | The last segment of the `path` of the save part holding the chip's contents.          |

The types:

- `sram` is static RAM a battery keeps. RAM with no battery keeps no save and is not an entry. A kind's page can still
  give its size under a key of its own.
- `fram` is ferroelectric RAM, which needs no battery.
- `eeprom` is an EEPROM, serial or parallel.
- `flash` is flash memory. Where the game runs from the same chip and saves into it, as a Neo Geo Pocket cartridge does,
  the entry is that chip, at its full size.
- `nand` is NAND flash, as on some DS cards.

`size` is the chip's, not the save's: an MBC2's 512 4-bit cells give 512, with a `width` of 4. `part` tells apart chips
a game can detect, such as two 128 KiB flash chips that report different IDs. `width` is absent for the usual 8 bits. A
93C46 EEPROM organised as 64 16-bit words has a `width` of 16. `name` ties an entry to the save part that holds its
contents, where a save is one part per chip, as an [arcade board's](/specifications/saves/#when-there-is-more-than-one)
is. That part's `path` ends with it. A kind's page says where the name comes from.

Most media have one entry. Where there are more, they are in the order the kind's page gives. An empty array says the
medium keeps no save; an absent key says nothing either way. A kind whose media never keep a save, such as a disc, says
so on its page. Its `save` is then an empty array. Where a game has no physical medium, such as a download or a file an
engine runs, `save` is absent.

`save` describes the medium, not this bundle. A save part's payload holds what was in that memory, laid out as the
[part](/specifications/saves/) says, and need not match an entry byte for byte.

### `clock`

The medium's clock is named as the [`x.1sav.rtc`](/specifications/extensions/x.1sav.rtc/) family names its chip key, by
the label after `x.1sav.rtc.`: `mbc3`, `huc3`, `tc8521`, `tpp1`, `s3511a`, `srtc`, `rtc4513`, `joybus`. A clock with no
chip key yet is named by a [slug](/specifications/common-types/slug/) its kind's page gives. A medium with no clock
leaves the key out, and a console's clock is never the medium's.

## Values

These rules hold for every kind's keys:

- A size is in bytes, as an unsigned integer, never a header's code for it. A Game Boy header's `$03` RAM size is
  `32768`.
- A choice among fixed values is a [slug](/specifications/common-types/slug/) the kind's page lists, such as
  `"vertical"` for an NES cartridge's mirroring. A number from a list another body keeps stays that body's number, and
  the kind's page names the body. An NES mapper is nesdev's number for it.
- A set of slugs is an array holding each once, in ascending order of their UTF-8 bytes. An empty set is left out.
- Text is decoded from the header's character set into Unicode. The padding the header uses at its end, such as spaces,
  NULs or `$FF` bytes, is removed. A field that holds only padding is left out. A code, such as a game code or a maker
  code, keeps every character the header gives it.
- Shift JIS is read as the [Encoding Standard](https://encoding.spec.whatwg.org/#shift_jis) reads it, so
  $5C is `\` and $7E is `~`. GB2312 is read as GBK, which holds it. A field that does not decode, or that decodes to a
  control character or a private-use one, is left out.
- A date is a year, a year and month, or a full date, as text: `"1994"`, `"1994-11"`, `"1994-11-22"`.
- A flag is a boolean. A kind's page says whether one that is false is written or left out.

Each kind's schema describes one version of these specifications exactly, as the
[format's own schema](/specifications/universal-saves-format-cddl/) does. A key or a slug a later version adds fails it,
and a consumer round-trips the value. These pages bind producers only. The format's own schema checks `kind`, `save` and
`clock`, and a bundle whose kind's keys break their page is not malformed. A consumer that cannot read a key of a kind
it knows ignores that key.

## Kinds

| Kind                                                          | Systems                                                 | What it carries                                                                                  |
| ------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| [`3ds`](/specifications/media/3ds/)                           | `3ds`, `new-3ds`                                        | Product code, title ID, names, regions, card kind, save size, New 3DS use                        |
| [`ags`](/specifications/media/ags/)                           | `ags`                                                   | Title, unique id and GUID, engine version, save folder, native resolution and colour depth       |
| [`apple-ii`](/specifications/media/apple-ii/)                 | `apple-ii`, `apple-iigs`                                | From a WOZ image: the machines it runs on, the RAM it needs, and its boot sector format          |
| [`arduboy`](/specifications/media/arduboy/)                   | `arduboy`                                               | Title, author, version and target device, from `info.json` or an FX slot header                  |
| [`astrocade`](/specifications/media/astrocade/)               | `astrocade`                                             | The title the menu header at $2000 points at                                                     |
| [`atari-2600`](/specifications/media/atari-2600/)             | `atari-2600`                                            | Stella's bank-switching name, TV format, cartridge RAM, SaveKey use                              |
| [`atari-5200`](/specifications/media/atari-5200/)             | `atari-5200`                                            | Title and year from the $BFE8 trailer, and the CAR board type                                    |
| [`atari-7800`](/specifications/media/atari-7800/)             | `atari-7800`                                            | A78 mapper and $4000 option, sound chips, TV, controllers, HSC and SaveKey                       |
| [`atari-800`](/specifications/media/atari-800/)               | `atari-800`                                             | The board, by atari800's CAR type number                                                         |
| [`atari-jaguar`](/specifications/media/atari-jaguar/)         | `atari-jaguar`                                          | No keys of its own: the 93C46 save EEPROM, from a database                                       |
| [`atari-lynx`](/specifications/media/atari-lynx/)             | `atari-lynx`                                            | LNX bank sizes, rotation, AUDIN banking, and the EEPROM's part and width                         |
| [`bbc-micro`](/specifications/media/bbc-micro/)               | `bbc-micro`, `acorn-electron`                           | A paged ROM's title, version and copyright, and a UEF's target machine                           |
| [`c128`](/specifications/media/c128/)                         | `c128`                                                  | VICE's C128 CRT hardware type and subtype                                                        |
| [`c64`](/specifications/media/c64/)                           | `c64`                                                   | VICE's C64 CRT hardware type, subtype, a generic cartridge's startup mode                        |
| [`casio-loopy`](/specifications/media/casio-loopy/)           | `casio-loopy`                                           | No keys of its own: the SRAM whose range the header gives                                        |
| [`cd-i`](/specifications/media/cd-i/)                         | `cd-i`                                                  | Album, volume and publisher, disc n of m, creation date, start program                           |
| [`colecovision`](/specifications/media/colecovision/)         | `colecovision`                                          | Name, maker and year from $8024, and the board                                                   |
| [`commander-x16`](/specifications/media/commander-x16/)       | `commander-x16`                                         | The `.crt` header's description, author, copyright and version, and its ROM, RAM and NVRAM sizes |
| [`commodore-plus-4`](/specifications/media/commodore-plus-4/) | `commodore-plus-4`                                      | VICE's Plus/4 CRT hardware type and subtype                                                      |
| [`dreamcast`](/specifications/media/dreamcast/)               | `dreamcast`                                             | IP.BIN: product, version, date, disc n of m, areas, required controls, peripherals               |
| [`easyrpg`](/specifications/media/easyrpg/)                   | `easyrpg`                                               | Game title, the RPG Maker engine, its patches and code page, which decide how its saves read     |
| [`fds`](/specifications/media/fds/)                           | `fds`                                                   | Disk info block: game code, licensee, version, game type, date, sides, disk colour               |
| [`flash`](/specifications/media/flash/)                       | `flash`                                                 | SWF version, the ActionScript machine it needs (`avm`), and stage size                           |
| [`game-com`](/specifications/media/game-com/)                 | `game-com`                                              | Program name, the program ID saves are kept under, data-only flag                                |
| [`gb`](/specifications/media/gb/)                             | `gb`, `gbc`                                             | Header at $0100: title, codes, licensee, Color and SGB flags, mapper, RAM, clock, features       |
| [`gba`](/specifications/media/gba/)                           | `gba`                                                   | Header codes and version, the save library, save chip, S-3511A clock, GPIO sensors               |
| [`gc`](/specifications/media/gc/)                             | `gc`                                                    | Game code, maker, disc number, version, region, audio streaming                                  |
| [`genesis`](/specifications/media/genesis/)                   | `genesis`, `sega-32x`, `sega-pico`                      | Header at $100: titles, serial, regions, devices; RA save, byte lanes, mapper, EEPROM wiring     |
| [`intellivision`](/specifications/media/intellivision/)       | `intellivision`                                         | Title and year, hardware needed or used, LTO mapper, JLP mode and flash                          |
| [`ique-player`](/specifications/media/ique-player/)           | `ique-player`                                           | Content ID, title, the save chips and Controller Paks its CMD asks for                           |
| [`j2me`](/specifications/media/j2me/)                         | `j2me`                                                  | MIDlet name, vendor and version, profile, configuration and data size                            |
| [`mame`](/specifications/media/mame/)                         | `mame`                                                  | ROMs and their hashes, disks, BIOS set, year, maker; processors, sound chips and screens         |
| [`mastersystem`](/specifications/media/mastersystem/)         | `mastersystem`, `sega-gg`                               | TMR SEGA product code, version, region; SDSC fields; mapper, peripherals, FM                     |
| [`msx`](/specifications/media/msx/)                           | `msx`, `msx2`, `msx2-plus`, `msx-turbo-r`               | openMSX's ROM type name, its SRAM, and a BASIC-in-ROM flag                                       |
| [`n-gage`](/specifications/media/n-gage/)                     | `n-gage`                                                | The application's UID3, and its version where a SIS file gives one                               |
| [`n64`](/specifications/media/n64/)                           | `n64`                                                   | Title, game code, destination, version, CIC, save chip, accessories, Expansion Pak               |
| [`n64dd`](/specifications/media/n64dd/)                       | `n64dd`                                                 | Game code, company, version, region, disk type and the writable area's size                      |
| [`nds`](/specifications/media/nds/)                           | `nds`, `dsi`                                            | Title, codes, unit, DS and DSi regions, ROM size, save chip, DSiWare save sizes                  |
| [`neogeo`](/specifications/media/neogeo/)                     | `neogeo`, `neogeo-cd`                                   | NGH number, P-ROM size, and the game's backup RAM block size                                     |
| [`nes`](/specifications/media/nes/)                           | `nes`                                                   | NES 2.0's mapper, submapper, memory, mirroring, timing and console, and the board                |
| [`ngp`](/specifications/media/ngp/)                           | `ngp`, `ngpc`                                           | Title, catalog and sub-catalog, license, colour, and the flash chip a save lives in              |
| [`pcfx`](/specifications/media/pcfx/)                         | `pcfx`                                                  | Boot header title, maker name and date                                                           |
| [`pico-8`](/specifications/media/pico-8/)                     | `pico-8`                                                | Title and author from the comment convention, and the `cartdata` id it saves under               |
| [`playdate`](/specifications/media/playdate/)                 | `playdate`                                              | `pdxinfo` name, author, description, bundle ID, version and build number                         |
| [`pokemon-mini`](/specifications/media/pokemon-mini/)         | `pokemon-mini`                                          | Title, game code and ROM size; the save is in the console, so `save` is empty                    |
| [`ps2`](/specifications/media/ps2/)                           | `ps2`                                                   | Boot file name, VER, VMODE video, CD or DVD-5 or DVD-9, disc n of m                              |
| [`ps3`](/specifications/media/ps3/)                           | `ps3`                                                   | Title id, title, versions, disc n of m, parental level, firmware, output formats                 |
| [`ps4`](/specifications/media/ps4/)                           | `ps4`                                                   | Title and content ids, title, versions, parental level, firmware, features                       |
| [`ps5`](/specifications/media/ps5/)                           | `ps5`                                                   | Title id, master version, disc count and firmware from bd/param.json                             |
| [`psp`](/specifications/media/psp/)                           | `psp`                                                   | Disc id, title, versions, disc n of m, parental level, required firmware                         |
| [`psvita`](/specifications/media/psvita/)                     | `psvita`                                                | Title and content ids, title, versions, firmware, save quota and save folder                     |
| [`psx`](/specifications/media/psx/)                           | `psx`                                                   | Boot file name, the region its licence names, disc n of m                                        |
| [`satellaview`](/specifications/media/satellaview/)           | `satellaview`                                           | A Memory Pack program's title, maker, program type, map mode, run area and size                  |
| [`saturn`](/specifications/media/saturn/)                     | `saturn`                                                | System ID: maker, product number, version, date, disc n of m, areas, peripherals                 |
| [`sega-cd`](/specifications/media/sega-cd/)                   | `sega-cd`                                               | Mega Drive-style header, plus the region its security code boots in                              |
| [`snes`](/specifications/media/snes/)                         | `snes`                                                  | Header codes, country, map mode, speed, ROM and RAM, coprocessor, S-RTC or RTC-4513, board       |
| [`solarus`](/specifications/media/solarus/)                   | `solarus`                                               | Quest title, author, version and release date, `write_dir`, engine format, and quest size        |
| [`sufami-turbo`](/specifications/media/sufami-turbo/)         | `sufami-turbo`                                          | Minicart title, series ID and index for linked saves, speed, ROM and SRAM sizes                  |
| [`super-acan`](/specifications/media/super-acan/)             | `super-acan`                                            | No keys of its own: 32 KiB of battery SRAM on six cartridges                                     |
| [`switch`](/specifications/media/switch/)                     | `switch`                                                | Title ID, versions, names, save owner, account and save data sizes                               |
| [`ti-99-4a`](/specifications/media/ti-99-4a/)                 | `ti-99-4a`                                              | Program-list names, the RPK board name, and RAM a battery keeps                                  |
| [`tic-80`](/specifications/media/tic-80/)                     | `tic-80`                                                | Title, author, description, version and `saveid` tags                                            |
| [`uzebox`](/specifications/media/uzebox/)                     | `uzebox`                                                | `.uze` name, author, year, microcontroller, peripherals, rotation and flip, SPI RAM              |
| [`v-smile`](/specifications/media/v-smile/)                   | `v-smile`                                               | No keys of its own: 128 KiB of SRAM on the Art Studio cartridges                                 |
| [`vectrex`](/specifications/media/vectrex/)                   | `vectrex`                                               | Title lines and year from the `g GCE` header                                                     |
| [`vic-20`](/specifications/media/vic-20/)                     | `vic-20`                                                | VICE's VIC-20 CRT hardware type, subtype, the RAM expansion it needs                             |
| [`vircon32`](/specifications/media/vircon32/)                 | `vircon32`                                              | Title, ROM version and revision, and the Vircon32 version and revision it targets                |
| [`virtualboy`](/specifications/media/virtualboy/)             | `virtualboy`                                            | Title, game code, maker, version and ROM size; RAM only from the pak or a database               |
| [`wii`](/specifications/media/wii/)                           | `wii`                                                   | Game code, maker, disc number, version, region, title ID and IOS                                 |
| [`wii-u`](/specifications/media/wii-u/)                       | `wii-u`                                                 | Product code, title ID, names, regions, OS, save sizes, accessories                              |
| [`wonderswan`](/specifications/media/wonderswan/)             | `wonderswan`, `wonderswan-color`, `pocket-challenge-v2` | Footer: publisher, game ID, colour, orientation, save type and size, mapper, clock               |
| [`xbox`](/specifications/media/xbox/)                         | `xbox`                                                  | Title id, title, version, disc number, regions, alternate title ids                              |
| [`xbox-360`](/specifications/media/xbox-360/)                 | `xbox-360`                                              | Title and media ids, versions, disc n of m, regions, alternate and set ids                       |
| [`z-machine`](/specifications/media/z-machine/)               | `z-machine`                                             | Version, release, serial and checksum (the three a Quetzal save repeats), and IFID               |
| [`zx-spectrum-next`](/specifications/media/zx-spectrum-next/) | `zx-spectrum-next`                                      | The RAM a NEX program needs and the oldest core it runs on                                       |

## Systems with no kind

These systems have no kind in this version, and a producer leaves `medium` out for their games. A later version adds a
kind where one of them turns out to carry more.

- **No header worth reading, and no save memory on the medium:** `sg-1000`, `sc-3000`, `pcengine`, `supergrafx`,
  `mega-duck`, `channel-f`, `rca-studio-ii`, `odyssey2`, `videopac-plus`, `gamate`, `watara-supervision`,
  `arcadia-2001`, `creativision`, `apf-m1000`, `adventure-vision`, `bandai-super-vision-8000`, `cassette-vision`,
  `casio-pv-1000`, `my-vision`, `interton-vc-4000`, `hartung-game-master`, `game-king`, `socrates`, `tv-boy`,
  `amstrad-gx4000`.
- **No medium of their own, because the games are built in:** `game-and-watch`, `c64-dtv`.
- **Only a name, which the `game` map's `title` holds, or a code its `serial` holds:** `pcenginecd`, `visual-memory`,
  `pocketstation`, `3do`, `amiga-cd32`, `cdtv`, `uxn`, `puzzlescript`, `mugen`.
- **An id a catalog assigns, which goes in the `game` map's `game_id`:** `scummvm`.
- **What would identify the release is encrypted, confidential, or not documented well enough to specify:** `xbox-one`,
  `xbox-series`, `zeebo`, `switch-2`, `sega-ai`, `sega-beena`, `mega-ld`, `pc-engine-ld`, `playdia`, `nuon`,
  `hyperscan`, `gp32`, `super-cassette-vision`, `leapster`.
- **Executables or discs that carry no facts about the release:** `gizmondo`, `gp2x`, `pippin`, `atari-jaguar-cd`,
  `game-wave`, `v-flash`.
- **Software on tape or disk, whose images hold file names rather than facts about a release:** `amstrad-cpc`,
  `coleco-adam`, `zx-spectrum`, `amiga`, `amiga-aga`, `atari-st`, `atari-falcon`, `acorn-archimedes`, `acorn-atom`,
  `apogee-bk-01`, `bbc-bridge-companion`, `camputers-lynx`, `casio-pv-2000`, `chip-8`, `coco`, `coco-3`, `dragon-32`,
  `colour-genie`, `commodore-pet`, `dos`, `elektronika-bk`, `enterprise-128`, `fm-7`, `fm-towns`, `galaksija`,
  `game-pocket-computer`, `gametank`, `hitachi-basic-master`, `homelab`, `interact`, `iq151`, `jupiter-ace`,
  `laser-310`, `lowres-nx`, `lutro`, `mattel-aquarius`, `mc-10`, `memotech-mtx`, `microw8`, `national-jr-100`, `ondra`,
  `openbor`, `oric`, `orao`, `p-ece`, `pc-6001`, `pc-8001`, `pc-88`, `pc-98`, `philips-p2000`, `pmd-85`, `pyxel`,
  `rx-78`, `sam-coupe`, `sharp-mz-700`, `sharp-mz-800`, `sharp-mz-80k`, `sharp-mz-2000`, `sharp-mz-2500`, `sharp-x1`,
  `sinclair-ql`, `sony-smc-777`, `sord-m5`, `specialist`, `spectravideo`, `tandy-vis`, `tatung-einstein`, `thomson-mo`,
  `thomson-to`, `tomy-tutor`, `trs-80`, `tsconf`, `uknc`, `vector-06c`, `videobrain`, `videoton-tvc`, `wasm-4`,
  `x68000`, `zx81`.
