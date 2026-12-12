// Fixtures for the kinds in this family, each against its own schema. See
// ../fixtures.js for the shape of an entry.

import { medium, memory } from "./helpers.js";

// The TMR SEGA header whose last four bytes read 26 70 20 4C.
const TMR_SEGA = { 8: "27026", 9: 0, 10: "sms-export" };

// An RA block of $F8 $20 from $200001 to $203FFF, a region field of JUE, a
// device field of J, and SEGA GENESIS at $100.
const GENESIS = {
  1: [memory("sram", 8192)],
  15: ["domestic-ntsc", "overseas-ntsc", "overseas-pal"],
  16: ["3-button-pad"],
  17: "genesis",
  18: "odd",
};

const SEGA_CD = {
  1: [],
  12: "game",
  15: ["overseas-ntsc"],
  16: ["3-button-pad", "cd-rom"],
  17: "americas",
};

const SATURN = {
  1: [],
  9: "SEGA TP T-99",
  10: "T-99901G",
  11: "V1.000",
  12: "1996-11-22",
  13: 1,
  14: 2,
  15: ["north-america"],
  16: ["pad"],
};

const DREAMCAST = {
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
};

const PCFX = { 1: [], 8: "Example Title", 9: "NEC Home Electronics", 10: "1995-12-23" };

const NEOGEO = { 1: [], 8: 62, 9: 1048576, 10: 4096 };

const NGP = { 1: [memory("flash", 1048576)], 8: "EXAMPLE", 9: 1, 10: 0, 11: "snk", 12: true };

const WONDERSWAN = {
  1: [memory("sram", 32768)],
  2: "s3511a",
  8: 1,
  9: 1,
  10: true,
  11: "horizontal",
  12: 4194304,
  13: "bandai-2003",
};

export const kinds = {
  mastersystem: {
    valid: {
      // The page's example.
      "tmr-sega": medium("mastersystem", TMR_SEGA),
      // Four digits, when the extra leading one is 0.
      "four-digit-code": medium("mastersystem", { 8: "7026", 9: 15, 10: "gg-international" }),
      // The largest extra digit, 15, before the four.
      "six-digit-code": medium("mastersystem", { 8: "157026", 10: "sms-japan" }),
      // A homebrew game with an SDSC header.
      sdsc: medium("mastersystem", {
        11: "Example",
        12: "A. Author",
        13: "A homebrew game",
        14: "10.46",
        15: "2004-02-29",
        16: "sega",
        17: 262144,
      }),
      // A Game Gear game that saves to a 93C46, from a database.
      "gg-eeprom": medium("mastersystem", {
        1: [memory("eeprom", 128, "93C46")],
        10: "gg-export",
        16: "sega",
        19: false,
        20: false,
      }),
      // A Master System game with FM music and a light gun.
      "fm-and-peripherals": medium("mastersystem", { 1: [], 16: "none", 18: ["3d-glasses", "light-phaser"], 19: true }),
    },
    invalid: {
      "product-code-as-number": medium("mastersystem", { 8: 7026 }),
      "product-code-of-three-digits": medium("mastersystem", { 8: "702" }),
      "product-code-with-a-16th-digit": medium("mastersystem", { 8: "167026" }),
      "version-past-a-nibble": medium("mastersystem", { 9: 16 }),
      "region-unknown": medium("mastersystem", { 10: "sms-international" }),
      "program-version-without-a-minor": medium("mastersystem", { 14: "10" }),
      "date-with-trailing-text": medium("mastersystem", { 15: "2004-02-28x" }),
      "date-month-13": medium("mastersystem", { 15: "2004-13" }),
      "mapper-unknown": medium("mastersystem", { 16: "zemina" }),
      "rom-of-nothing": medium("mastersystem", { 17: 0 }),
      "peripherals-empty": medium("mastersystem", { 18: [] }),
      "peripheral-unknown": medium("mastersystem", { 18: ["keyboard"] }),
      "fm-as-text": medium("mastersystem", { 19: "yes" }),
      "title-empty": medium("mastersystem", { 11: "" }),
      "kind-wrong": medium("sega-gg", { 10: "gg-export" }),
    },
    sets: [18],
  },

  genesis: {
    valid: {
      // The page's example.
      "odd-sram": medium("genesis", GENESIS),
      // A full identity, as the header writes it.
      identity: medium("genesis", {
        8: "EXAMPLE",
        9: "EXAMPLE",
        10: "SEGA",
        11: "1991-04",
        12: "game",
        13: "MK-1079",
        14: 0,
        15: ["domestic-ntsc", "overseas-ntsc", "overseas-pal"],
        16: ["3-button-pad"],
        17: "mega-drive",
      }),
      // An EEPROM sits on no byte lane, and its wiring is the board's.
      eeprom: medium("genesis", { 1: [memory("eeprom", 128, "24C01")], 19: "none", 20: "sega" }),
      // FRAM, which no battery keeps, on odd bytes.
      fram: medium("genesis", { 1: [memory("fram", 512)], 18: "odd" }),
      // A 32X cartridge, with a licensee's maker and an EEPROM.
      "32x": medium("genesis", { 1: [memory("eeprom", 256, "24C02")], 10: "T-81", 17: "32x", 20: "acclaim-32m" }),
      // A Pico cartridge keeps no save.
      pico: medium("genesis", { 1: [], 12: "educational", 17: "pico" }),
      // Virtua Racing's SVP, and a J-Cart.
      features: medium("genesis", { 19: "none", 21: ["j-cart", "svp"] }),
      "highest-revision": medium("genesis", { 14: 99, 18: "both" }),
    },
    invalid: {
      "date-with-a-day": medium("genesis", { 11: "1991-04-01" }),
      "date-as-the-header-writes-it": medium("genesis", { 11: "1991.APR" }),
      "serial-type-as-the-header-writes-it": medium("genesis", { 12: "GM" }),
      "revision-of-three-digits": medium("genesis", { 14: 100 }),
      "region-as-a-letter": medium("genesis", { 15: ["J"] }),
      "regions-empty": medium("genesis", { 15: [] }),
      "device-as-a-letter": medium("genesis", { 16: ["J"] }),
      "device-unknown": medium("genesis", { 16: ["download"] }),
      "system-type-unknown": medium("genesis", { 17: "mega-cd" }),
      "lanes-unknown": medium("genesis", { 18: "neither" }),
      "mapper-unknown": medium("genesis", { 19: "sega" }),
      "eeprom-wiring-unknown": medium("genesis", { 20: "konami" }),
      "feature-unknown": medium("genesis", { 21: ["modem-microphone"] }),
      "maker-empty": medium("genesis", { 10: "" }),
      "key-not-assigned": medium("genesis", { 22: 1 }),
    },
    sets: [15, 16, 21],
  },

  "sega-cd": {
    valid: {
      // The page's example.
      americas: medium("sega-cd", SEGA_CD),
      // The letters and the security code can disagree.
      "letters-against-the-code": medium("sega-cd", {
        8: "EXAMPLE",
        10: "T-45",
        11: "1993-10",
        13: "T-45014",
        14: 1,
        15: ["domestic-ntsc", "overseas-ntsc"],
        17: "japan",
      }),
      europe: medium("sega-cd", { 17: "europe" }),
    },
    invalid: {
      "boot-region-unknown": medium("sega-cd", { 17: "usa" }),
      "region-unknown": medium("sega-cd", { 15: ["japan"] }),
      "device-unknown": medium("sega-cd", { 16: ["o"] }),
      "date-of-a-year": medium("sega-cd", { 11: "1993" }),
      "revision-as-text": medium("sega-cd", { 14: "01" }),
      "key-from-genesis": medium("sega-cd", { 18: "odd" }),
    },
    sets: [15, 16],
  },

  saturn: {
    valid: {
      // The page's example.
      licensee: medium("saturn", SATURN),
      // Area prefixes stay in the title, and an abolished symbol keeps its value.
      "early-disc": medium("saturn", {
        8: "J:EXAMPLE  U:EXAMPLE",
        9: "SEGA ENTERPRISES",
        10: "GS-9099",
        11: "V0.801",
        12: "1994-11",
        15: ["brazil", "japan", "korea"],
        16: ["mission-stick", "pad", "ram-cartridge"],
      }),
    },
    invalid: {
      "disc-zero": medium("saturn", { 13: 0 }),
      "discs-as-text": medium("saturn", { 14: "2" }),
      "area-as-a-symbol": medium("saturn", { 15: ["U"] }),
      "areas-empty": medium("saturn", { 15: [] }),
      "peripheral-unknown": medium("saturn", { 16: ["shuttle-mouse"] }),
      "date-as-the-header-writes-it": medium("saturn", { 12: "19961122" }),
      "version-empty": medium("saturn", { 11: "" }),
    },
    sets: [15, 16],
  },

  dreamcast: {
    valid: {
      // The page's example.
      "analog-game": medium("dreamcast", DREAMCAST),
      // A Windows CE title, with every optional peripheral.
      "windows-ce": medium("dreamcast", {
        8: "EXAMPLE",
        9: "EXAMPLE PRODUCER",
        15: ["japan"],
        16: true,
        17: false,
        20: ["gun", "keyboard", "mouse"],
      }),
      "every-control": medium("dreamcast", {
        19: [
          "analog-horizontal",
          "analog-l",
          "analog-r",
          "analog-vertical",
          "c-button",
          "d-button",
          "expanded-analog-horizontal",
          "expanded-analog-vertical",
          "expanded-direction",
          "start-a-b-direction",
          "x-button",
          "y-button",
          "z-button",
        ],
        18: ["memory-card", "microphone", "other", "vibration-pack"],
      }),
    },
    invalid: {
      "area-unknown": medium("dreamcast", { 15: ["korea"] }),
      "windows-ce-as-a-bit": medium("dreamcast", { 16: 1 }),
      "vga-as-text": medium("dreamcast", { 17: "yes" }),
      "expansion-unknown": medium("dreamcast", { 18: ["modem"] }),
      "control-unknown": medium("dreamcast", { 19: ["a-button"] }),
      "peripheral-unknown": medium("dreamcast", { 20: ["steering"] }),
      "controls-empty": medium("dreamcast", { 19: [] }),
      "disc-zero": medium("dreamcast", { 13: 0 }),
      "title-empty": medium("dreamcast", { 8: "" }),
    },
    sets: [15, 18, 19, 20],
  },

  pcfx: {
    valid: {
      // The page's example.
      "boot-header": medium("pcfx", PCFX),
      "title-only": medium("pcfx", { 8: "Example Title" }),
    },
    invalid: {
      "date-as-the-header-writes-it": medium("pcfx", { 10: "19951223" }),
      "maker-as-an-id": medium("pcfx", { 9: 1 }),
      "title-empty": medium("pcfx", { 8: "" }),
      "key-not-assigned": medium("pcfx", { 11: 1 }),
    },
  },

  neogeo: {
    valid: {
      // The page's example.
      header: medium("neogeo", NEOGEO),
      // A Neo Geo CD names its game the same way.
      "ngh-only": medium("neogeo", { 8: 9999 }),
      "smallest-block": medium("neogeo", { 10: 1 }),
    },
    invalid: {
      "ngh-zero": medium("neogeo", { 8: 0 }),
      "ngh-past-four-digits": medium("neogeo", { 8: 10000 }),
      "ngh-as-text": medium("neogeo", { 8: "062" }),
      "p-rom-of-nothing": medium("neogeo", { 9: 0 }),
      "backup-past-4-kib": medium("neogeo", { 10: 4097 }),
      "backup-of-nothing": medium("neogeo", { 10: 0 }),
    },
  },

  ngp: {
    valid: {
      // The page's example.
      color: medium("ngp", NGP),
      // A third party's mono game, on two 16 Mbit chips.
      "two-chips": medium("ngp", {
        1: [memory("flash", 2097152), memory("flash", 2097152)],
        9: 65535,
        10: 255,
        11: "third-party",
        12: false,
      }),
    },
    invalid: {
      "catalog-past-16-bits": medium("ngp", { 9: 65536 }),
      "sub-catalog-past-a-byte": medium("ngp", { 10: 256 }),
      "license-unknown": medium("ngp", { 11: "sega" }),
      "color-as-the-byte": medium("ngp", { 12: 16 }),
      "title-empty": medium("ngp", { 8: "" }),
    },
  },

  wonderswan: {
    valid: {
      // The page's example.
      "color-with-a-clock": medium("wonderswan", WONDERSWAN),
      // A mono game on a 2001 board, with an EEPROM.
      "mono-eeprom": medium("wonderswan", {
        1: [memory("eeprom", 2048)],
        8: 0,
        9: 99,
        10: false,
        11: "vertical",
        13: "bandai-2001",
      }),
      // A Pocket Challenge V2 cartridge on KARNAK, which keeps no save.
      karnak: medium("wonderswan", { 1: [], 13: "karnak" }),
    },
    invalid: {
      "publisher-past-a-byte": medium("wonderswan", { 8: 256 }),
      "game-id-as-bcd-byte": medium("wonderswan", { 9: 0x99 }),
      "color-as-the-byte": medium("wonderswan", { 10: 1 }),
      "orientation-unknown": medium("wonderswan", { 11: "portrait" }),
      "rom-of-nothing": medium("wonderswan", { 12: 0 }),
      "mapper-unknown": medium("wonderswan", { 13: "bandai-2002" }),
      "key-not-assigned": medium("wonderswan", { 14: 1 }),
    },
  },
};
