// Fixtures for the kinds in this family, each against its own schema. See
// ../fixtures.js for the shape of an entry.

import { map } from "../../cbor.js";
import { medium, memory } from "./helpers.js";

// The Legend of Zelda: Breath of the Wild, $01007EF00011E000. Past 2^53, but
// exact as a double, and written out as all eight bytes.
const BOTW = 72197163296350208;

export const kinds = {
  n64: {
    valid: {
      // The page's example: the North American Super Mario 64.
      "super-mario-64": medium("n64", {
        1: [memory("eeprom", 512)],
        8: "SUPER MARIO 64",
        9: "NSME",
        10: "north-america",
        11: 0,
        12: "6102",
      }),
      // A game that saves only to a Controller Pak keeps nothing on the cartridge.
      "controller-pak-only": medium("n64", { 1: [], 13: ["controller-pak", "rumble-pak"] }),
      // Doubutsu no Mori, with its clock.
      "with-a-clock": medium("n64", { 1: [memory("flash", 131072)], 2: "joybus", 9: "NAFJ", 10: "japan" }),
      // A flash chip that answered its silicon ID.
      "flash-part": medium("n64", { 1: [memory("flash", 131072, "MX29L1101")] }),
      // Dezaemon 3D's three banks, as the one memory `x.1sav.n64` takes them for.
      "sram-768k": medium("n64", { 1: [memory("sram", 98304)], 10: "japan" }),
      // What a homebrew header can say, and no version.
      homebrew: medium("n64", {
        1: [memory("sram", 131072)],
        13: ["gamecube-controller", "mouse"],
        14: "required",
      }),
      "pal-cic": medium("n64", { 10: "europe", 12: "7101" }),
    },
    invalid: {
      "game-code-too-long": medium("n64", { 9: "NSMEE" }),
      "game-code-in-lower-case": medium("n64", { 9: "nsme" }),
      "destination-as-a-letter": medium("n64", { 10: "E" }),
      "destination-of-every-region": medium("n64", { 10: "all" }),
      "version-past-a-byte": medium("n64", { 11: 256 }),
      "cic-as-a-number": medium("n64", { 12: 6102 }),
      "cic-unknown": medium("n64", { 12: "6104" }),
      "accessories-empty": medium("n64", { 13: [] }),
      "accessory-unknown": medium("n64", { 13: ["memory-pak"] }),
      "expansion-pak-as-a-flag": medium("n64", { 14: true }),
      "title-empty": medium("n64", { 8: "" }),
      "key-not-assigned": medium("n64", { 15: 1 }),
    },
    sets: [13],
  },

  n64dd: {
    valid: {
      // The page's example: Mario Artist: Paint Studio.
      "paint-studio": medium("n64dd", { 8: "DMPJ", 9: "01", 12: "japan" }),
      // The disk type, and the bytes it leaves writable.
      "disk-type": medium("n64dd", { 8: "DMPJ", 10: 0, 11: 0, 13: 0, 14: 38444480, 15: true }),
      // A disk type that leaves nothing writable.
      "read-only": medium("n64dd", { 12: "usa", 13: 6, 14: 0, 15: false }),
      development: medium("n64dd", { 12: "development" }),
    },
    invalid: {
      "game-code-too-short": medium("n64dd", { 8: "DMP" }),
      "company-as-a-number": medium("n64dd", { 9: 1 }),
      "region-unknown": medium("n64dd", { 12: "europe" }),
      "disk-type-seven": medium("n64dd", { 13: 7 }),
      "mfs-as-a-byte": medium("n64dd", { 15: 1 }),
      "version-past-a-byte": medium("n64dd", { 10: 256 }),
    },
  },

  "ique-player": {
    valid: {
      // The page's example: Super Mario 64.
      "super-mario-64": medium("ique-player", { 1: [memory("eeprom", 512)], 8: 1101104 }),
      // A CMD that asks for an EEPROM and SRAM lists them in its own order.
      "two-chips": medium("ique-player", { 1: [memory("eeprom", 2048), memory("sram", 32768)], 11: "NSMC" }),
      "controller-paks": medium("ique-player", { 1: [], 12: [1, 2] }),
      "with-a-title": medium("ique-player", { 8: 1101104, 9: "神游马力欧", 10: "ISBN 7-900000-00-0" }),
    },
    invalid: {
      "content-id-of-six-digits": medium("ique-player", { 8: 110110 }),
      "content-id-as-text": medium("ique-player", { 8: "1101104" }),
      "controller-pak-port-zero": medium("ique-player", { 12: [0] }),
      "controller-pak-port-five": medium("ique-player", { 12: [5] }),
      "controller-paks-empty": medium("ique-player", { 12: [] }),
      "game-code-in-lower-case": medium("ique-player", { 11: "nsmc" }),
    },
  },

  nds: {
    valid: {
      // The page's example: the North American Super Mario 64 DS.
      "super-mario-64-ds": medium("nds", {
        1: [memory("eeprom", 8192)],
        8: "S.MARIO64DS",
        9: "ASME",
        10: "01",
        11: 0,
        12: "nds",
        13: "any",
        15: 16777216,
      }),
      // A card with an infrared port, on flash.
      infrared: medium("nds", { 1: [memory("flash", 524288, "M45PE40")], 12: "dsi-enhanced", 16: true }),
      // A DSi game for every region lists all six.
      "dsi-region-free": medium("nds", {
        12: "dsi-exclusive",
        14: ["australia", "china", "europe", "japan", "korea", "usa"],
      }),
      // A DSiWare title has no card, and save files instead.
      dsiware: medium("nds", { 12: "dsi-exclusive", 14: ["usa"], 17: 16384, 18: 16384 }),
      nand: medium("nds", { 1: [memory("nand", 33554432)], 15: 134217728 }),
      "locked-to-china": medium("nds", { 12: "nds", 13: "china" }),
    },
    invalid: {
      "game-code-too-short": medium("nds", { 9: "ASM" }),
      "maker-as-a-number": medium("nds", { 10: 1 }),
      "unit-as-a-byte": medium("nds", { 12: 2 }),
      "region-unknown": medium("nds", { 13: "europe" }),
      "dsi-regions-empty": medium("nds", { 14: [] }),
      "dsi-region-unknown": medium("nds", { 14: ["taiwan"] }),
      "rom-of-nothing": medium("nds", { 15: 0 }),
      "infrared-false": medium("nds", { 16: false }),
      "public-save-of-nothing": medium("nds", { 17: 0 }),
      "private-save-as-text": medium("nds", { 18: "16 KiB" }),
    },
    sets: [14],
  },

  "3ds": {
    valid: {
      // The page's example, with illustrative values.
      "card1-flash": medium("3ds", { 1: [memory("flash", 1048576)], 10: "01", 16: "card1" }),
      // What the decrypted ExHeader and SMDH add.
      decrypted: medium("3ds", {
        8: "CTR-P-AREE",
        9: 0x0004000000054000,
        11: 0,
        12: 0,
        13: map({ en: "Super Mario 3D Land", ja: "スーパーマリオ 3Dランド" }),
        14: map({ en: "Nintendo", ja: "任天堂" }),
        15: ["usa"],
        17: 524288,
        18: 0x00000000000001,
      }),
      // A New 3DS title has a KTR code.
      "new-3ds-only": medium("3ds", { 8: "KTR-P-CAFE", 19: "exclusive" }),
      // A card1 card whose NCSD names no save chip.
      "card1-without-a-save": medium("3ds", { 1: [], 16: "card1" }),
      "region-free": medium("3ds", {
        15: ["australia", "china", "europe", "japan", "korea", "taiwan", "usa"],
        19: "enhanced",
      }),
    },
    invalid: {
      "product-code-of-another-console": medium("3ds", { 8: "NTR-P-AREE" }),
      "product-code-without-dashes": medium("3ds", { 8: "CTRPAREE" }),
      "maker-too-long": medium("3ds", { 10: "001" }),
      "version-past-16-bits": medium("3ds", { 11: 65536 }),
      "names-empty": medium("3ds", { 13: map({}) }),
      "name-under-a-number": medium("3ds", { 13: map({ 1: "Super Mario 3D Land" }) }),
      "name-under-an-upper-case-tag": medium("3ds", { 13: map({ EN: "Super Mario 3D Land" }) }),
      "regions-empty": medium("3ds", { 15: [] }),
      "region-unknown": medium("3ds", { 15: ["brazil"] }),
      "card-unknown": medium("3ds", { 16: "card3" }),
      "extdata-id-of-nothing": medium("3ds", { 18: 0 }),
      "new-3ds-unknown": medium("3ds", { 19: "required" }),
    },
    sets: [15],
  },

  switch: {
    valid: {
      // The page's example: Breath of the Wild on its card.
      "breath-of-the-wild": medium("switch", { 1: [], 8: BOTW, 9: 0, 10: "1.0.0", 13: BOTW, 14: "required" }),
      // Save data the console makes, with room to grow.
      "save-data": medium("switch", {
        11: map({ "en-US": "A Game", "es-419": "Un juego", "zh-Hans": "游戏" }),
        12: map({ "en-US": "A Publisher" }),
        15: map({ 0: 1048576, 1: 1048576, 2: 67108864, 3: 67108864 }),
        16: map({ 0: 65536, 1: 65536 }),
        17: 0,
      }),
      // An eShop title has no card, and leaves `save` out.
      eshop: medium("switch", { 8: BOTW, 14: "none" }),
    },
    invalid: {
      "title-id-as-text": medium("switch", { 8: "01007EF00011E000" }),
      "display-version-empty": medium("switch", { 10: "" }),
      "account-unknown": medium("switch", { 14: "optional" }),
      "save-data-without-a-journal": medium("switch", { 15: map({ 0: 1048576 }) }),
      "save-data-with-a-key-too-many": medium("switch", { 15: map({ 0: 1, 1: 1, 4: 1 }) }),
      "names-empty": medium("switch", { 11: map({}) }),
      "name-empty": medium("switch", { 11: map({ "en-US": "" }) }),
    },
  },

  gc: {
    valid: {
      // The page's example: Super Smash Bros. Melee, version 1.02.
      melee: medium("gc", { 1: [], 9: "GALE", 10: "01", 11: 1, 12: 2, 13: "ntsc-u", 14: false }),
      // The second disc of a set, and a title in Shift JIS.
      "second-disc": medium("gc", { 8: "バイオハザード", 11: 2, 13: "ntsc-j", 14: true }),
      "no-streaming": medium("gc", { 13: "pal", 14: false }),
    },
    invalid: {
      "disc-counted-from-zero": medium("gc", { 11: 0 }),
      "game-code-of-six-characters": medium("gc", { 9: "GALE01" }),
      "maker-in-lower-case": medium("gc", { 10: "8p" }),
      "region-free": medium("gc", { 13: "region-free" }),
      "region-of-a-wii": medium("gc", { 13: "ntsc-k" }),
      "audio-streaming-as-a-byte": medium("gc", { 14: 1 }),
      "version-past-a-byte": medium("gc", { 12: 256 }),
    },
  },

  wii: {
    valid: {
      // The page's example: Super Mario Galaxy.
      "super-mario-galaxy": medium("wii", { 1: [], 9: "RMGE", 10: "01", 11: 1, 12: 0, 13: "ntsc-u" }),
      // What the TMD adds: the title ID of a disc game, and IOS 53.
      tmd: medium("wii", { 9: "RMGE", 13: "ntsc-u", 14: 0x00010000524d4745, 15: 0, 16: 53 }),
      korea: medium("wii", { 13: "ntsc-k" }),
      // A downloaded title has no disc: its TMD names it, and `save` is absent.
      "virtual-console": medium("wii", { 9: "JAVE", 14: 0x000100014a415645 }),
      // All a download's TMD gives, its maker and region among it.
      "virtual-console-tmd": medium("wii", {
        9: "JAVE",
        10: "01",
        13: "ntsc-u",
        14: 0x000100014a415645,
        15: 1,
        16: 53,
      }),
    },
    invalid: {
      "region-free": medium("wii", { 13: "region-free" }),
      "ios-past-a-byte": medium("wii", { 16: 256 }),
      "title-version-past-16-bits": medium("wii", { 15: 65536 }),
      "disc-counted-from-zero": medium("wii", { 11: 0 }),
      "title-id-as-text": medium("wii", { 14: "RMGE" }),
    },
  },

  "wii-u": {
    valid: {
      // The page's example: Mario Kart 8.
      "mario-kart-8": medium("wii-u", { 1: [], 8: "WUP-P-AMKE", 9: 0x000500001010ec00, 14: ["usa"] }),
      // What else meta.xml says.
      "meta-xml": medium("wii-u", {
        10: 64,
        11: "0001",
        12: map({ en: "Mario Kart 8", "zh-Hant": "瑪利歐賽車8" }),
        13: map({ en: "Nintendo" }),
        15: 0x000500101000400a,
        16: 4194304,
        17: 1048576,
        18: ["classic-controller", "nunchuk", "pro-controller"],
      }),
      "every-region": medium("wii-u", {
        14: ["australia", "china", "europe", "japan", "korea", "taiwan", "usa"],
      }),
    },
    invalid: {
      "product-code-of-another-console": medium("wii-u", { 8: "CTR-P-AMKE" }),
      "company-empty": medium("wii-u", { 11: "" }),
      "regions-empty": medium("wii-u", { 14: [] }),
      "accessories-empty": medium("wii-u", { 18: [] }),
      "accessory-unknown": medium("wii-u", { 18: ["gamepad"] }),
      "save-size-as-hexadecimal-text": medium("wii-u", { 16: "00400000" }),
    },
    sets: [14, 18],
  },
};
