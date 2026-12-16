// Fixtures for the kinds in this family, each against its own schema. See
// ../fixtures.js for the shape of an entry.

import { medium, memory } from "./helpers.js";

export const kinds = {
  ags: {
    valid: {
      // The page's example.
      example: medium("ags", {
        8: "Example Game",
        9: 1234567,
        10: "{01234567-89AB-CDEF-0123-456789ABCDEF}",
        11: "3.6.0.48",
        12: "Example Game",
        14: 320,
        15: 200,
        16: 32,
      }),
      // `uniqueid` is a signed 32-bit number, at either end of its range.
      "unique-id-negative": medium("ags", { 9: -2147483648, 13: "sav" }),
      "unique-id-largest": medium("ags", { 9: 2147483647, 16: 8 }),
    },
    invalid: {
      "unique-id-past-32-bits": medium("ags", { 9: 2147483648 }),
      "unique-id-as-text": medium("ags", { 9: "1234567" }),
      "color-depth-24": medium("ags", { 16: 24 }),
      "width-of-nothing": medium("ags", { 14: 0 }),
      "title-empty": medium("ags", { 8: "" }),
      "key-not-assigned": medium("ags", { 17: 1 }),
    },
  },

  "apple-ii": {
    valid: {
      // The page's example.
      example: medium("apple-ii", { 8: ["ii-plus", "iie", "iie-enhanced"], 9: 49152, 10: [16] }),
      // A disk that boots in either format.
      "both-sector-formats": medium("apple-ii", { 8: ["ii"], 10: [13, 16] }),
      "iigs-only": medium("apple-ii", { 8: ["iigs"], 9: 524288 }),
    },
    invalid: {
      "machine-unknown": medium("apple-ii", { 8: ["iie-card"] }),
      "machines-empty": medium("apple-ii", { 8: [] }),
      "sectors-out-of-order": medium("apple-ii", { 10: [16, 13] }),
      "sectors-unknown": medium("apple-ii", { 10: [18] }),
      "sectors-as-a-number": medium("apple-ii", { 10: 16 }),
      "ram-of-nothing": medium("apple-ii", { 9: 0 }),
    },
    sets: [8],
  },

  arduboy: {
    valid: {
      // The page's example.
      example: medium("arduboy", { 8: "Example Game", 9: "A. Developer", 10: "1.1", 12: "arduboy-fx" }),
      "classic-with-description": medium("arduboy", { 8: "Example Game", 11: "A short game.", 12: "arduboy" }),
    },
    invalid: {
      "device-as-written": medium("arduboy", { 12: "ArduboyFX" }),
      "device-unknown": medium("arduboy", { 12: "arduboy-color" }),
      "version-as-a-number": medium("arduboy", { 10: 1 }),
    },
  },

  "bbc-micro": {
    valid: {
      // The page's example.
      example: medium("bbc-micro", { 8: "EXAMPLE", 9: 1, 10: "(C)1984 Example" }),
      // A tape, whose UEF names its machine and nothing else.
      tape: medium("bbc-micro", { 11: "bbc-b" }),
    },
    invalid: {
      "version-past-a-byte": medium("bbc-micro", { 9: 256 }),
      "machine-atom": medium("bbc-micro", { 11: "atom" }),
      "machine-as-a-number": medium("bbc-micro", { 11: 2 }),
    },
  },

  "commander-x16": {
    valid: {
      // The page's example.
      example: medium("commander-x16", {
        8: "Example Game",
        9: "A. Developer",
        10: "(c) 2024 A. Developer",
        11: "1.0",
        12: 65536,
        14: 16384,
      }),
      // A producer that knows the chip writes the NVRAM in `save` too.
      "nvram-as-a-save": medium("commander-x16", { 1: [memory("sram", 32768)], 12: 16384, 13: 16384, 14: 32768 }),
    },
    invalid: {
      "rom-of-nothing": medium("commander-x16", { 12: 0 }),
      "nvram-of-nothing": medium("commander-x16", { 14: 0 }),
      "description-empty": medium("commander-x16", { 8: "" }),
    },
  },

  easyrpg: {
    valid: {
      // The page's example.
      example: medium("easyrpg", { 8: "サンプル", 9: "rpg2k3v105", 10: ["maniac"], 11: 932 }),
      "several-patches": medium("easyrpg", { 9: "rpg2k", 10: ["common-this", "dynrpg", "key-patch", "pic-unlock"] }),
      english: medium("easyrpg", { 8: "Example", 9: "rpg2k3e", 11: 1252 }),
    },
    invalid: {
      "engine-unknown": medium("easyrpg", { 9: "rpg2k5" }),
      "patch-unknown": medium("easyrpg", { 10: ["power-mode-2003"] }),
      "patches-empty": medium("easyrpg", { 10: [] }),
      "codepage-zero": medium("easyrpg", { 11: 0 }),
      "codepage-as-text": medium("easyrpg", { 11: "shift-jis" }),
    },
    sets: [10],
  },

  flash: {
    valid: {
      // The page's example.
      example: medium("flash", { 8: 10, 9: 2, 10: 640, 11: 480 }),
      "actionscript-2": medium("flash", { 8: 6, 9: 1, 10: 550, 11: 400 }),
    },
    invalid: {
      "version-zero": medium("flash", { 8: 0 }),
      "version-past-a-byte": medium("flash", { 8: 256 }),
      "avm-3": medium("flash", { 9: 3 }),
      "width-of-nothing": medium("flash", { 10: 0 }),
    },
  },

  j2me: {
    valid: {
      // The page's example.
      example: medium("j2me", { 8: "Example Game", 9: "Example Mobile", 10: "1.0.2", 12: "MIDP-2.0", 13: "CLDC-1.1" }),
      "midp-1-with-a-data-size": medium("j2me", { 8: "Example", 10: "1.0", 12: "MIDP-1.0", 13: "CLDC-1.0", 14: 2048 }),
    },
    invalid: {
      "version-of-one-part": medium("j2me", { 10: "1" }),
      "version-of-four-parts": medium("j2me", { 10: "1.0.0.1" }),
      "profile-in-lower-case": medium("j2me", { 12: "midp-2.0" }),
      "profile-unknown": medium("j2me", { 12: "MIDP-3.0" }),
      "configuration-unknown": medium("j2me", { 13: "CDC-1.0" }),
      "data-size-of-nothing": medium("j2me", { 14: 0 }),
    },
  },

  playdate: {
    valid: {
      // The page's example.
      example: medium("playdate", { 8: "Example Game", 9: "A. Developer", 11: "com.example.game", 12: "1.2", 13: 12 }),
      // A bundle ID keeps the case the game gives it.
      "bundle-id-in-mixed-case": medium("playdate", { 11: "com.Example.MyGame", 13: 0 }),
    },
    invalid: {
      "bundle-id-of-one-label": medium("playdate", { 11: "game" }),
      "bundle-id-with-a-space": medium("playdate", { 11: "com.example.my game" }),
      "build-negative": medium("playdate", { 13: -1 }),
      "build-as-text": medium("playdate", { 13: "12" }),
    },
  },

  "pico-8": {
    valid: {
      // The page's example.
      example: medium("pico-8", { 8: "example game", 9: "by a. developer", 10: "example_highscores" }),
      "cartdata-alone": medium("pico-8", { 10: "x".repeat(64) }),
      "cartdata-with-a-hyphen": medium("pico-8", { 10: "example-game" }),
    },
    invalid: {
      "cartdata-too-long": medium("pico-8", { 10: "x".repeat(65) }),
      "cartdata-in-capitals": medium("pico-8", { 10: "Example" }),
      "cartdata-with-a-dot": medium("pico-8", { 10: "example.game" }),
      "cartdata-empty": medium("pico-8", { 10: "" }),
    },
  },

  solarus: {
    valid: {
      // The page's example.
      example: medium("solarus", {
        8: "Example Quest",
        9: "A. Developer",
        10: "1.0.0",
        11: "2020-04-01",
        13: "example_quest",
        14: "1.6",
        15: 320,
        16: 240,
      }),
      "release-year-only": medium("solarus", { 11: "2019", 14: "1.5.3" }),
    },
    invalid: {
      "release-date-in-another-form": medium("solarus", { 11: "20200401" }),
      "release-month-thirteen": medium("solarus", { 11: "2020-13" }),
      "engine-of-one-part": medium("solarus", { 14: "1" }),
      "height-of-nothing": medium("solarus", { 16: 0 }),
    },
  },

  "tic-80": {
    valid: {
      // The page's example.
      example: medium("tic-80", { 8: "Example Game", 9: "A. Developer", 11: "1.2", 12: "example-game" }),
      "description-only": medium("tic-80", { 10: "A short game." }),
    },
    invalid: {
      "saveid-empty": medium("tic-80", { 12: "" }),
      "version-as-a-number": medium("tic-80", { 11: 1 }),
    },
  },

  uzebox: {
    valid: {
      // The page's example.
      example: medium("uzebox", {
        8: "Example Game",
        9: "A. Developer",
        10: "2012",
        12: "atmega644",
        13: ["mouse"],
        14: ["mouse"],
      }),
      // A cabinet game, turned and mirrored, that wants SPI RAM.
      cabinet: medium("uzebox", {
        12: "atmega1284",
        13: ["esp8266", "esp8266-ap", "keyboard", "light-gun", "mouse", "multitap", "spi-ram"],
        15: 90,
        16: ["horizontal", "vertical"],
        17: 65536,
      }),
    },
    invalid: {
      "year-as-a-number": medium("uzebox", { 10: 2012 }),
      "year-with-a-month": medium("uzebox", { 10: "2012-05" }),
      "mcu-unknown": medium("uzebox", { 12: "atmega328" }),
      "peripheral-unknown": medium("uzebox", { 13: ["gamepad"] }),
      "peripherals-empty": medium("uzebox", { 13: [] }),
      "rotation-of-45": medium("uzebox", { 15: 45 }),
      "rotation-of-nothing": medium("uzebox", { 15: 0 }),
      "flip-unknown": medium("uzebox", { 16: ["diagonal"] }),
      "spi-ram-of-nothing": medium("uzebox", { 17: 0 }),
    },
    sets: [13, 14, 16],
  },

  vircon32: {
    valid: {
      // The page's example.
      example: medium("vircon32", { 8: "Example Game", 9: 1, 10: 2, 11: 1, 12: 0 }),
      "largest-version": medium("vircon32", { 9: 4294967295 }),
    },
    invalid: {
      "version-past-32-bits": medium("vircon32", { 9: 4294967296 }),
      "revision-negative": medium("vircon32", { 10: -1 }),
      "title-empty": medium("vircon32", { 8: "" }),
    },
  },

  "z-machine": {
    valid: {
      // The page's example.
      example: medium("z-machine", { 8: 3, 9: 88, 10: "840726" }),
      // A checksum of 0 is what some early version 3 stories hold.
      "checksum-zero": medium("z-machine", { 8: 3, 9: 1, 10: "830330", 11: 0 }),
      "modern-inform": medium("z-machine", {
        8: 8,
        9: 1,
        10: "240101",
        11: 65535,
        12: "01234567-89AB-CDEF-0123-456789ABCDEF",
      }),
    },
    invalid: {
      "version-zero": medium("z-machine", { 8: 0 }),
      "version-nine": medium("z-machine", { 8: 9 }),
      "release-past-16-bits": medium("z-machine", { 9: 65536 }),
      "serial-too-short": medium("z-machine", { 10: "84072" }),
      "serial-as-a-number": medium("z-machine", { 10: 840726 }),
      "checksum-past-16-bits": medium("z-machine", { 11: 65536 }),
      "ifid-empty": medium("z-machine", { 12: "" }),
    },
  },

  "zx-spectrum-next": {
    valid: {
      // The page's example.
      example: medium("zx-spectrum-next", { 8: 1835008, 9: "3.1.10" }),
      "smaller-machine": medium("zx-spectrum-next", { 8: 786432 }),
    },
    invalid: {
      "ram-as-the-header-code": medium("zx-spectrum-next", { 8: 1 }),
      "ram-of-1-mib": medium("zx-spectrum-next", { 8: 1048576 }),
      "core-of-two-parts": medium("zx-spectrum-next", { 9: "3.1" }),
      "core-as-a-number": medium("zx-spectrum-next", { 9: 3 }),
    },
  },
};
