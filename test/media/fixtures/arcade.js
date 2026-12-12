// Fixtures for the kinds in this family, each against its own schema. See
// ../fixtures.js for the shape of an entry.

import { Float, Tag } from "../../cbor.js";
import { medium, memory } from "./helpers.js";

const sha1 = (hex) => new Tag(18542, Buffer.from(hex, "hex"));
const crc32 = (hex) => new Tag(46010, Buffer.from(hex, "hex"));
const rom = ([name, region, size, sha, crc]) =>
  new Map([
    [0, name],
    [1, region],
    [2, size],
    [3, [sha1(sha), crc32(crc)]],
  ]);
const entry = (object) => new Map(Object.entries(object).map(([k, v]) => [Number(k), v]));

// Street Fighter Alpha's ROMs, as MAME's CPS2 driver lists them for `sfa`.
const SFA_ROMS = [
  ["sfze.03d", "maincpu", 524288, "6e7b9e4202b86ab237ea5634c98b71b82d812ef2", "ebf2054d"],
  ["sfz.04b", "maincpu", 524288, "5318761f615c21395366b5333e75eaaa73ef2073", "8b73b0e5"],
  ["sfz.05a", "maincpu", 524288, "5f39bda3e7b16508eb58e5a2e0cc58c09cf428ce", "0810544d"],
  ["sfz.06", "maincpu", 524288, "b6d6912aa8f2f590335d7ff9a8214648e7131ebb", "806e8f38"],
  ["sfz.14m", "gfx", 2097152, "5eb28c8de57acfeaefebdd01509c7d9ba5244705", "90fefdb3"],
  ["sfz.16m", "gfx", 2097152, "07588f1ba6addc04fef3274c971174aaf3e632ab", "5354c948"],
  ["sfz.18m", "gfx", 2097152, "ce25dad542308691dbe9606b26279bbd59ea4b81", "41a1e790"],
  ["sfz.20m", "gfx", 2097152, "f054e95df650a891ef56da8bfb31cb2c945a9aed", "a549df98"],
  ["sfz.01", "audiocpu", 131072, "75b4aef001b72a0f571b51b2b97803facc1832dd", "ffffec7d"],
  ["sfz.02", "audiocpu", 131072, "e32dbd27b52ab708278045b5a829376e55a4ca81", "45f46a08"],
  ["sfz.11m", "qsound", 2097152, "256526bb693a0b72443f047e060304c9b739acd1", "c4b093cd"],
  ["sfz.12m", "qsound", 2097152, "0e21c9a75a17a7e7dfd8bb51098c2b9dc4c933ec", "8bdbc4b4"],
  ["sfa.key", "key", 20, "aa54369b385435991ae884801228427a0d07cfc7", "7c095631"],
].map(rom);

// The page's example.
const SFA = {
  1: [memory("eeprom", 128, "93C46", 16, "eeprom")],
  8: SFA_ROMS,
  11: "1995",
  12: "Capcom",
  13: [
    entry({ 0: "cpu", 1: "maincpu", 2: "Motorola MC68000", 3: 16000000 }),
    entry({ 0: "cpu", 1: "audiocpu", 2: "Zilog Z80", 3: 8000000 }),
    entry({ 0: "cpu", 1: "qsound:dsp", 2: "WE|AT&T DSP16A", 3: 60000000 }),
    entry({ 0: "audio", 1: "qsound", 2: "QSound", 3: 60000000 }),
  ],
  14: [entry({ 0: "raster", 1: 0, 2: false, 3: 384, 4: 224, 5: 59637405 })],
};

const NODUMP = entry({ 0: "ic1.bin", 1: "mcu", 2: 4096, 4: "nodump" });
const GDROM = entry({ 0: "gdl-0001", 1: "gdrom", 2: [sha1("00".repeat(20))] });

export const kinds = {
  mame: {
    valid: {
      sfa: medium("mame", SFA),
      // A chip nobody has read, beside one that was, but badly.
      "nodump-and-baddump": medium("mame", {
        8: [NODUMP, entry({ 0: "ic2.bin", 1: "maincpu", 2: 65536, 3: [crc32("12345678")], 4: "baddump" })],
      }),
      // A game on a disc, run by a BIOS set: illustrative values.
      "disc-and-bios": medium("mame", {
        9: [GDROM, entry({ 0: "hdd", 1: "ata:0:hdd", 2: [sha1("11".repeat(20))], 3: true })],
        10: "naomi",
      }),
      "disk-nodump": medium("mame", { 9: [entry({ 0: "laserdisc", 1: "laserdisc", 4: "nodump" })] }),
      // A vertical vector game, whose display has no pixel size.
      vector: medium("mame", { 14: [entry({ 0: "vector", 1: 270, 2: false, 5: 60000000 })] }),
      "chip-without-a-clock": medium("mame", { 13: [entry({ 0: "audio", 1: "dac", 2: "DAC" })] }),
      "two-memories": medium("mame", {
        1: [memory("sram", 2048, "M48T02", undefined, "m48t02"), memory("eeprom", 128, "93C46", 16, "eeprom")],
        2: "m48t02",
      }),
    },
    invalid: {
      "roms-empty": medium("mame", { 8: [] }),
      "rom-without-hashes": medium("mame", { 8: [entry({ 0: "a.bin", 1: "maincpu", 2: 1024 })] }),
      "rom-of-nothing": medium("mame", { 8: [entry({ 0: "a.bin", 1: "maincpu", 2: 0, 3: [crc32("00000000")] })] }),
      "nodump-with-hashes": medium("mame", {
        8: [entry({ 0: "a.bin", 1: "maincpu", 2: 1024, 3: [crc32("00000000")], 4: "nodump" })],
      }),
      "status-unknown": medium("mame", {
        8: [entry({ 0: "a.bin", 1: "maincpu", 2: 1024, 3: [crc32("00000000")], 4: "good" })],
      }),
      "hash-as-hex": medium("mame", { 8: [entry({ 0: "a.bin", 1: "maincpu", 2: 1024, 3: ["ebf2054d"] })] }),
      "bios-in-capitals": medium("mame", { 10: "NAOMI" }),
      "year-unsure": medium("mame", { 11: "199?" }),
      "manufacturer-empty": medium("mame", { 12: "" }),
      "chip-of-video": medium("mame", { 13: [entry({ 0: "video", 1: "screen", 2: "Screen" })] }),
      "rotation-of-45": medium("mame", { 14: [entry({ 0: "raster", 1: 45 })] }),
      "refresh-in-hertz": medium("mame", { 14: [entry({ 0: "raster", 5: new Float(59.637405) })] }),
      "display-unknown": medium("mame", { 14: [entry({ 0: "crt" })] }),
    },
  },
};
