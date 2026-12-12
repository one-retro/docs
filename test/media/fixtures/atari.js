// Fixtures for the kinds in this family, each against its own schema. See
// ../fixtures.js for the shape of an entry.

import { medium, memory } from "./helpers.js";

// A Commodore CRT kind's fixtures differ only in its name and its own keys.
const crt = (kind, extraValid = {}, extraInvalid = {}) => ({
  valid: {
    generic: medium(kind, { 1: [], 8: 0 }),
    "with-a-subtype": medium(kind, { 8: 1, 9: 1 }),
    ...extraValid,
  },
  invalid: {
    "crt-type-as-text": medium(kind, { 8: "generic" }),
    "subtype-past-a-byte": medium(kind, { 8: 1, 9: 256 }),
    "key-not-assigned": medium(kind, { 20: 1 }),
    ...extraInvalid,
  },
});

// A kind with no keys of its own: only the save, and extension keys.
const saveOnly = (kind, save) => ({
  valid: {
    example: medium(kind, { 1: save }),
    "no-save": medium(kind, { 1: [] }),
    "extension-key": medium(kind, { "x.example.note": "from a database" }),
  },
  invalid: {
    "key-of-its-own": medium(kind, { 8: 1 }),
    "key-kept-for-every-kind": medium(kind, { 3: 1 }),
  },
});

export const kinds = {
  "atari-2600": {
    valid: {
      // The page's example.
      asteroids: medium("atari-2600", { 1: [], 8: "F8", 9: "ntsc" }),
      // A SuperChip's 128 bytes, and a game that saves to a SaveKey.
      superchip: medium("atari-2600", { 1: [], 8: "F8SC", 9: "pal", 10: 128, 11: ["savekey"] }),
      "scheme-with-a-plus": medium("atari-2600", { 8: "DPC+", 9: "pal60" }),
      "scheme-of-eight-characters": medium("atari-2600", { 8: "128IN1" }),
    },
    invalid: {
      "scheme-in-lower-case": medium("atari-2600", { 8: "f8" }),
      "scheme-too-long": medium("atari-2600", { 8: "F8SCF8SCF" }),
      "scheme-empty": medium("atari-2600", { 8: "" }),
      "tv-unknown": medium("atari-2600", { 9: "pal-m" }),
      "ram-of-nothing": medium("atari-2600", { 10: 0 }),
      "save-devices-empty": medium("atari-2600", { 11: [] }),
      "save-device-unknown": medium("atari-2600", { 11: ["hsc"] }),
    },
    sets: [11],
  },

  "atari-5200": {
    valid: {
      // The page's example.
      example: medium("atari-5200", { 1: [], 8: "SPACE PATROL", 9: "1983", 10: 4 }),
      "title-only": medium("atari-5200", { 8: "SPACE PATROL" }),
      "bounty-bob-alternative": medium("atari-5200", { 10: 159 }),
    },
    invalid: {
      "year-of-two-digits": medium("atari-5200", { 9: "83" }),
      "year-as-number": medium("atari-5200", { 9: 1983 }),
      "year-with-a-month": medium("atari-5200", { 9: "1983-01" }),
      "car-type-zero": medium("atari-5200", { 10: 0 }),
      "title-empty": medium("atari-5200", { 8: "" }),
    },
  },

  "atari-7800": {
    valid: {
      // The page's example.
      example: medium("atari-7800", {
        1: [],
        8: "supergame",
        9: "ram-16k",
        10: false,
        11: ["pokey-450"],
        12: "ntsc",
        13: ["joystick", "joystick"],
        14: ["hsc"],
        15: false,
      }),
      // Two POKEYs and a YM2151, in byte order, and both save devices.
      "every-sound-chip": medium("atari-7800", {
        8: "linear",
        11: ["pokey-440", "pokey-450", "ym2151"],
        12: "multiple",
        13: ["savekey", "none"],
        14: ["hsc", "savekey"],
        15: true,
      }),
      banksets: medium("atari-7800", { 8: "supergame", 9: "exram-x2", 10: true }),
    },
    invalid: {
      "mapper-unknown": medium("atari-7800", { 8: "bankset" }),
      "option-none": medium("atari-7800", { 9: "none" }),
      "audio-empty": medium("atari-7800", { 11: [] }),
      "sound-chip-unknown": medium("atari-7800", { 11: ["sn76489"] }),
      "tv-secam": medium("atari-7800", { 12: "secam" }),
      "one-controller": medium("atari-7800", { 13: ["joystick"] }),
      "three-controllers": medium("atari-7800", { 13: ["joystick", "joystick", "none"] }),
      "controller-as-number": medium("atari-7800", { 13: [1, 1] }),
      "save-device-unknown": medium("atari-7800", { 14: ["memory-track"] }),
      "xm-as-number": medium("atari-7800", { 15: 1 }),
    },
    sets: [11, 14],
  },

  "atari-lynx": {
    valid: {
      // The page's example.
      example: medium("atari-lynx", { 1: [memory("eeprom", 128, "93C46", 16)], 8: "none", 9: 262144, 11: false }),
      // A 1 MiB cartridge: two 512 KiB banks, with AUDIN selecting between them.
      "two-banks": medium("atari-lynx", { 8: "left", 9: 524288, 10: 524288, 11: true }),
      "byte-organised-eeprom": medium("atari-lynx", { 1: [memory("eeprom", 2048, "93C86", 8)], 8: "right" }),
    },
    invalid: {
      "rotation-unknown": medium("atari-lynx", { 8: "upside-down" }),
      "bank-of-nothing": medium("atari-lynx", { 9: 0 }),
      "bank-not-a-page-multiple": medium("atari-lynx", { 9: 100000 }),
      "audin-as-number": medium("atari-lynx", { 11: 1 }),
    },
  },

  "atari-jaguar": saveOnly("atari-jaguar", [memory("eeprom", 128, "93C46", 16)]),

  "atari-800": {
    valid: {
      // The page's example.
      standard: medium("atari-800", { 1: [], 8: 1 }),
      // A Pronto's 256 4-bit cells.
      pronto: medium("atari-800", { 1: [memory("sram", 256, undefined, 4)], 8: 79 }),
    },
    invalid: {
      "car-type-zero": medium("atari-800", { 8: 0 }),
      "car-type-as-text": medium("atari-800", { 8: "Standard 8 KB" }),
      "key-not-assigned": medium("atari-800", { 9: 1 }),
    },
  },

  c64: crt(
    "c64",
    {
      // The page's example.
      easyflash: medium("c64", { 1: [memory("flash", 1048576)], 8: 32 }),
      gmod2: medium("c64", { 1: [memory("eeprom", 2048, "M93C86")], 8: 60 }),
      "generic-16k": medium("c64", { 8: 0, 10: "16k" }),
      ultimax: medium("c64", { 8: 0, 10: "ultimax" }),
    },
    { "startup-off": medium("c64", { 8: 0, 10: "off" }) },
  ),
  c128: crt("c128", {}, { startup: medium("c128", { 8: 0, 10: "8k" }) }),
  "vic-20": crt(
    "vic-20",
    {
      // The page's example.
      "needs-8k": medium("vic-20", { 1: [], 8: 0, 10: 8192 }),
      "mega-cart": medium("vic-20", { 1: [memory("sram", 8192)], 8: 1 }),
      "every-block": medium("vic-20", { 10: 35840 }),
    },
    { "ram-expansion-of-4k": medium("vic-20", { 10: 4096 }) },
  ),
  "commodore-plus-4": crt("commodore-plus-4"),

  msx: {
    valid: {
      // The page's example.
      "hydlide-2": medium("msx", { 1: [memory("sram", 2048)], 8: "ASCII16SRAM2", 9: false }),
      "konami-scc": medium("msx", { 1: [], 8: "KonamiSCC" }),
      "name-with-a-hyphen": medium("msx", { 8: "ASCII16-X" }),
      "basic-rom": medium("msx", { 9: true }),
    },
    invalid: {
      "mapper-empty": medium("msx", { 8: "" }),
      "mapper-with-a-space": medium("msx", { 8: "ASCII 8" }),
      "mapper-as-number": medium("msx", { 8: 8 }),
      "basic-as-number": medium("msx", { 9: 1 }),
    },
  },

  colecovision: {
    valid: {
      // The page's example.
      "donkey-kong": medium("colecovision", {
        1: [],
        8: "DONKEY KONG",
        9: "NINTENDO",
        10: "1982",
        11: "standard",
      }),
      "activision-eeprom": medium("colecovision", { 1: [memory("eeprom", 256, "24C02")], 11: "activision" }),
      "super-game-cartridge": medium("colecovision", { 1: [memory("flash", 524288)], 11: "sgc" }),
    },
    invalid: {
      "title-empty": medium("colecovision", { 8: "" }),
      "maker-empty": medium("colecovision", { 9: "" }),
      "year-of-two-digits": medium("colecovision", { 10: "82" }),
      "board-unknown": medium("colecovision", { 11: "multicart" }),
    },
  },

  intellivision: {
    valid: {
      // The page's example.
      example: medium("intellivision", {
        1: [memory("flash", 6144)],
        8: "Example Quest",
        9: "2019",
        10: ["ecs"],
        11: ["intellivoice"],
        13: false,
        14: "accelerators-and-flash",
      }),
      "mattel-cartridge": medium("intellivision", { 1: [], 8: "Astrosmash", 9: "1981" }),
      "every-peripheral": medium("intellivision", {
        11: ["ecs", "intellivision-2", "intellivoice", "keyboard-component", "tutorvision"],
      }),
      "lto-mapper": medium("intellivision", { 12: ["intellivision-2"], 13: true, 14: "accelerators" }),
    },
    invalid: {
      "year-of-two-digits": medium("intellivision", { 9: "81" }),
      "requires-empty": medium("intellivision", { 10: [] }),
      "peripheral-unknown": medium("intellivision", { 11: ["computer-adapter"] }),
      "jlp-as-number": medium("intellivision", { 14: 3 }),
      "jlp-disabled": medium("intellivision", { 14: "none" }),
      "lto-mapper-as-number": medium("intellivision", { 13: 1 }),
    },
    sets: [10, 11, 12],
  },

  vectrex: {
    valid: {
      // The page's example.
      example: medium("vectrex", { 1: [], 8: ["SPACE", "MISSION"], 9: "1983" }),
      "one-line": medium("vectrex", { 8: ["MINE STORM"] }),
    },
    invalid: {
      "title-as-text": medium("vectrex", { 8: "MINE STORM" }),
      "title-without-lines": medium("vectrex", { 8: [] }),
      "title-with-an-empty-line": medium("vectrex", { 8: ["SPACE", ""] }),
      "year-sram": medium("vectrex", { 9: "SRAM" }),
    },
  },

  "ti-99-4a": {
    valid: {
      // The page's example.
      "mini-memory": medium("ti-99-4a", { 1: [memory("sram", 4096)], 9: "minimem" }),
      "two-programs": medium("ti-99-4a", { 1: [], 8: ["TI EXTENDED BASIC", "DEMO"], 9: "paged379i" }),
    },
    invalid: {
      "programs-as-text": medium("ti-99-4a", { 8: "TI EXTENDED BASIC" }),
      "programs-empty": medium("ti-99-4a", { 8: [] }),
      "pcb-in-capitals": medium("ti-99-4a", { 9: "Standard" }),
      "pcb-empty": medium("ti-99-4a", { 9: "" }),
    },
  },

  astrocade: {
    valid: {
      // The page's example.
      example: medium("astrocade", { 1: [], 8: "SPACE MISSION" }),
    },
    invalid: {
      "title-empty": medium("astrocade", { 8: "" }),
      "title-as-lines": medium("astrocade", { 8: ["SPACE", "MISSION"] }),
      "key-not-assigned": medium("astrocade", { 9: "1981" }),
    },
  },

  "game-com": {
    valid: {
      // The page's example.
      example: medium("game-com", { 1: [], 8: "PUZZLE", 9: 4660, 10: false }),
      "data-cartridge": medium("game-com", { 9: 65535, 10: true }),
    },
    invalid: {
      "program-id-past-two-bytes": medium("game-com", { 9: 65536 }),
      "program-id-as-text": medium("game-com", { 9: "1234" }),
      "program-empty": medium("game-com", { 8: "" }),
      "data-only-as-number": medium("game-com", { 10: 4 }),
    },
  },

  "casio-loopy": saveOnly("casio-loopy", [memory("sram", 8192)]),
  "super-acan": saveOnly("super-acan", [memory("sram", 32768)]),
  "v-smile": saveOnly("v-smile", [memory("sram", 131072)]),
};
