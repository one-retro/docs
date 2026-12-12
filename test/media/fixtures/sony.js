// Fixtures for the kinds in this family, each against its own schema. See
// ../fixtures.js for the shape of an entry.

import { medium } from "./helpers.js";

// Each page's example.
const FF7_DISC_2 = { 8: "SCUS_941.64", 9: ["america"], 10: 2, 11: 3 };
const PS2_DISC = { 8: "SLUS_200.62", 9: "1.00", 10: "ntsc", 11: "dvd-5" };
const UMD = { 8: "ULUS10041", 9: "Example Game", 10: "1.00", 11: "01.00", 12: 1, 13: 1, 14: 3, 15: "2.00" };
const PS3_DISC = {
  8: "BLUS30001",
  9: "Example Game",
  10: "01.00",
  11: "01.00",
  14: 9,
  15: "1.00",
  16: ["1080", "480", "720"],
  17: ["lpcm-2", "lpcm-5-1"],
};
const VITA_CARD = {
  8: "PCSE00001",
  9: "UP9000-PCSE00001_00-EXAMPLE000000000",
  10: "Example Game",
  11: "01.00",
  12: "01.00",
  13: 5,
  14: "3.60",
  15: 1048576,
};
const PS4_DISC = {
  8: "CUSA00068",
  9: "UP9000-CUSA00068_00-KNACK00000000000",
  10: "Example Game",
  11: "01.00",
  12: "01.00",
  13: 3,
  14: "1.62",
};
const PS5_DISC = { 8: "PPSA07783", 9: "01.00", 10: 1, 11: "7.00" };
const XBOX = {
  8: 0x45410017,
  9: "Example Title",
  10: 0,
  11: 1,
  12: ["north-america", "rest-of-world"],
};
const XBOX_360 = {
  8: 0x4d530802,
  9: 0x2a8f0c41,
  10: "2.0.17559.0",
  11: "2.0.17559.0",
  12: 1,
  13: 1,
  14: ["ntsc-j", "ntsc-u", "other", "pal"],
};
const CDI = {
  8: "EXAMPLE ALBUM",
  9: "EXAMPLE DISC 1",
  10: "EXAMPLE PUBLISHER",
  11: 1,
  12: 2,
  13: "1993-06-14",
  14: "/CDI/PLAY",
};

export const kinds = {
  psx: {
    valid: {
      "final-fantasy-vii-disc-2": medium("psx", FF7_DISC_2),
      // A disc that boots PSX.EXE still has a boot name; it just spells no code.
      "boot-name-that-is-no-code": medium("psx", { 8: "PSX.EXE", 9: ["japan"] }),
      "region-only": medium("psx", { 9: ["europe"] }),
    },
    invalid: {
      "boot-empty": medium("psx", { 8: "" }),
      "regions-empty": medium("psx", { 9: [] }),
      "region-unknown": medium("psx", { 9: ["asia"] }),
      "region-not-a-set": medium("psx", { 9: "america" }),
      "disc-number-from-zero": medium("psx", { 10: 0, 11: 2 }),
      "disc-count-of-none": medium("psx", { 11: 0 }),
      "kind-wrong": medium("ps2", { 8: "SLUS_005.94" }),
      "key-not-assigned": medium("psx", { 12: 1 }),
    },
    sets: [9],
  },

  ps2: {
    valid: {
      "dvd-5": medium("ps2", PS2_DISC),
      "second-disc-on-a-cd": medium("ps2", { 8: "SLUS_203.49", 11: "cd", 12: 2, 13: 2 }),
    },
    invalid: {
      "version-empty": medium("ps2", { 9: "" }),
      "video-as-region": medium("ps2", { 10: "ntsc-u" }),
      "video-in-capitals": medium("ps2", { 10: "PAL" }),
      "disc-unknown": medium("ps2", { 11: "dvd-10" }),
      "disc-number-from-zero": medium("ps2", { 12: 0 }),
      "key-not-assigned": medium("ps2", { 14: 1 }),
    },
  },

  psp: {
    valid: {
      umd: medium("psp", UMD),
      "one-disc-of-two": medium("psp", { 8: "ULUS10336", 12: 1, 13: 2, 15: "3.95" }),
    },
    invalid: {
      "disc-id-with-a-hyphen": medium("psp", { 8: "ULUS-10041" }),
      "disc-id-in-lower-case": medium("psp", { 8: "ulus10041" }),
      "parental-level-past-11": medium("psp", { 14: 12 }),
      "firmware-as-a-number": medium("psp", { 15: 150 }),
      "firmware-with-one-minor-digit": medium("psp", { 15: "6.6" }),
      "version-as-a-number": medium("psp", { 10: 1 }),
      "disc-count-of-none": medium("psp", { 13: 0 }),
    },
  },

  ps3: {
    valid: {
      disc: medium("ps3", PS3_DISC),
      // PS3_SYSTEM_VER 04.4000 is 4.40.
      "firmware-only": medium("ps3", { 8: "BLES00001", 15: "4.40" }),
    },
    invalid: {
      "title-id-with-a-hyphen": medium("ps3", { 8: "BLUS-30001" }),
      "firmware-as-written": medium("ps3", { 15: "04.4000" }),
      "resolution-with-a-p": medium("ps3", { 16: ["720p"] }),
      "resolutions-empty": medium("ps3", { 16: [] }),
      "sound-unknown": medium("ps3", { 17: ["atmos"] }),
      "parental-level-past-11": medium("ps3", { 14: 12 }),
    },
    sets: [16, 17],
  },

  psvita: {
    valid: {
      card: medium("psvita", VITA_CARD),
      // An edition that keeps its saves in another title's directory.
      "shared-save-directory": medium("psvita", { 8: "PCSE00120", 16: "PCSE00001" }),
    },
    invalid: {
      "content-id-short": medium("psvita", { 9: "UP9000-PCSE00001_00" }),
      "save-size-in-kib-of-none": medium("psvita", { 15: 0 }),
      "save-title-id-empty": medium("psvita", { 16: "" }),
      "firmware-as-bcd": medium("psvita", { 14: 0x03600000 }),
    },
  },

  ps4: {
    valid: {
      disc: medium("ps4", PS4_DISC),
      "vr-and-pro": medium("ps4", { 8: "CUSA01000", 14: "4.50", 15: ["hdr", "pro", "vr"] }),
    },
    invalid: {
      "feature-unknown": medium("ps4", { 15: ["move"] }),
      "features-empty": medium("ps4", { 15: [] }),
      "firmware-as-bcd": medium("ps4", { 14: 0x05050000 }),
      "content-id-in-lower-case": medium("ps4", { 9: "up9000-cusa00068_00-knack00000000000" }),
    },
    sets: [15],
  },

  ps5: {
    valid: {
      disc: medium("ps5", PS5_DISC),
      "title-id-only": medium("ps5", { 8: "PPSA01284" }),
    },
    invalid: {
      "disc-count-of-none": medium("ps5", { 10: 0 }),
      "firmware-as-written": medium("ps5", { 11: "0x0700000000000000" }),
      "key-not-assigned": medium("ps5", { 12: 0 }),
    },
  },

  xbox: {
    valid: {
      example: medium("xbox", XBOX),
      "every-region-and-alternates": medium("xbox", {
        8: 0x4d530004,
        12: ["japan", "north-america", "rest-of-world"],
        13: [0x4d530005, 0x4d530006],
      }),
    },
    invalid: {
      "title-id-of-zero": medium("xbox", { 8: 0 }),
      "title-id-past-32-bits": medium("xbox", { 8: 0x100000000 }),
      "title-id-as-text": medium("xbox", { 8: "EA-023" }),
      "region-unknown": medium("xbox", { 12: ["europe"] }),
      "alternate-title-id-unused": medium("xbox", { 13: [0] }),
      "alternate-title-ids-empty": medium("xbox", { 13: [] }),
      "version-past-32-bits": medium("xbox", { 10: 0x100000000 }),
    },
    sets: [12],
  },

  "xbox-360": {
    valid: {
      example: medium("xbox-360", XBOX_360),
      "one-disc-of-two": medium("xbox-360", { 8: 0x4d5307e6, 12: 1, 13: 2, 16: [0x11223344] }),
    },
    invalid: {
      "version-of-three-parts": medium("xbox-360", { 10: "2.0.17559" }),
      "version-as-a-number": medium("xbox-360", { 10: 0x20044970 }),
      "disc-number-past-a-byte": medium("xbox-360", { 12: 256 }),
      "region-unknown": medium("xbox-360", { 14: ["japan"] }),
      "media-ids-empty": medium("xbox-360", { 16: [] }),
    },
    sets: [14],
  },

  "cd-i": {
    valid: {
      example: medium("cd-i", CDI),
      "year-only": medium("cd-i", { 8: "EXAMPLE", 13: "1992" }),
    },
    invalid: {
      "created-as-the-label-writes-it": medium("cd-i", { 13: "1993061400000000" }),
      "created-in-month-13": medium("cd-i", { 13: "1993-13" }),
      "album-empty": medium("cd-i", { 8: "" }),
      "disc-number-from-zero": medium("cd-i", { 11: 0 }),
    },
  },

  "n-gage": {
    valid: {
      example: medium("n-gage", { 8: 0x10005b9f, 9: "1.0.0" }),
      "uid-only": medium("n-gage", { 8: 0x101f3b4e }),
    },
    invalid: {
      "uid-of-zero": medium("n-gage", { 8: 0 }),
      "uid-as-hex-text": medium("n-gage", { 8: "0x10005B9F" }),
      "version-of-two-parts": medium("n-gage", { 9: "1.0" }),
    },
  },
};
