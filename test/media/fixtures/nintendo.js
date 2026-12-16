// Fixtures for the kinds in this family, each against its own schema. See
// ../fixtures.js for the shape of an entry.

import { medium, memory } from "./helpers.js";

// The Legend of Zelda on NES-SNROM: MMC1, CHR RAM, and 8 KiB a battery keeps.
const ZELDA = {
  1: [memory("sram", 8192)],
  8: 1,
  10: "NES-SNROM",
  11: 131072,
  12: 0,
  14: 8192,
  16: "mapper",
  17: "ntsc",
  18: "nes",
};

// NROM-256: 32 KiB of PRG ROM, 8 KiB of CHR ROM, wired for vertical mirroring.
const NROM = { 11: 32768, 12: 8192, 16: "vertical" };

// The North American Pokemon Crystal: an MBC3 with a clock.
const CRYSTAL = {
  1: [memory("sram", 32768)],
  2: "mbc3",
  8: "PM_CRYSTAL",
  9: "BYTE",
  10: "01",
  11: 0,
  12: "overseas",
  13: "only",
  14: false,
  15: "mbc3",
  16: 2097152,
};

export const kinds = {
  nes: {
    valid: {
      // The page's example.
      zelda: medium("nes", ZELDA),
      // A mapper with its sizes and mirroring is enough.
      "mapper-and-what-it-needs": medium("nes", { 8: 4, 11: 262144, 12: 131072, 16: "mapper" }),
      // Sizes alone, from a producer with no mapper to give.
      "sizes-without-a-mapper": medium("nes", { 11: 131072, 12: 0, 14: 8192 }),
      // Bandai's LZ93D50 with a 24C02, which NES 2.0 counts as PRG-NVRAM.
      "eeprom-board": medium("nes", {
        1: [memory("eeprom", 256, "24C02")],
        8: 16,
        9: 5,
        11: 262144,
        12: 262144,
        16: "mapper",
      }),
      // A Vs. System board names its PPU and its hardware.
      "vs-system": medium("nes", {
        8: 99,
        11: 32768,
        12: 8192,
        16: "four-screen",
        18: "vs-system",
        19: "rp2c04-0001",
        20: "unisystem",
      }),
      // The 12-bit ceiling, and the largest submapper.
      "largest-numbers": medium("nes", { 8: 4095, 9: 15, ...NROM }),
      // A PlayChoice-10 board's instruction ROM, and a Zapper in the port.
      "misc-rom-and-zapper": medium("nes", { 8: 0, ...NROM, 18: "playchoice-10", 21: 8, 22: 1 }),
      "extension-key": medium("nes", { 8: 0, ...NROM, "x.example.note": "dumped twice" }),
    },
    invalid: {
      "mapper-past-12-bits": medium("nes", { 8: 4096, ...NROM }),
      "submapper-past-4-bits": medium("nes", { 8: 1, 9: 16, ...NROM }),
      "mapper-as-text": medium("nes", { 8: "MMC1", ...NROM }),
      // A mapper comes with its sizes and mirroring, and a submapper with a mapper.
      "mapper-alone": medium("nes", { 8: 4 }),
      "mapper-without-prg-rom": medium("nes", { 8: 0, 12: 8192, 16: "vertical" }),
      "mapper-without-chr-rom": medium("nes", { 8: 0, 11: 32768, 16: "vertical" }),
      "mapper-without-mirroring": medium("nes", { 8: 0, 11: 32768, 12: 8192 }),
      "submapper-without-a-mapper": medium("nes", { 9: 1, ...NROM }),
      "prg-rom-of-nothing": medium("nes", { 11: 0 }),
      "chr-nvram-of-nothing": medium("nes", { 15: 0 }),
      "mirroring-unknown": medium("nes", { 16: "diagonal" }),
      "timing-in-capitals": medium("nes", { 17: "NTSC" }),
      "console-unknown": medium("nes", { 18: "famicom" }),
      "vs-ppu-unknown": medium("nes", { 18: "vs-system", 19: "rp2c02" }),
      "expansion-unspecified": medium("nes", { 21: 0 }),
      "misc-roms-none": medium("nes", { 22: 0 }),
      "misc-roms-four": medium("nes", { 22: 4 }),
      "board-empty": medium("nes", { 10: "" }),
      "kind-wrong": medium("gb", { 8: 1 }),
      "key-not-assigned": medium("nes", { 23: 1 }),
      "key-kept-for-every-kind": medium("nes", { 3: 1 }),
    },
  },

  gb: {
    valid: {
      // The page's example.
      crystal: medium("gb", CRYSTAL),
      // An MBC2's 512 4-bit cells, which $0149 does not count.
      mbc2: medium("gb", { 1: [memory("sram", 512, undefined, 4)], 15: "mbc2", 16: 262144 }),
      // An MBC7's EEPROM, and the features its mapper implies, listed anyway.
      mbc7: medium("gb", {
        1: [memory("eeprom", 256, "93LC56", 16)],
        13: "enhanced",
        15: "mbc7",
        18: ["accelerometer", "rumble"],
      }),
      // An MBC6 keeps a save in two chips, its RAM first.
      mbc6: medium("gb", { 1: [memory("sram", 32768), memory("flash", 1048576, "MX29F008")], 15: "mbc6" }),
      // An old licensee code is a byte.
      "old-licensee": medium("gb", { 8: "TETRIS", 10: 1, 12: "japan", 13: "none", 14: false, 15: "none", 16: 32768 }),
      // RAM with no battery keeps no save, and an empty `save` says so.
      "ram-without-a-battery": medium("gb", { 1: [], 15: "mbc1", 17: 8192 }),
    },
    invalid: {
      "game-code-too-short": medium("gb", { 9: "BYT" }),
      "game-code-in-lower-case": medium("gb", { 9: "byte" }),
      "licensee-past-a-byte": medium("gb", { 10: 256 }),
      "licensee-of-three-characters": medium("gb", { 10: "001" }),
      "version-past-a-byte": medium("gb", { 11: 256 }),
      "destination-unknown": medium("gb", { 12: "europe" }),
      "cgb-as-a-flag": medium("gb", { 13: true }),
      "sgb-as-a-byte": medium("gb", { 14: 3 }),
      "mapper-unknown": medium("gb", { 15: "mbc4" }),
      "rom-of-nothing": medium("gb", { 16: 0 }),
      "features-empty": medium("gb", { 18: [] }),
      "feature-unknown": medium("gb", { 18: ["tilt"] }),
      "title-empty": medium("gb", { 8: "" }),
    },
    sets: [18],
  },

  fds: {
    valid: {
      // The page's example.
      zelda: medium("fds", { 8: "ZEL", 9: 1, 10: 0, 11: "normal", 13: 2, 14: "yellow" }),
      // A disk made for an event, dated once its era is known.
      "event-disk": medium("fds", { 8: "EVT", 11: "event", 12: "1987-03-12", 14: "blue" }),
      // A code keeps a space the disk gives it.
      "code-with-a-space": medium("fds", { 8: "A B", 12: "1988" }),
      // A disk is the save, and `save` has no type for one, so it is absent.
      "prototype-with-four-sides": medium("fds", { 13: 4, 14: "prototype" }),
    },
    invalid: {
      "game-code-too-long": medium("fds", { 8: "ZELD" }),
      "game-code-not-ascii": medium("fds", { 8: "ゼルダ" }),
      "licensee-past-a-byte": medium("fds", { 9: 256 }),
      "version-past-a-byte": medium("fds", { 10: 256 }),
      "game-type-unknown": medium("fds", { 11: "unknown" }),
      "manufactured-as-bcd": medium("fds", { 12: "610221" }),
      "manufactured-month-13": medium("fds", { 12: "1986-13" }),
      "sides-none": medium("fds", { 13: 0 }),
      "disk-type-unknown": medium("fds", { 14: "pink" }),
      "kind-wrong": medium("nes", { 8: "ZEL" }),
    },
  },

  snes: {
    valid: {
      // The page's example.
      "super-mario-world": medium("snes", {
        1: [memory("sram", 2048)],
        8: "SUPER MARIOWORLD",
        10: 1,
        11: 0,
        12: "north-america",
        13: "lorom",
        14: false,
        15: 524288,
      }),
      // An extended header: a new maker code and a four-letter game code.
      "extended-header": medium("snes", { 9: "AYIE", 10: "01", 13: "hirom", 14: true, 15: 3145728 }),
      // The oldest game codes are two letters.
      "two-letter-code": medium("snes", { 9: "MW", 18: "SHVC-1A3M-30" }),
      // A GSU whose RAM no battery keeps, and whose variant is known.
      "gsu-work-ram": medium("snes", { 1: [], 16: 32768, 17: "mario-chip-1" }),
      // An ST010 keeps a save in itself, after the cartridge's RAM.
      st010: medium("snes", {
        1: [memory("sram", 2048), memory("sram", 4096, undefined, 16)],
        17: "st010",
      }),
      // An SPC7110 board with its RTC-4513.
      "spc7110-with-a-clock": medium("snes", {
        1: [memory("sram", 8192)],
        2: "rtc4513",
        13: "hirom-spc7110",
        17: "spc7110",
      }),
      // The S-RTC is a clock, not a coprocessor.
      "s-rtc": medium("snes", { 1: [memory("sram", 2048)], 2: "srtc" }),
    },
    invalid: {
      "game-code-of-three": medium("snes", { 9: "ABC" }),
      "game-code-padded": medium("snes", { 9: "MW  " }),
      "maker-past-a-byte": medium("snes", { 10: 256 }),
      "maker-in-lower-case": medium("snes", { 10: "ab" }),
      "country-unknown": medium("snes", { 12: "common" }),
      "map-mode-unknown": medium("snes", { 13: "mode-20" }),
      "fast-as-a-number": medium("snes", { 14: 1 }),
      "rom-of-nothing": medium("snes", { 15: 0 }),
      "ram-of-nothing": medium("snes", { 16: 0 }),
      "coprocessor-unknown": medium("snes", { 17: "super-fx" }),
      "coprocessors-as-a-list": medium("snes", { 17: ["sa1"] }),
      "title-empty": medium("snes", { 8: "" }),
    },
  },

  satellaview: {
    valid: {
      // The page's example.
      program: medium("satellaview", { 10: "65c816", 11: "lorom", 12: "flash", 13: false, 14: false, 15: 1048576 }),
      // Tokens for the BS-X's interpreter, copied into PSRAM to run.
      "interpreter-in-psram": medium("satellaview", { 8: "BS ガイド", 9: "01", 10: "interpreter", 12: "psram" }),
    },
    invalid: {
      "maker-of-one": medium("satellaview", { 9: "1" }),
      "program-unknown": medium("satellaview", { 10: "spc700" }),
      "map-mode-exhirom": medium("satellaview", { 11: "exhirom" }),
      "runs-from-rom": medium("satellaview", { 12: "rom" }),
      "receiver-off-as-a-bit": medium("satellaview", { 13: 1 }),
      "size-of-nothing": medium("satellaview", { 15: 0 }),
    },
  },

  "sufami-turbo": {
    valid: {
      // The page's example.
      minicart: medium("sufami-turbo", { 1: [memory("sram", 8192)], 9: 1, 10: 1, 11: false, 12: 524288 }),
      // A minicart with no SRAM keeps no save.
      "no-sram": medium("sufami-turbo", { 1: [], 8: "ポイポイ忍者", 11: true, 12: 1048576 }),
      // The series is 24 bits.
      "largest-series": medium("sufami-turbo", { 9: 16777215, 10: 255 }),
    },
    invalid: {
      "series-past-24-bits": medium("sufami-turbo", { 9: 16777216 }),
      "index-past-a-byte": medium("sufami-turbo", { 10: 256 }),
      "fast-as-a-number": medium("sufami-turbo", { 11: 1 }),
      "rom-of-nothing": medium("sufami-turbo", { 12: 0 }),
      "features-byte": medium("sufami-turbo", { 13: 1 }),
    },
  },

  gba: {
    valid: {
      // The page's example.
      ruby: medium("gba", {
        1: [memory("flash", 131072)],
        2: "s3511a",
        8: "POKEMON RUBY",
        9: "AXVE",
        10: "01",
        11: 0,
        12: 16777216,
        13: "FLASH1M_V103",
      }),
      // FRAM where the library says SRAM, read off the chip.
      "fram-from-the-chip": medium("gba", {
        1: [memory("fram", 32768, "MB85R256")],
        13: "SRAM_V113",
        14: ["gyro", "rumble"],
      }),
      // An 8 KiB EEPROM, a clock and a solar sensor.
      boktai: medium("gba", { 1: [memory("eeprom", 8192)], 2: "s3511a", 13: "EEPROM_V122", 14: ["solar"] }),
      // A library string, and no `save` written from it.
      "library-only": medium("gba", { 13: "FLASH512_V131" }),
      // A cartridge with no save memory at all.
      "no-save": medium("gba", { 1: [], 12: 4194304 }),
    },
    invalid: {
      "game-code-too-long": medium("gba", { 9: "AXVEE" }),
      "maker-as-a-number": medium("gba", { 10: 1 }),
      "version-past-a-byte": medium("gba", { 11: 256 }),
      "rom-of-nothing": medium("gba", { 12: 0 }),
      "library-for-the-clock": medium("gba", { 13: "SIIRTC_V001" }),
      "library-for-fram": medium("gba", { 13: "SRAM_F_V100" }),
      "library-without-a-version": medium("gba", { 13: "FLASH1M" }),
      "features-empty": medium("gba", { 14: [] }),
      "feature-unknown": medium("gba", { 14: ["accelerometer"] }),
      "title-empty": medium("gba", { 8: "" }),
    },
    sets: [14],
  },

  virtualboy: {
    valid: {
      // The page's example.
      pak: medium("virtualboy", { 1: [], 10: "01", 11: 0, 12: 2097152 }),
      // RAM a battery keeps, as a producer with the pak in hand reads it.
      "with-ram": medium("virtualboy", { 1: [memory("sram", 8192)], 8: "ゲーム", 9: "VABJ", 11: 1 }),
    },
    invalid: {
      "game-code-of-three": medium("virtualboy", { 9: "VMT" }),
      "maker-as-a-number": medium("virtualboy", { 10: 1 }),
      "version-as-text": medium("virtualboy", { 11: "1.0" }),
      "rom-of-nothing": medium("virtualboy", { 12: 0 }),
    },
  },

  "pokemon-mini": {
    valid: {
      // The page's example.
      cartridge: medium("pokemon-mini", { 1: [], 10: 524288 }),
      "title-and-code": medium("pokemon-mini", { 8: "PUZZLE", 9: "MPZE" }),
    },
    invalid: {
      "game-code-of-three": medium("pokemon-mini", { 9: "MPZ" }),
      "rom-of-nothing": medium("pokemon-mini", { 10: 0 }),
      "title-empty": medium("pokemon-mini", { 8: "" }),
    },
  },
};
