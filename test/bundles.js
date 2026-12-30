// Bundle fixtures shared by the layout, schema and nesting tests.
//
// The valid ones are the arrangements the spec describes; the invalid ones are
// the arrangements it forbids. Both sets matter: a schema that accepts
// everything passes the positive tests just as happily as a correct one.

import { Float, Raw, Tag, encode, map, sha256 } from "./cbor.js";

const BUNDLE_TAG = 827539798;

// Payload bytes are patterned rather than zero-filled. A run of zeros would
// both hide an off-by-one that copied the wrong region and make byte offsets
// ambiguous to search for.
// A part's digest is tagged, so a generic CBOR reader can name it. Only
// sha256 is legal there, which is what keeps identity a single answer.
const digest = (bytes) => new Tag(18540, sha256(bytes));

const pattern = (length, seed = 1) => Buffer.from(Array.from({ length }, (_, i) => (i * 31 + seed) & 0xff));

const SAVE = Buffer.from("SAVE");
const BLOCK = pattern(8192);
const CARD = pattern(131072, 7);

// One entry per algorithm, ascending by tag number: sha256, sha1, crc32, md5.
const ROM_HASHES = [
  new Tag(18540, pattern(32, 41)),
  new Tag(18542, pattern(20, 43)),
  new Tag(46010, pattern(4, 47)),
  new Tag(46011, pattern(16, 53)),
];

// The archive, where a bundle has one, is the third element of the array.
export const bundle = (header, parts, archive) =>
  new Tag(BUNDLE_TAG, archive === undefined ? [header, parts] : [header, parts, archive]);

// Builds a part with the keys in the order the spec assigns them. `extra` goes
// on last so a fixture can add or override a key without rebuilding the map.
export function part({ id = 0, role, path, payload = SAVE, game, slot, dirent, kind, system, binding, extra } = {}) {
  // `role` and `path` both default to absence, so the helper only writes what
  // a part actually says.
  const p = new Map([[0, id]]);
  if (kind) p.set(1, kind); // absent means "save", which is never written out
  if (role) p.set(2, role);
  if (path) p.set(3, path);
  if (slot !== undefined) p.set(4, slot);
  if (dirent) p.set(5, dirent);
  p.set(9, digest(payload));
  if (game) p.set(11, game);
  if (system) p.set(12, system);
  if (binding) p.set(13, binding);
  p.set(-1, payload);
  if (extra) for (const [k, v] of extra) p.set(k, v);
  return p;
}

// One nested entry: a `bundle` part whose payload is `inner` encoded.
// `sha256` falls out of part() over those bytes, so the outer part's key 9
// is the inner bundle's content hash with nothing extra to keep in step, and
// the `system` index is read off the inner header rather than passed in, so a
// fixture cannot drift from what it wraps.
export const nested = (inner, options = {}) =>
  part({ system: inner.value[0].get(1), ...options, kind: "bundle", payload: encode(inner) });

// A save that is one file: the shape every card entry nests.
const oneFileSave = (system, game, payload) => bundle(map({ 0: "save", 1: system, 2: game }), [part({ payload })]);

const card = (system, format, capacity, entries) =>
  bundle(map({ 0: "card", 1: system, 4: map({ 0: format, 1: capacity }) }), entries);

// Three saves on one PS1 card, two of them for the same game. Final Fantasy VII
// writes one file per save slot, so its two entries carry byte-identical game
// maps and are told apart only by `path` and `slot`. That is the case the flat
// model got wrong, which is why it is the fixture the other tests run against.
const FF7 = map({ 3: "SCUS-94163", 4: "Final Fantasy VII" });
const MGS = map({ 3: "SLUS-00594", 4: "Metal Gear Solid" });

export const ps1Card = card("psx", "ps1-mc", 131072, [
  nested(oneFileSave("psx", FF7, BLOCK), {
    id: 0,
    role: "memcard-1",
    path: ["BASCUS-94163FF7-S01"],
    game: FF7,
    slot: 1,
    dirent: pattern(128, 1),
  }),
  nested(oneFileSave("psx", FF7, pattern(8192, 3)), {
    id: 1,
    role: "memcard-1",
    path: ["BASCUS-94163FF7-S02"],
    game: FF7,
    slot: 2,
    dirent: pattern(128, 2),
  }),
  nested(oneFileSave("psx", MGS, pattern(8192, 5)), {
    id: 2,
    role: "memcard-1",
    path: ["BASLUS-00594"],
    game: MGS,
    slot: 3,
    dirent: pattern(128, 3),
  }),
]);

// A PS2 save is a directory. Its files are the parts of one nested bundle, each
// with its own dirent; the directory's own dirent rides on the outer entry. The
// directory's slots 0 and 1 are `.` and `..`, so its files start at 2.
const FFX = map({ 3: "SLUS-20312", 4: "Final Fantasy X" });

const ffxSave = bundle(map({ 0: "save", 1: "ps2", 2: FFX }), [
  part({ id: 0, path: ["icon.sys"], payload: pattern(964), slot: 2, dirent: pattern(512, 4) }),
  part({ id: 1, path: ["list.ico"], payload: pattern(15168), slot: 3, dirent: pattern(512, 5) }),
  part({ id: 2, path: ["BASLUS-20312"], payload: pattern(40960), slot: 4, dirent: pattern(512, 6) }),
]);

export const ps2Card = card("ps2", "ps2-mc", 8388608, [
  nested(ffxSave, {
    id: 0,
    role: "memcard-1",
    path: ["BASLUS-20312"],
    game: FFX,
    slot: 3,
    dirent: pattern(512, 3),
  }),
]);

// Two non-PlayStation entries, for the collection fixture. A cartridge save has
// no card around it, so a collection can hold one directly beside a card.
const MK64 = map({ 3: "NUS-NKTE", 4: "Mario Kart 64" });
const POKEMON = map({ 3: "POKEMON RED", 4: "Pokemon Red" });

const gbSave = oneFileSave("gb", POKEMON, pattern(32768, 11));

// Games for the three card fixtures below. A Neo Geo save is addressed by its
// game's NGH number rather than by any name, so that is the serial here; a
// GameCube save is addressed by the game code its dirent carries.
const SONIC = map({ 4: "Sonic Adventure", 5: "dreamcast" });
const METAL_SLUG = map({ 3: "NGH-201", 4: "Metal Slug" });
const FZERO = map({ 3: "GFZE8P", 4: "F-Zero GX" });

// A Neo Geo card holding one save and an N64 pak holding one note, for the
// cases that change one thing about either.
const neogeoCard = (entry = {}, systemArea = pattern(64, 79)) =>
  bundle(map({ 0: "card", 1: "neogeo", 4: map({ 0: "neogeo-mc", 1: 2048, 2: systemArea }) }), [
    nested(oneFileSave("neogeo", METAL_SLUG, pattern(64, 83)), {
      id: 0,
      role: "neogeo-card",
      path: ["0201-0"],
      game: METAL_SLUG,
      slot: 0,
      dirent: Buffer.from([0x00, 0x02, 0x01, 0x05]),
      ...entry,
    }),
  ]);
const n64Pak = (path) =>
  bundle(map({ 0: "card", 1: "n64", 4: map({ 0: "n64-cpak", 1: 32768, 2: pattern(32, 9) }) }), [
    nested(oneFileSave("n64", MK64, pattern(256, 41)), {
      id: 0,
      role: "controller-pak-1",
      path,
      game: MK64,
      slot: 1,
      dirent: pattern(32, 3),
    }),
  ]);

// An N64 cartridge save: the part holding the chip's memory has the role
// `cartridge` and names the chip in `x.1sav.n64`. The payload is the chip at
// its full size, so a fixture only passes `size` to break that.
const N64_CHIPS = {
  "eeprom-4k": 512,
  "eeprom-16k": 2048,
  "sram-256k": 32768,
  "sram-768k": 98304,
  "flash-1m": 131072,
  "sram-1m": 131072,
};
const n64Chip = (chip) => new Map([["x.1sav.n64", map({ 0: chip })]]);
const n64Cartridge = (game, chip, { size = N64_CHIPS[chip], seed = 21 } = {}) =>
  bundle(map({ 0: "save", 1: "n64", 2: game }), [
    part({ role: "cartridge", payload: pattern(size, seed), extra: chip ? n64Chip(chip) : undefined }),
  ]);

// A device of an N64 cartridge and the Controller Pak in port 1, which holds
// one Mario Kart 64 note. The cases built on it change only the cartridge.
const n64Device = (cartridge, outer = {}) =>
  bundle(map({ 0: "device", 1: "n64" }), [
    nested(cartridge, { id: 0, role: "cartridge", ...outer }),
    nested(
      bundle(map({ 0: "card", 1: "n64", 4: map({ 0: "n64-cpak", 1: 32768, 2: pattern(32, 9) }) }), [
        nested(oneFileSave("n64", MK64, pattern(256)), {
          id: 0,
          role: "controller-pak-1",
          path: ["MARIOKART64"],
          game: MK64,
          slot: 1,
          dirent: pattern(32, 1),
        }),
      ]),
      { id: 1, role: "controller-pak-1" },
    ),
  ]);

// A Controller Pak holding one note, whose own save part takes `noteExtra`.
const n64PakWithNote = (noteExtra) =>
  bundle(map({ 0: "card", 1: "n64", 4: map({ 0: "n64-cpak", 1: 32768, 2: pattern(32, 9) }) }), [
    nested(bundle(map({ 0: "save", 1: "n64", 2: MK64 }), [part({ payload: pattern(256), extra: noteExtra })]), {
      id: 0,
      role: "controller-pak-1",
      path: ["MARIOKART64"],
      slot: 1,
      dirent: pattern(32, 1),
    }),
  ]);
const SM64 = map({ 3: "NUS-NSME", 4: "Super Mario 64" });
const YOSHI = map({ 3: "NUS-NYSE", 4: "Yoshi's Story" });
const OOT = map({ 3: "NUS-CZLE", 4: "The Legend of Zelda: Ocarina of Time" });
const DEZAEMON = map({ 4: "Dezaemon 3D" });
const MAJORA = map({ 3: "NUS-NZSE", 4: "The Legend of Zelda: Majora's Mask" });

// Save states and screenshots. A state is one core's snapshot of a running
// game, so its header names that core and the ROM it was taken against, and its
// parts are the core's own data, the screenshot, and whatever else the
// emulator's container kept beside them.
const EMERALD = map({ 1: ROM_HASHES, 3: "AGB-BPEE-USA", 4: "Pokemon Emerald" });
const TAKEN_AT = new Tag(1, 1793000000);
const PNG = pattern(1024, 59);
const MGBA = map({ 4: "mgba" });
const MESEN = map({ 4: "mesen" });

// A save whose header's `game` carries nothing but `medium`.
const gameMedium = (medium) => bundle(map({ 0: "save", 2: map({ 6: medium }) }), [part()]);

const statePart = (options = {}) => part({ kind: "state", payload: pattern(4096, 61), ...options });
const screenshot = (id, payload = PNG, type = "image/png", aspect) =>
  part({ id, kind: "screenshot", payload, extra: new Map([[6, type], ...(aspect ? [[15, aspect]] : [])]) });

// A run of the ROM the state's data points at. Keys 17 to 19 are the run's
// offset in the ROM, the address the core read it at, and the length asked for
// where the ROM ended first.
const excerpt = (id, offset, payload, { address, requested } = {}) =>
  part({
    id,
    kind: "excerpt",
    payload,
    extra: new Map([
      [17, offset],
      ...(address === undefined ? [] : [[18, address]]),
      ...(requested === undefined ? [] : [[19, requested]]),
    ]),
  });

// A SNES state from a MiSTer, against a HiROM game whose ROM the hashes name.
// Its state part is small, since a validator's report on a rejected state
// repeats it once for every arm a part could have matched.
const SNES_MISTER = map({ 0: "emulator", 2: "mister", 4: "snes-mister" });
const snesState = (parts, game = map({ 1: ROM_HASHES, 4: "Final Fantasy III" })) =>
  bundle(map({ 0: "state", 1: "snes", 2: game, 3: SNES_MISTER }), [smallStatePart(), ...parts]);

const emeraldState = bundle(map({ 0: "state", 1: "gba", 2: EMERALD, 3: map({ 2: "mgba", 4: "mgba" }), 7: TAKEN_AT }), [
  statePart({ id: 0, slot: 1 }),
  screenshot(1),
]);
const emeraldScreenshot = bundle(map({ 0: "screenshot", 1: "gba", 2: EMERALD, 3: map({ 2: "mgba", 4: "mgba" }) }), [
  screenshot(0, pattern(1024, 103)),
]);

// A PS1 card of fifteen-slot Final Fantasy VII saves, cut to two. The header
// names the game, so an outer part carries a copy only where `copies` asks.
const cardOfOneGame = (copies = false) =>
  bundle(map({ 0: "card", 1: "psx", 2: FF7, 4: map({ 0: "ps1-mc", 1: 131072 }) }), [
    nested(oneFileSave("psx", FF7, BLOCK), {
      id: 0,
      role: "memcard-1",
      path: ["BASCUS-94163FF7-S01"],
      game: copies ? FF7 : undefined,
      slot: 1,
      dirent: pattern(128, 1),
    }),
    nested(oneFileSave("psx", FF7, pattern(8192, 3)), {
      id: 1,
      role: "memcard-1",
      path: ["BASCUS-94163FF7-S03"],
      game: copies ? FF7 : undefined,
      slot: 2,
      dirent: pattern(128, 2),
    }),
  ]);

// A Sega CD read whole: its internal backup RAM and its Backup RAM Cart, each a
// save, since no card format describes either.
const segaCdDevice = bundle(map({ 0: "device", 1: "sega-cd" }), [
  nested(bundle(map({ 0: "save", 1: "sega-cd" }), [part({ payload: pattern(8192, 11) })]), { id: 0, role: "internal" }),
  nested(bundle(map({ 0: "save", 1: "sega-cd" }), [part({ payload: pattern(32768, 13) })]), {
    id: 1,
    role: "ram-cart",
  }),
]);

// Small payloads for the cases a schema rejects. The reference tool prints
// every arm it tried, payload bytes and all, so a rejected bundle costs time in
// proportion to what it carries.
const smallStatePart = (options = {}) => part({ kind: "state", payload: pattern(16, 61), ...options });
const smallSave = (system = "psx", game = MGS) => oneFileSave(system, game, pattern(16, 5));
const smallCardEntry = nested(smallSave(), {
  id: 0,
  role: "memcard-1",
  path: ["BASLUS-00594"],
  slot: 1,
  dirent: pattern(128, 3),
});
const smallEntry = nested(smallSave("gb", POKEMON), { id: 0 });
const RESTRICTED_UNTIL = new Tag(1, 2524608000);
const restrictedEntry = (until = RESTRICTED_UNTIL, archive = map({ 8: map({ 3: until }) })) =>
  nested(bundle(map({ 0: "save", 1: "gb", 2: POKEMON }), [part({ payload: pattern(16, 5) })], archive), { id: 0 });
const smallComponent = nested(bundle(map({ 0: "save", 1: "sega-cd" }), [part({ payload: pattern(16, 11) })]), {
  id: 0,
  role: "internal",
});

// Archive maps. A photo of an item is an attachment in the map, named by a
// path, which the item's `images` gives. A relation names a bundle by its
// content hash, and each list of them runs in ascending order of the digest
// bytes.
const attachment = (name, payload = pattern(512, 113), type = "image/tiff") => map({ 0: name, 1: type, "-1": payload });
const contentHashes = (...bundles) =>
  bundles
    .map((b) => sha256(encode(b)))
    .sort(Buffer.compare)
    .map((h) => new Tag(18540, h));
const archived = (archive, parts = [part()]) => bundle(map({ 0: "save", 1: "gb" }), parts, archive);
const CAPTURED_AT = new Tag(1, 1794913200);

// A 3DS save's file as the console keeps it on its SD card: encrypted, named
// from the card's root, and bound to the console whose ID0 its path holds.
const ID0 = "00112233445566778899aabbccddeeff";
function threeDsSdPart({ id = 0, path, binding = "device", device = Buffer.from(ID0, "hex") } = {}) {
  return part({
    id,
    role: "sd",
    path: path ?? [
      "Nintendo 3DS",
      ID0,
      "ffeeddccbbaa99887766554433221100",
      "title",
      "00040000",
      "00055d00",
      "data",
      "00000001.sav",
    ],
    payload: pattern(4096, 99),
    binding,
    extra: binding === "device" ? new Map([[14, map({ 0: device })]]) : undefined,
  });
}

// Where a Wii puts the export of a save on its SD card, and so what tells one
// from any other file there.
const WII_EXPORT = ["private", "wii", "title", "RMGE", "data.bin"];

export const valid = {
  // An empty header and one bare save. The floor of what a bundle is.
  minimal: bundle(map({ 0: "save" }), [part()]),

  // A PS1 card holding three saves, two of them for one game, and a PS2 card
  // holding one save that is itself a directory of files. Between them they
  // cover both nesting shapes a card takes.
  "ps1-card": ps1Card,
  "ps2-card": ps2Card,

  // A PS2 card holding the console's network settings beside a game's save.
  // The settings are no game's, so they are not a save: the directory is one
  // `system` part with an empty payload, and each file in it another, after it.
  "card-system-entries": card("ps2", "ps2-mc", 8388608, [
    nested(ffxSave, { id: 0, role: "memcard-1", path: ["BASLUS-20312"], game: FFX, slot: 2, dirent: pattern(512, 3) }),
    part({
      id: 1,
      kind: "system",
      role: "memcard-1",
      path: ["BWNETCNF"],
      slot: 3,
      dirent: pattern(512, 7),
      payload: Buffer.alloc(0),
    }),
    part({
      id: 2,
      kind: "system",
      role: "memcard-1",
      path: ["BWNETCNF", "icon.sys"],
      dirent: pattern(512, 8),
      payload: pattern(964, 9),
    }),
    part({
      id: 3,
      kind: "system",
      role: "memcard-1",
      path: ["BWNETCNF", "BWNETCNF"],
      dirent: pattern(512, 10),
      payload: pattern(5120, 11),
    }),
  ]),

  // A card-image kept alongside the split saves, which the spec allows so a
  // producer can hold on to the deleted-save residue and free-block contents
  // that splitting drops.
  "card-image-beside-splits": card("psx", "ps1-mc", 131072, [
    nested(oneFileSave("psx", MGS, BLOCK), {
      id: 0,
      role: "memcard-1",
      path: ["BASLUS-00594"],
      game: MGS,
      slot: 1,
      dirent: pattern(128, 1),
    }),
    part({ id: 1, role: "memcard-1", payload: CARD, kind: "card-image" }),
  ]),

  // `system_area` carries the card-level bytes belonging to no save, so a
  // writer can rebuild the card's own identity without a whole card-image. On
  // an N64 pak those bytes are its 32-byte label.
  "card-system-area": bundle(map({ 0: "card", 1: "n64", 4: map({ 0: "n64-cpak", 1: 32768, 2: pattern(32, 9) }) }), [
    nested(oneFileSave("n64", MK64, pattern(256)), {
      id: 0,
      role: "controller-pak-1",
      path: ["MARIOKART64"],
      game: MK64,
      slot: 1,
      dirent: pattern(32, 1),
    }),
  ]),

  // A card holding nothing but saves for one game, which is what Final Fantasy
  // VII does to a PS1 card: one block per save, fifteen slots, no room for
  // anything else. The header names the game, because here a single game
  // really does describe the whole card. The `-Sxx` in the name is the game's
  // own slot and the card's directory slot is a different number, so the two
  // entries below are deliberately not aligned. The outer parts carry no index
  // copy of the game: it would equal the header's, which absence already says.
  "card-of-one-game": cardOfOneGame(),

  // One console's storage read whole. A Sega CD carries internal backup RAM and
  // a Backup RAM Cart at once; neither is one game's save, and the pair is not
  // a collection, because both came off one system. No card format describes
  // the Sega CD's backup RAM, so each component is a save.
  device: segaCdDevice,

  // A collection: no system, no game, no card of its own, and entries that do
  // not agree on a system. This is how one file spans systems, and the PS1
  // entry is itself a card holding saves.
  collection: bundle(map({ 0: "collection" }), [
    nested(ps1Card, { id: 0, role: "memcard-1" }),
    nested(gbSave, { id: 1, role: "cartridge", game: POKEMON }),
  ]),

  // No depth is written down: a collection can hold a device, which holds a
  // card, which holds saves. Each nested bundle is a shape its holder allows,
  // so the chain ends on its own.
  "collection-of-devices": bundle(map({ 0: "collection" }), [
    nested(n64Device(n64Cartridge(MK64, "eeprom-4k")), { id: 0 }),
    nested(segaCdDevice, { id: 1 }),
  ]),

  // A console's own clock is on the device, since every game on it reads the
  // one clock and no save holds it. An MVS board's uPD4990A, as ares keeps it:
  // 2001-04-14 12:34:56, a Saturday, beside the board's backup RAM and the
  // card in its slot.
  "device-with-a-clock": bundle(
    map({
      0: "device",
      1: "neogeo",
      "x.1sav.rtc": map({ 0: new Tag(1, 987251696) }),
      "x.1sav.rtc.upd4990a": map({ 0: Buffer.from([0x56, 0x34, 0x12, 0x14, 0x46, 0x01]), 1: TAKEN_AT }),
    }),
    [
      nested(oneFileSave("neogeo", METAL_SLUG, pattern(256, 7)), { id: 0, role: "internal" }),
      nested(neogeoCard(), { id: 1, role: "neogeo-card" }),
    ],
  ),

  // A device's component names the system that reads it. A Game Boy cartridge
  // in an N64's Transfer Pak is a `gb` save in an `n64` device, in the socket
  // `transfer-pak-1`.
  "n64-device-with-transfer-pak": bundle(map({ 0: "device", 1: "n64" }), [
    nested(n64Cartridge(map({ 4: "Pokemon Stadium" }), "sram-256k"), { id: 0, role: "cartridge" }),
    nested(gbSave, { id: 1, role: "transfer-pak-1", game: POKEMON }),
  ]),

  // A kind nobody has to recognize. A consumer treats it as `aux` and hands it
  // back unchanged, which is what lets a producer name one out of a domain it
  // owns instead of registering anything.
  "third-party-kind": bundle(map({ 0: "save", 1: "gba" }), [
    part({ id: 0, payload: pattern(64), kind: "io.mgba.rewind" }),
  ]),

  // A save the console bound to itself. The bytes are valid and worth keeping,
  // and they will not restore to another console, which is the one thing a
  // consumer cannot work out from the payload.
  binding: bundle(map({ 0: "save", 1: "ps3" }), [part({ payload: pattern(512), binding: "device" })]),

  // A save bound to a console and to an account at once, naming both. A
  // consumer compares each identifier byte for byte with its target's, and
  // offers the save to no other.
  "bound-to": bundle(map({ 0: "save", 1: "ps3" }), [
    part({
      payload: pattern(512, 3),
      binding: "device-account",
      extra: new Map([[14, map({ 0: pattern(16, 5), 1: pattern(8, 7) })]]),
    }),
  ]),

  // An N64 cartridge beside its Controller Pak is a device of two components,
  // each a nested bundle: the cartridge a save, the pak a card. A note is
  // always a save on a card, so the pak stays a card even where it holds only
  // this game's one note. The cartridge save's own part has the role
  // `cartridge` and carries `x.1sav.n64`, so the save means the same lifted out
  // of the device.
  "cartridge-and-pak": n64Device(n64Cartridge(MK64, "eeprom-4k")),

  // A producer that cannot tell a cartridge's chip gives its bytes no
  // `cartridge` part. A 131072-byte file is FlashRAM or 1 Mbit SRAM, so it
  // carries the file whole as `aux`, under the file's name, for a consumer
  // that can tell.
  "n64-chip-unknown": bundle(map({ 0: "save", 1: "n64", 2: map({ 4: "Unknown" }) }), [
    part({ kind: "aux", payload: pattern(131072, 25), extra: new Map([[16, ["Unknown.sra"]]]) }),
  ]),

  // An N64 state whose emulator keeps the in-game save beside the core's data.
  // That part is the cartridge's memory, so it has the role `cartridge` and
  // names its chip, as it would in a save of its own.
  "n64-state-with-in-game-save": bundle(
    map({ 0: "state", 1: "n64", 2: MK64, 3: map({ 2: "retroarch", 4: "mupen64plus-next" }) }),
    [
      statePart({ id: 0, slot: 1 }),
      part({ id: 1, role: "cartridge", payload: pattern(512, 21), extra: n64Chip("eeprom-4k") }),
    ],
  ),

  // Every identification hint at once, plus a populated metadata slot. A real
  // producer emits the hashes it has already computed rather than all four;
  // this is the upper bound, and the only save fixture with a clock reading.
  "fully-identified": bundle(
    map({
      0: "save",
      6: new Tag(1, 1712345678),
      1: "gba",
      2: map({
        0: map({ "com.1retro": 1234 }),
        1: ROM_HASHES,
        2: "pokemon_emerald.gba",
        3: "AGB-BPEE-USA",
        4: "Pokemon Emerald",
      }),
      5: "Right before the Elite Four",
      "x.1sav.rtc": map({ 0: new Tag(1, 1044057600), 1: 500 }),
    }),
    [part({ payload: pattern(131072, 23) })],
  ),

  // A save beside an `aux` part. The thumbnail is no save, so it names its
  // type and rides along for a consumer that wants it.
  "save-and-aux": bundle(map({ 0: "save", 1: "snes" }), [
    part({ id: 0, role: "cartridge", payload: pattern(32768, 29) }),
    part({
      id: 1,
      path: ["thumb.png"],
      payload: pattern(2048, 37),
      kind: "aux",
      extra: new Map([[6, "image/png"]]),
    }),
  ]),

  // An N64 Controller Pak permits two notes with the same game code and note
  // name, so `path` cannot tell them apart and the producer must carry `slot`.
  // This is the case the uniqueness rule exists for, on real hardware.
  "n64-pak-duplicate-note-names": bundle(
    map({ 0: "card", 1: "n64", 4: map({ 0: "n64-cpak", 1: 32768, 2: pattern(32, 9) }) }),
    [
      nested(oneFileSave("n64", MK64, pattern(256, 31)), {
        id: 0,
        role: "controller-pak-1",
        path: ["MARIOKART64"],
        game: MK64,
        slot: 1,
        dirent: pattern(32, 1),
      }),
      nested(oneFileSave("n64", MK64, pattern(256, 37)), {
        id: 1,
        role: "controller-pak-1",
        path: ["MARIOKART64"],
        game: MK64,
        slot: 2,
        dirent: pattern(32, 2),
      }),
    ],
  ),

  // An N64 cartridge save for each chip. The part holding the chip's memory
  // carries `x.1sav.n64`, and its payload is that chip at its full size, from
  // a 4 Kbit EEPROM's 512 bytes to a FlashRAM's 128 KiB.
  "n64-cartridge-eeprom-4k": n64Cartridge(SM64, "eeprom-4k"),
  "n64-cartridge-eeprom-16k": n64Cartridge(YOSHI, "eeprom-16k"),
  "n64-cartridge-sram-256k": n64Cartridge(OOT, "sram-256k"),
  "n64-cartridge-sram-768k": n64Cartridge(DEZAEMON, "sram-768k"),
  "n64-cartridge-flash-1m": n64Cartridge(MAJORA, "flash-1m"),
  "n64-cartridge-sram-1m": n64Cartridge(map({ 4: "Homebrew" }), "sram-1m"),

  // The key's integer keys are the spec's, as in the format's own maps. One a
  // later version assigns is ignored and round-tripped, and the chip beside it
  // still fixes the payload's length.
  "n64-chip-with-a-later-key": bundle(map({ 0: "save", 1: "n64", 2: SM64 }), [
    part({
      role: "cartridge",
      payload: pattern(512, 21),
      extra: new Map([["x.1sav.n64", map({ 0: "eeprom-4k", 1: 5 })]]),
    }),
  ]),

  // A 64DD disk's save is its RAM area, in block order, and its length is
  // what tells a consumer the disk's type. A type 5 disk's area is its last
  // 204 blocks, 1942080 bytes, the smallest a disk has.
  "n64dd-disk": bundle(map({ 0: "save", 1: "n64dd" }), [part({ payload: pattern(1942080, 89) })]),

  // A DS card's save is its chip, whose length is all that tells one chip from another, so it
  // carries no key naming it. Explorers of Sky's 1 Mbit EEPROM is 128 KiB.
  "nds-card": bundle(map({ 0: "save", 1: "nds" }), [part({ payload: pattern(131072, 91) })]),

  // A file whose chip its producer cannot tell, as SkyEmu's 8 MiB is without the game, goes as
  // `aux`, which takes any length, named by its `filename`.
  "nds-card-unknown-chip": bundle(map({ 0: "save", 1: "nds" }), [
    part({ kind: "aux", payload: pattern(8314, 91), extra: new Map([[16, ["Game.srm"]]]) }),
  ]),

  // A downloaded game's save, read off a console's SD card: its one encrypted
  // file, which opens only on the console whose ID0 it names.
  "3ds-sd-files": bundle(map({ 0: "save", 1: "3ds" }), [threeDsSdPart()]),

  // A card game's save memory alone, as a cartridge reader dumps it.
  "3ds-card": bundle(map({ 0: "save", 1: "3ds" }), [part({ role: "cartridge", payload: pattern(131072, 97) })]),

  // A game only a New 3DS runs names `new-3ds`, and its save takes the same
  // forms.
  "new-3ds-files": bundle(map({ 0: "save", 1: "new-3ds" }), [
    part({ path: ["savedata", "main"], payload: pattern(4096, 93) }),
  ]),

  // A console's system save belongs to no game's archive, so it rides beside
  // one as an `aux` part named by `filename`, and the files form's rules do
  // not reach it.
  "3ds-files-with-a-system-save": bundle(map({ 0: "save", 1: "3ds" }), [
    part({ id: 0, path: ["savedata", "main"], payload: pattern(4096, 93) }),
    part({
      id: 1,
      kind: "aux",
      payload: pattern(512, 95),
      extra: new Map([[16, ["sysdata", "00010026", "00000000"]]]),
    }),
  ]),

  // A 3DS save in the files form: each file of each archive a part, named by
  // the archive in its first segment and its path inside it after, with no
  // role and no binding. The archives' formats ride on the header, and the
  // title ID in the game's medium.
  "3ds-files": bundle(
    map({
      0: "save",
      1: "3ds",
      2: map({ 3: "CTR-P-EKJA", 6: map({ 0: "3ds", 8: "CTR-P-EKJA", 9: 0x0004000000055d00 }) }),
      "x.1sav.3ds": map({
        0: map({ 0: 0xe5000, 1: 0, 2: 1, 3: false }),
        1: map({ 1: 10, 2: 10, 4: [["dlc"]] }),
        2: 0x0123456789abcd,
      }),
    }),
    [
      part({ id: 0, path: ["savedata", "main"], payload: pattern(4096, 93) }),
      part({ id: 1, path: ["extdata", "user", "progress.bin"], payload: pattern(512, 95) }),
    ],
  ),

  // What a console that runs no homebrew gives up for a card game: the card's
  // save memory, which plays in any 3DS, beside the encrypted extdata its SD
  // card holds, which opens only on the console whose ID0 it names.
  "3ds-card-and-sd-files": bundle(
    map({ 0: "save", 1: "3ds", 2: map({ 6: map({ 0: "3ds", 9: 0x0004000000055d00, 16: "card1" }) }) }),
    [
      part({ id: 0, role: "cartridge", payload: pattern(524288, 97) }),
      part({
        id: 1,
        role: "sd",
        path: [
          "Nintendo 3DS",
          "00112233445566778899aabbccddeeff",
          "ffeeddccbbaa99887766554433221100",
          "extdata",
          "00000000",
          "0000055d",
          "00000000",
          "00000001",
        ],
        payload: pattern(4096, 99),
        binding: "device",
        extra: new Map([[14, map({ 0: Buffer.from("00112233445566778899aabbccddeeff", "hex") })]]),
      }),
    ],
  ),

  // A Wii save in the files form: each file of the title's directory a part,
  // named by its path there, with no role. The permissions ride on the header,
  // with the directories, one of them empty. The title ID is the game's.
  "wii-files": bundle(
    map({
      0: "save",
      1: "wii",
      2: map({ 6: map({ 0: "wii", 1: [], 9: "RMGE", 14: 0x00010000524d4745 }) }),
      "x.1sav.wii": map({
        0: [
          map({ 0: ["GameData.bin"], 1: 0x3c }),
          map({ 0: ["banner.bin"], 1: 0x34 }),
          map({ 0: ["replay"], 1: 0x3c }),
        ],
      }),
    }),
    [
      part({ id: 0, path: ["banner.bin"], payload: pattern(29344, 101) }),
      part({ id: 1, path: ["GameData.bin"], payload: pattern(4096, 105) }),
    ],
  ),

  // A Virtual Console title's files, one of them in a directory: a `wii` save,
  // since a Wii is what loads them. The producer read no permissions, and
  // there is no empty directory, so the header says nothing of either.
  "wii-virtual-console-files": bundle(
    map({ 0: "save", 1: "wii", 2: map({ 6: map({ 0: "wii", 9: "JAVE", 14: 0x000100014a415645 }) }) }),
    [
      part({ id: 0, path: ["banner.bin"], payload: pattern(61600, 101) }),
      part({ id: 1, path: ["savedata.bin"], payload: pattern(8192, 105) }),
      part({ id: 2, path: ["nocopy", "dummy"], payload: pattern(1024, 109) }),
    ],
  ),

  // A Wii save as its console exports it to an SD card: one file, encrypted
  // under a key every Wii shares, so nothing binds it.
  "wii-export": bundle(map({ 0: "save", 1: "wii" }), [
    part({ role: "sd", path: WII_EXPORT, payload: pattern(70912, 103) }),
  ]),

  // A game that keeps files of its own on the SD card. They are no export, so
  // they sit beside the files from NAND, and as well beside an export.
  "wii-files-with-a-file-on-sd": bundle(
    map({ 0: "save", 1: "wii", 2: map({ 6: map({ 0: "wii", 1: [], 9: "RSBE", 14: 0x0001000052534245 }) }) }),
    [
      part({ id: 0, path: ["banner.bin"], payload: pattern(29344, 101) }),
      part({
        id: 1,
        role: "sd",
        path: ["private", "wii", "app", "RSBE", "st", "st_080105_0000.bin"],
        payload: pattern(2048, 111),
      }),
    ],
  ),
  "wii-export-with-a-file-on-sd": bundle(map({ 0: "save", 1: "wii" }), [
    part({ id: 0, role: "sd", path: WII_EXPORT, payload: pattern(70912, 103) }),
    part({
      id: 1,
      role: "sd",
      path: ["private", "wii", "app", "RSBE", "st", "st_080105_0000.bin"],
      payload: pattern(2048, 111),
    }),
  ]),

  // The console binds no file in the files form, but a game can tie one of its
  // own to the console it runs on.
  "wii-file-bound-by-its-game": bundle(
    map({ 0: "save", 1: "wii", 2: map({ 6: map({ 0: "wii", 1: [], 9: "RMGE", 14: 0x00010000524d4745 }) }) }),
    [
      part({ id: 0, path: ["banner.bin"], payload: pattern(29344, 101) }),
      part({ id: 1, path: ["save.dat"], payload: pattern(4096, 105), binding: "device" }),
    ],
  ),

  // A Wii's NAND, split: a save for each title, and one more for the files that
  // belong to none. A collection holds nothing but bundles, so those files are
  // `aux` parts of a save with no game, each named by its path in the NAND.
  "wii-nand-as-a-collection": bundle(map({ 0: "collection" }), [
    nested(
      bundle(map({ 0: "save", 1: "wii", 2: map({ 6: map({ 0: "wii", 9: "JAVE", 14: 0x000100014a415645 }) }) }), [
        part({ path: ["savedata.bin"], payload: pattern(8192, 105) }),
      ]),
      { id: 0 },
    ),
    nested(
      bundle(map({ 0: "save", 1: "wii" }), [
        part({ kind: "aux", payload: pattern(512, 107), extra: new Map([[16, ["shared2", "sys", "SYSCONF"]]]) }),
      ]),
      { id: 1 },
    ),
  ]),

  // A state of a Wii game. That a `wii` medium goes with the system `wii` is a
  // rule about saves, and a state's game carries the medium as any other does.
  "state-with-a-wii-medium": bundle(
    map({
      0: "state",
      1: "wii",
      2: map({ 6: map({ 0: "wii", 1: [], 9: "RMGE" }) }),
      3: map({ 2: "dolphin", 4: "dolphin-emu" }),
    }),
    [statePart()],
  ),

  // Saturn keeps a save's directory entry at the head of the save's own first
  // block rather than in a directory region, which changes where a reader finds
  // those 30 bytes and not whether they can be carried, so `dirent` holds them
  // like any other format's. What follows them is the block chain, and a writer
  // rewrites that in the payload instead.
  "saturn-backup": bundle(map({ 0: "card", 1: "saturn", 4: map({ 0: "saturn-bup", 1: 32768 }) }), [
    nested(oneFileSave("saturn", map({ 4: "Panzer Dragoon Saga" }), pattern(1024, 41)), {
      id: 0,
      path: ["PANZER_SV"],
      slot: 1,
      dirent: pattern(30, 41),
    }),
  ]),

  // A Dreamcast VMU. Blocks are 512 bytes, so each payload is a run of them,
  // and `capacity` is the whole 131072-byte data area even though only 200 of
  // the card's 256 blocks are ever handed to a save: what fits is capacity
  // minus what the format reserves, which is the writer's arithmetic and not a
  // field here. `system_area` is the card's own colour and icon, which belong
  // to no save on it. The first entry is a mini-game, which runs in place from
  // flash, so a writer puts it back at block 0 and keeps it contiguous; the
  // dirent's type byte is what says so, and this format never reads inside it.
  "vmu-card": bundle(map({ 0: "card", 1: "dreamcast", 4: map({ 0: "vmu", 1: 131072, 2: pattern(48, 67) }) }), [
    nested(oneFileSave("dreamcast", SONIC, pattern(15360, 71)), {
      id: 0,
      role: "memcard-1",
      path: ["SONICADV__VM"],
      game: SONIC,
      slot: 1,
      dirent: pattern(32, 71),
    }),
    nested(oneFileSave("dreamcast", SONIC, pattern(4096, 73)), {
      id: 1,
      role: "memcard-1",
      path: ["SONICADV_INT"],
      game: SONIC,
      slot: 2,
      dirent: pattern(32, 73),
    }),
  ]),

  // A Neo Geo memory card: the smallest card here, 2 KiB of 64-byte blocks
  // behind a 4-byte directory entry. The entry holds no name, only a
  // sub-number, the game's NGH number and the save's first block, so `path`
  // spells the first two: `0201-0` is Metal Slug's save 0. The blocks are
  // after the five the card reserves for itself. `system_area` is the card's
  // 64-byte header block, which carries the cardholder username and the
  // region of the console that formatted it, belonging to the card rather
  // than to anything saved on it.
  "neogeo-card": bundle(map({ 0: "card", 1: "neogeo", 4: map({ 0: "neogeo-mc", 1: 2048, 2: pattern(64, 79) }) }), [
    nested(oneFileSave("neogeo", METAL_SLUG, pattern(64, 83)), {
      id: 0,
      role: "neogeo-card",
      path: ["0201-0"],
      game: METAL_SLUG,
      slot: 0,
      dirent: Buffer.from([0x00, 0x02, 0x01, 0x05]),
    }),
    nested(oneFileSave("neogeo", METAL_SLUG, pattern(128, 89)), {
      id: 1,
      role: "neogeo-card",
      path: ["0201-1"],
      game: METAL_SLUG,
      slot: 1,
      dirent: Buffer.from([0x01, 0x02, 0x01, 0x06]),
    }),
  ]),

  // An N64 note can carry an extension beside its 16-byte name. `path` joins
  // the two with a dot, each decoded through the pak's own character table.
  "n64-note-with-extension": n64Pak(["MARIOKART64.A"]),

  // A GameCube Memory Card 59: 64 blocks of 8192 bytes, named for the 59 left
  // once the header, the directory and the block allocation table have taken
  // theirs, and `capacity` is all 64 of them. Taken from a real `.gci`, which
  // is a 64-byte dirent followed by the payload and nothing else: `GFZE` plus
  // `8P` for the serial, `f_zero.dat` for the path, and 32768 bytes of save,
  // which is the four blocks the dirent claims. That is the block count being
  // derivable rather than stored. The same dirent gives the save's first block
  // as 5, the first block a GameCube card has free, and this format drops that
  // number on the floor: it is true of the card it was read from and of no
  // other. F-Zero GX also signs its save against the destination card's flash
  // serial and refuses one that does not match, so a writer re-signs it on
  // arrival rather than copying the payload untouched.
  "gc-card": bundle(map({ 0: "card", 1: "gc", 4: map({ 0: "gc-mc", 1: 524288 }) }), [
    nested(oneFileSave("gc", FZERO, pattern(32768, 97)), {
      id: 0,
      role: "memcard-1",
      path: ["f_zero.dat"],
      game: FZERO,
      slot: 1,
      dirent: pattern(64, 97),
    }),
  ]),

  // A PS1 save spanning two blocks is one part of 16384 bytes. The card
  // allocated two blocks and they may not have been adjacent, which is not
  // recorded: block placement is the destination allocator's business.
  "ps1-multi-block-save": card("psx", "ps1-mc", 131072, [
    nested(oneFileSave("psx", map({ 3: "SLUS-00892", 4: "Final Fantasy VIII" }), pattern(16384, 43)), {
      id: 0,
      role: "memcard-1",
      path: ["BASLUS-00892FF8-S01"],
      slot: 1,
      dirent: pattern(128, 5),
    }),
  ]),

  // A Transfer Pak puts a Game Boy cartridge in an N64 controller, and Pokemon
  // Stadium writes that cartridge's SRAM. The save is `gb` because that is what
  // will load it; the N64 is provenance, which is what `source` is for.
  "transfer-pak": bundle(
    map({ 0: "save", 1: "gb", 2: POKEMON, 3: map({ 0: "console", 2: "x.example.stadium", 3: "1.0" }) }),
    [part({ role: "cartridge", payload: pattern(32768, 47) })],
  ),

  // A formatted card with nothing saved on it. The card is real and worth
  // carrying, and a `card_image` is the only part it can have, since there is
  // no save to nest.
  "empty-formatted-card": bundle(map({ 0: "card", 1: "psx", 4: map({ 0: "ps1-mc", 1: 131072 }) }), [
    part({ role: "memcard-1", payload: CARD, kind: "card-image" }),
  ]),

  // A zero-length payload. A save slot a console formatted and never wrote to
  // is still a part, and sha256 over no bytes is perfectly well defined.
  "zero-byte-payload": bundle(map({ 0: "save", 1: "gb" }), [part({ payload: Buffer.alloc(0) })]),

  // An amiibo: a few hundred bytes on an NFC tag, signed against that tag's own
  // serial. No `system`, because several consoles read one and none of them
  // owns it, which is a case the optional header is there for. `binding` is
  // `medium` rather than `device`: any console can write it and the result
  // stays valid, but copying it to a second tag does not.
  "token-bound-save": bundle(map({ 0: "save", 2: map({ 4: "Super Smash Bros." }) }), [
    part({ payload: pattern(540, 61), binding: "medium" }),
  ]),

  // A numbered socket past anything the registry enumerates. Eight VMU slots
  // across four Dreamcast controllers, and the prefix is what a consumer
  // matches on, so a VMU read from `memcard-8` is understood without that role
  // being listed.
  "high-numbered-socket": bundle(map({ 0: "card", 1: "dreamcast", 4: map({ 0: "vmu", 1: 131072 }) }), [
    nested(oneFileSave("dreamcast", SONIC, pattern(512, 59)), {
      id: 0,
      role: "memcard-8",
      path: ["SONICADV_INT"],
      slot: 1,
      dirent: pattern(32, 59),
    }),
  ]),

  // Provenance at both levels: a cartridge reader assembled the bundle, and one
  // part came from an emulator instead, so it carries its own source. Note the
  // split inside one map: `device_kind` is a spec slug nobody may mint into,
  // while `app` beside it is the producer's own name, here reverse-DNS for the
  // reader and an Apps registry slug for the emulator. The reader runs no core;
  // the emulator names the one it ran in `core`, and the firmware it ran on in
  // `platform`.
  "source-provenance": bundle(
    map({ 0: "save", 1: "gb", 3: map({ 0: "cartridge-reader", 1: "a1b2c3", 2: "io.epilogue", 3: "1.0.3" }) }),
    [
      part({ id: 0, role: "cartridge", payload: pattern(32768, 13) }),
      part({
        id: 1,
        payload: pattern(512, 17),
        extra: new Map([
          [10, map({ 0: "emulator", 2: "retroarch", 3: "1.19.1", 4: "mgba", 5: "0.10.3", 6: "muos", 7: "2502.0" })],
        ]),
      }),
    ],
  ),

  // A MiSTer stamps a clock's anchor in local standard time counted as though it
  // were UTC, and says how far that is from UTC: Pacific time, eight hours west,
  // a negative integer on the wire.
  "source-utc-offset": bundle(
    map({ 0: "save", 1: "gbc", 3: map({ 0: "emulator", 2: "mister", 4: "gameboy-mister", 8: -28800 }) }),
    [part({ payload: pattern(32768, 19) })],
  ),

  // Catalog ids, keyed by resolver name. A producer aligned with several
  // catalogs records one entry each, and the id is whatever form that catalog
  // publishes: an integer for one, a string for the next.
  "game-ids": bundle(
    map({ 0: "save", 1: "psx", 2: map({ 0: map({ "com.1retro": 1234, "org.hasheous": "SLUS-00594" }) }) }),
    [part()],
  ),

  // Extension keys sit flat on the header and on a part alike, named by
  // reversing a domain the producer holds or by taking a reserved name in the
  // `x` tree when the value belongs to no one producer. Both kinds ride here.
  "part-extension-keys": bundle(
    map({
      0: "save",
      1: "gba",
      // A real GBA cartridge clock rather than a placeholder, in BCD: 2003-02-01,
      // a Saturday, 14:30:00. The value has to satisfy that key's own schema,
      // which is what the extension suite cross-checks.
      "x.1sav.rtc.s3511a": map({ 0: Buffer.from([0x03, 0x02, 0x01, 0x06, 0x94, 0x30, 0x00]), 1: 0x40 }),
    }),
    // The pair: what a parser found, and which parser found it. The map is
    // uninterpretable without the id beside it.
    [
      part({
        extra: new Map([["com.1retro.forge", map({ 0: "ff7", 1: map({ 0: "Aeris" }) })]]),
      }),
    ],
  ),

  // `game` takes extension keys too, for a clue none of its integer keys names,
  // such as the name a DAT file gives the dump. A consumer that does not
  // recognise the key skips it when matching and hands it back unchanged.
  "game-extension-keys": bundle(
    map({
      0: "save",
      1: "gba",
      2: map({ 3: "AGB-AXVE-USA", 4: "Pokemon Ruby", "x.example.dat-name": "Pokemon - Ruby Version (USA)" }),
    }),
    [part()],
  ),

  // What the cartridge is, read from its header by a producer that had the ROM.
  // The North American Pokemon Crystal: an MBC3 with a clock, and 32 KiB of RAM
  // a battery keeps. The `gb` kind's page defines the keys from 8 up.
  "game-medium": bundle(
    map({
      0: "save",
      1: "gbc",
      2: map({
        3: "CGB-BYTE-USA",
        4: "Pokemon Crystal",
        5: "gbc",
        6: map({ 0: "gb", 1: [map({ 0: "sram", 1: 32768 })], 2: "mbc3", 8: "PM_CRYSTAL", 13: "only", 15: "mbc3" }),
      }),
    }),
    [part({ payload: pattern(32768, 23) })],
  ),

  // Every key a `save` entry has: an MBC7's EEPROM, a 93LC56 organised as 128
  // 16-bit words.
  "game-medium-memory-in-full": bundle(
    map({
      0: "save",
      1: "gbc",
      2: map({
        4: "Kirby Tilt 'n' Tumble",
        6: map({ 0: "gb", 1: [map({ 0: "eeprom", 1: 256, 2: "93LC56", 3: 16 })] }),
      }),
    }),
    [part({ payload: pattern(256, 29) })],
  ),

  // An empty `save` says the cartridge keeps none, which an absent one does not.
  // Super Mario Bros. on NROM has nothing to keep, so this bundle is a state.
  // An arcade board's save is a part for each chip, and the medium names each
  // chip as the part's path does.
  "game-medium-memory-named": bundle(
    map({
      0: "save",
      1: "mame",
      2: map({
        0: map({ "org.mamedev": "sfa" }),
        6: map({ 0: "mame", 1: [map({ 0: "eeprom", 1: 128, 2: "93C46", 3: 16, 4: "eeprom" })] }),
      }),
    }),
    [part({ path: ["eeprom"], payload: pattern(128, 61) })],
  ),
  "game-medium-saves-nothing": bundle(
    map({
      0: "state",
      1: "nes",
      2: map({
        4: "Super Mario Bros.",
        6: map({ 0: "nes", 1: [], 8: 0, 11: 32768, 12: 8192, 16: "vertical" }),
      }),
      3: MESEN,
    }),
    [statePart()],
  ),

  // A kind the Media page does not list. The format checks only that it is a
  // slug, so a consumer that does not know it keeps the map and may still read
  // `save` and `clock`.
  "game-medium-kind-unlisted": bundle(
    map({ 0: "save", 2: map({ 6: map({ 0: "example-cartridge", 1: [map({ 0: "fram", 1: 8192 })], 8: "anything" }) }) }),
    [part()],
  ),

  // A save state at its smallest: the core it loads into, and the core's own
  // data. A state with no game, no time and no screenshot still loads where it
  // was taken, so nothing else is required.
  "state-minimal": bundle(map({ 0: "state", 3: MGBA }), [statePart()]),

  // A RetroArch state in slot 3, with the screenshot RetroArch keeps beside it.
  // The state part is the RASTATE file's memory block, unwrapped and
  // decompressed. The achievement block is RetroArch's own and opaque, so it
  // rides as an `aux` part named for the block it came from.
  "state-retroarch": bundle(
    map({
      0: "state",
      1: "gba",
      2: EMERALD,
      3: map({ 2: "retroarch", 3: "1.21.0", 4: "mgba", 5: "0.10.5" }),
      7: TAKEN_AT,
      8: map({ 4: map({ mgba_gb_model: "Autodetect", mgba_use_bios: "ON" }) }),
    }),
    [
      statePart({ id: 0, slot: 3 }),
      screenshot(1),
      part({ id: 2, kind: "aux", path: ["ACHV"], payload: pattern(96, 67) }),
    ],
  ),

  // mGBA's own state file is a PNG: its image is the screenshot, and its chunks
  // carry the core's data and the in-game save beside it. Split, that is a state
  // part, a screenshot, and an ordinary save part, which a consumer can lift
  // into a save bundle of its own. The cartridge's clock stays inside the
  // core's data, and the two clock keys are a reading of it, which that lifted
  // save takes with it. The player's cheats ride on the state part, and stay
  // behind when the save is lifted.
  "state-with-in-game-save": bundle(
    map({
      0: "state",
      1: "gba",
      2: EMERALD,
      3: map({ 2: "mgba", 3: "0.10.5", 4: "mgba", 5: "0.10.5" }),
      7: TAKEN_AT,
      "x.1sav.rtc": map({ 0: new Tag(1, 1793284200) }),
      "x.1sav.rtc.s3511a": map({ 0: Buffer.from([0x26, 0x10, 0x29, 0x04, 0x94, 0x30, 0x00]), 1: 0x40, 2: TAKEN_AT }),
    }),
    [
      statePart({
        id: 0,
        slot: 1,
        extra: new Map([
          ["x.1sav.cheats.mgba", [map({ 0: "Infinite money", 2: ["GSAv1"], 3: ["D8BAE4D9 4864DCE5"] })]],
        ]),
      }),
      screenshot(1),
      part({ id: 2, payload: pattern(131072, 71) }),
    ],
  ),

  // The state an emulator writes on its own to resume from, as RetroArch's
  // `.state.auto` is. Neither it nor its screenshot has a slot, which is fine:
  // no two parts of one kind share an address, and these are two kinds.
  "state-auto": bundle(
    map({ 0: "state", 1: "snes", 3: map({ 2: "retroarch", 4: "snes9x" }), 7: TAKEN_AT, 9: "auto" }),
    [statePart(), screenshot(1)],
  ),

  // A state the emulator kept so a player can take back a save: what slot 2
  // held before it was overwritten. Without a slot, an undo state is the game
  // just before a load.
  "state-undo": bundle(map({ 0: "state", 1: "ps2", 3: map({ 2: "pcsx2", 4: "pcsx2" }), 9: "undo" }), [
    statePart({ slot: 2 }),
  ]),

  // Everything a state can record about what it was taken with: the host's
  // byte order and word size, the BIOS and flash the machine booted, in order
  // of path, the machine's language setting and the core's options.
  "state-taken-with": bundle(
    map({
      0: "state",
      1: "dreamcast",
      2: SONIC,
      3: map({ 2: "retroarch", 4: "flycast" }),
      7: TAKEN_AT,
      8: map({
        0: "little",
        1: 64,
        2: [
          map({ 0: ["dc", "dc_boot.bin"], 1: [new Tag(18542, pattern(20, 73))] }),
          map({ 0: ["dc", "dc_flash.bin"], 1: [new Tag(18542, pattern(20, 79))] }),
        ],
        3: "ja",
        4: map({ reicast_broadcast: "NTSC", reicast_region: "Japan" }),
      }),
    }),
    [statePart()],
  ),

  // A DuckStation state lifted out of its file. The version DuckStation stamps
  // in its own header goes in `format_version`, since the core's data no longer
  // carries it. The producer could not tell which BIOS the machine booted,
  // which null says; leaving the key out would say there was none.
  "state-duckstation": bundle(
    map({ 0: "state", 1: "psx", 3: map({ 2: "duckstation", 4: "duckstation" }), 8: map({ 2: null, 5: 72 }) }),
    [statePart(), screenshot(1, pattern(2048, 79))],
  ),

  // A screenshot on its own, linked to its game and the emulator that took it.
  // PPSSPP writes JPEG, and it stays JPEG: encoding it again could not get back
  // what the first encode dropped.
  screenshot: bundle(
    map({ 0: "screenshot", 1: "psp", 2: map({ 4: "Lumines" }), 3: map({ 2: "ppsspp", 4: "ppsspp" }), 7: TAKEN_AT }),
    [screenshot(0, pattern(4096, 83), "image/jpeg")],
  ),

  // Two HDMA tables in HiROM bank $C3, at offsets $034A10 and $034C00. Each
  // is a run of its own, since the bytes between them are not carried.
  "state-excerpts": snesState([
    excerpt(1, 0x034a10, pattern(412, 83), { address: 0xc34a10 }),
    excerpt(2, 0x034c00, pattern(96, 89), { address: 0xc34c00 }),
  ]),

  // One run of a LoROM game read at two mirrors, $00:8000 and $80:8000. They
  // are one part of the ROM at two addresses, so they stay apart.
  "state-excerpts-mirrored": snesState([
    excerpt(1, 0, pattern(64, 97), { address: 0x008000 }),
    excerpt(2, 0, pattern(64, 97), { address: 0x808000 }),
  ]),

  // A run by offset alone, where the address would not say which byte it is.
  "state-excerpt-without-an-address": snesState([excerpt(1, 0x7fc0, pattern(32, 101))]),

  // The ROM ended inside both runs: 16 of 64 bytes, then none of 32.
  "state-excerpt-past-the-end": snesState([
    excerpt(1, 0x0ffff0, pattern(16, 103), { requested: 64 }),
    excerpt(2, 0x100100, Buffer.alloc(0), { requested: 32 }),
  ]),

  // A SNES frame is 256 by 224 pixels, and a TV showed it at 4:3. The image
  // keeps its own pixels, and `aspect` says how wide to show them.
  "screenshot-with-aspect": bundle(map({ 0: "screenshot", 1: "snes", 3: map({ 2: "snes9x", 4: "snes9x" }) }), [
    screenshot(0, pattern(1024, 97), "image/png", [4, 3]),
  ]),

  // One game's in-game save beside a state and a screenshot of it. Each stays a
  // bundle of its own, so the in-game save's content hash does not move every
  // time a state is taken, and a collection is what puts them in one file.
  "collection-of-one-game": bundle(map({ 0: "collection" }), [
    nested(oneFileSave("gba", EMERALD, pattern(131072, 71)), { id: 0, path: ["Pokemon Emerald.sav"], game: EMERALD }),
    nested(emeraldState, { id: 1, path: ["Pokemon Emerald.ss1"], game: EMERALD }),
    nested(emeraldScreenshot, { id: 2, path: ["Pokemon Emerald-0.png"], game: EMERALD }),
  ]),

  // The memory card on the Archives page. A museum read it twice and got the
  // same bytes both times, and photographed it front and back: the photos are
  // attachments, which the item's `images` names front first, and the card's
  // parts are its saves alone. The donor played over a span known only
  // roughly, so `played` is EDTF text, and the capture was timed to the second,
  // so `captured_at` is tag 1. The map describes the card alone, its
  // `unaltered` included.
  "archived-card": bundle(
    map({
      0: "card",
      1: "psx",
      3: map({ 0: "cartridge-reader", 2: "x.example.reader" }),
      4: map({ 0: "ps1-mc", 1: 131072 }),
      6: new Tag(1, 1795000000),
    }),
    [
      nested(oneFileSave("psx", FF7, pattern(8192, 3)), {
        id: 0,
        path: ["BASCUS-94163FF7-S01"],
        game: FF7,
        slot: 1,
        dirent: pattern(128, 1),
      }),
      nested(oneFileSave("psx", MGS, pattern(8192, 5)), {
        id: 1,
        path: ["BASLUS-00594"],
        game: MGS,
        slot: 2,
        dirent: pattern(128, 3),
      }),
    ],
    map({
      0: map({ "org.example": "2026.14.1" }),
      1: "1998/2001~",
      2: CAPTURED_AT,
      3: 2,
      5: map({
        0: map({ "org.example": "2026.14" }),
        1: "Sony",
        2: "SCPH-1020",
        5: "none",
        6: "Label worn at one corner.",
        7: [["card-front.tiff"], ["card-back.tiff"]],
      }),
      6: "unaltered",
      7: map({ donor: [map({ 0: "A. Donor" })], dumper: [map({ 0: "Example Museum" })] }),
      8: map({ 0: "http://rightsstatements.org/vocab/InC-EDU/1.0/", 1: "A. Donor" }),
      11: [attachment(["card-back.tiff"], pattern(512, 127)), attachment(["card-front.tiff"])],
    }),
  ),

  // A cartridge read on its own, described as the item it is. Its battery is
  // the one it was made with, and three people are credited: who played it, who
  // owned it after, and who read it, each in the order to credit them.
  "archived-cartridge": bundle(
    map({
      0: "save",
      1: "gb",
      2: POKEMON,
    }),
    [part({ payload: pattern(32768, 11) })],
    map({
      1: "1999~",
      2: CAPTURED_AT,
      3: 3,
      5: map({ 1: "Nintendo", 2: "DMG-APAE-USA", 3: "C12345678", 5: "original" }),
      6: "unaltered",
      7: map({
        owner: [map({ 0: "A. Donor" }), map({ 0: "B. Collector" })],
        player: [map({ 0: "A. Donor" })],
        dumper: [map({ 0: "Example Museum", 1: map({ "org.example": "agent-4" }) })],
      }),
    }),
  ),

  // A save the archive edited to take the player's name out before sharing it.
  // The file it came out of held the save as found, which the edit changed, so
  // the file is not the part: it gives its length and hash value instead. FAT
  // kept the file's time with no zone, so the reading comes alone. The edit is
  // credited, and the save as found is named by its content hash.
  "archived-edited-save": archived(
    map({
      1: "1999~",
      4: [
        map({
          0: ["Pokemon Red.sav"],
          1: 32768,
          2: [new Tag(1, 946684800)],
          3: [digest(gbSave.value[1][0].get(-1))],
        }),
      ],
      6: "edited",
      7: map({ editor: [map({ 0: "Example Museum" })] }),
      9: map({ "derived-from": contentHashes(gbSave) }),
      10: ["name removed", "pokemon"],
    }),
    [part({ payload: pattern(32768, 12) })],
  ),

  // A file left behind. gpSP pads every GBA save to 128 KiB, so the file is not
  // the payload, and the archive keeps its length and hash values instead of
  // its bytes. NTFS kept the file's time in UTC, so the reading comes with the
  // offset 0. The capture is dated to a month.
  "archived-file-left-behind": bundle(
    map({
      0: "save",
      1: "gba",
      2: EMERALD,
    }),
    [part({ payload: pattern(65536, 71) })],
    map({
      2: "2003-05",
      3: 1,
      4: [
        map({
          0: ["gpsp", "Pokemon Emerald.sav"],
          1: 131072,
          2: [new Tag(1, 1051747200), 0],
          3: [new Tag(18542, pattern(20, 7)), new Tag(46011, pattern(16, 9))],
        }),
      ],
    }),
  ),

  // A collection described as one donation: its catalog entry, its donor, the
  // terms it was given on and when it may first be made public, and the earlier
  // descriptions of it this one replaces. Its entry repeats the restriction,
  // so it is still held back once sliced out, and otherwise describes itself.
  "archived-collection": bundle(
    map({
      0: "collection",
    }),
    [restrictedEntry()],
    map({
      0: map({ "org.example": "2026.15" }),
      7: map({ donor: [map({ 0: "A. Donor" })] }),
      8: map({
        0: "https://creativecommons.org/publicdomain/zero/1.0/",
        2: "Public once the donor's name is out of the saves.",
        3: RESTRICTED_UNTIL,
      }),
      9: map({ replaces: contentHashes(bundle(map({ 0: "collection" }), [smallEntry]), gbSave) }),
      10: ["handheld", "saves folder"],
    }),
  ),

  // The file a donor sent held more than the save: an emulator appended its own
  // footer. The archive keeps the file whole as an attachment, which the file's
  // entry names, and the save part holds the cartridge's bytes alone.
  "archived-file-kept": archived(
    map({
      4: [map({ 0: ["Pokemon Red.sav"], 2: [new Tag(1, 946684800)], 5: ["Pokemon Red.sav"] })],
      11: [attachment(["Pokemon Red.sav"], pattern(8240, 15), "application/octet-stream")],
    }),
    [part({ payload: pattern(8192, 15) })],
  ),

  // A device photographed as the console it is. A device's parts are its
  // components and nothing else, so the photo is an attachment in its archive.
  "archived-device": bundle(
    map({
      0: "device",
      1: "sega-cd",
    }),
    [smallComponent],
    map({
      5: map({ 1: "Sega", 7: [["console.jpg"]] }),
      11: [attachment(["console.jpg"], pattern(512, 131), "image/jpeg")],
    }),
  ),

  // Dates in the other EDTF forms: a decade with its year unknown, a month
  // nobody recorded, and spans with an open end and with an unknown start.
  "archive-date-unspecified": archived(map({ 1: "199X", 2: "2004-XX" })),
  "archive-date-unspecified-day": archived(map({ 1: "1985-04-XX", 2: "1985-XX-XX" })),
  "archive-date-open-end": archived(map({ 1: "1998/.." })),
  "archive-date-unknown-start": archived(map({ 1: "/2001" })),

  // A bundle inside a restricted one may be held back longer than its holder.
  "archive-restriction-later-inside": bundle(
    map({ 0: "collection" }),
    [restrictedEntry(new Tag(1, 2556144000))],
    map({ 8: map({ 3: RESTRICTED_UNTIL }) }),
  ),

  // Each `alteration` answers for its own level. Something changed this card,
  // one save on it is still what the game wrote, and a tool made the other.
  // None of the three contradicts another.
  "archive-alteration-at-each-level": bundle(
    map({ 0: "card", 1: "psx", 4: map({ 0: "ps1-mc", 1: 131072 }) }),
    [
      nested(
        bundle(map({ 0: "save", 1: "psx", 2: FF7 }), [part({ payload: pattern(8192, 3) })], map({ 6: "unaltered" })),
        {
          id: 0,
          path: ["BASCUS-94163FF7-S01"],
          game: FF7,
        },
      ),
      nested(
        bundle(map({ 0: "save", 1: "psx", 2: MGS }), [part({ payload: pattern(8192, 5) })], map({ 6: "constructed" })),
        {
          id: 1,
          path: ["BASLUS-00594"],
          game: MGS,
        },
      ),
    ],
    map({ 6: "edited" }),
  ),
};

export const invalid = {
  // `shape` says which document governs the bundle, so it is the one header key
  // that is never optional and never inferred.
  "header-without-shape": bundle(new Map(), [part()]),
  "shape-as-integer": bundle(map({ 0: 0 }), [part()]),

  // Each shape admits a different header. A card is a card because it carries
  // the `card` map, a save never carries one, and a collection has nothing of
  // its own to say.
  "card-without-card-map": bundle(map({ 0: "card", 1: "psx" }), [smallCardEntry]),
  "save-with-card-map": bundle(map({ 0: "save", 1: "psx", 4: map({ 0: "ps1-mc", 1: 131072 }) }), [part()]),
  "collection-with-system": bundle(map({ 0: "collection", 1: "psx" }), [smallEntry]),
  "collection-with-game": bundle(map({ 0: "collection", 2: FF7 }), [smallEntry]),
  "collection-with-card-map": bundle(map({ 0: "collection", 4: map({ 0: "ps1-mc", 1: 131072 }) }), [smallEntry]),

  // `system` is what tells a device from a collection, so it is required, and
  // the components hold saves for many games rather than for one.
  "device-without-system": bundle(map({ 0: "device" }), [smallComponent]),
  "device-with-game": bundle(map({ 0: "device", 1: "sega-cd", 2: FF7 }), [smallComponent]),
  "device-with-card-map": bundle(map({ 0: "device", 1: "sega-cd", 4: map({ 0: "ps1-mc", 1: 131072 }) }), [
    smallComponent,
  ]),

  // `card` needs both format and capacity; neither is optional.
  "card-without-capacity": bundle(map({ 0: "card", 1: "psx", 4: map({ 0: "ps1-mc" }) }), [smallCardEntry]),

  // `dirent` is a byte string. Text would make it look parseable, which is the
  // one thing this spec promises it is not.
  "dirent-as-text": bundle(map({ 0: "save" }), [part({ extra: new Map([[5, "not bytes"]]) })]),

  // `kind` is text. An integer here would be a producer reaching for the old
  // tag numbers, which no longer mean anything.
  "kind-as-integer": bundle(map({ 0: "save" }), [part({ extra: new Map([[1, 46005]]) })]),

  // A bundle with nothing in it. Every other container in the format forbids
  // its own empty form, and a bundle holding no part carries no save.
  "empty-parts": bundle(map({ 0: "save" }), []),

  // A default written out, which would give one part several encodings. Each
  // of the three is written by leaving its key out.
  "path-spelled-empty": bundle(map({ 0: "save" }), [part({ extra: new Map([[3, []]]) })]),
  "kind-spelled-save": bundle(map({ 0: "save" }), [part({ kind: "save" })]),
  "role-spelled-primary": bundle(map({ 0: "save" }), [part({ role: "primary" })]),

  // A slug has no `_`. A name that breaks the grammar is malformed rather than
  // a later version's, since nobody could have assigned it.
  "role-with-underscore": bundle(map({ 0: "save" }), [part({ role: "memcard_1" })]),
  "kind-with-underscore": bundle(map({ 0: "save" }), [part({ kind: "card_image" })]),

  // A slug separates runs with a single dash and carries none at either end,
  // so a doubled or dangling one is malformed rather than an odd name.
  "slug-with-doubled-dash": bundle(map({ 0: "save" }), [part({ role: "memcard--1" })]),
  "slug-with-trailing-dash": bundle(map({ 0: "save" }), [part({ role: "memcard-" })]),

  // A slug runs to 64 bytes at most. This one is 65.
  "slug-too-long": bundle(map({ 0: "save" }), [part({ role: `a${"-a".repeat(32)}` })]),

  // A slug is lowercase, separates its runs with `-` and holds no `_`, in every
  // field that takes one. A value written any other way is malformed rather
  // than a later version's: round-tripping applies to names this decoder has
  // not heard of, not to names that could not have been assigned.
  "role-with-uppercase": bundle(map({ 0: "save" }), [part({ role: "MemCard" })]),
  "system-slug-with-underscore": bundle(map({ 0: "save", 1: "ps_x" }), [part()]),
  "game-system-with-underscore": bundle(map({ 0: "save", 2: map({ 4: "Sonic Adventure", 5: "drea_mcast" }) }), [
    part(),
  ]),
  "game-system-as-integer": bundle(map({ 0: "save", 2: map({ 5: 1 }) }), [part()]),

  // A medium names its kind, which is a slug, and is a map at all.
  "game-medium-without-a-kind": gameMedium(map({ 1: [map({ 0: "sram", 1: 8192 })] })),
  "game-medium-kind-not-a-slug": gameMedium(map({ 0: "NES" })),
  "game-medium-as-text": bundle(map({ 0: "save", 2: map({ 6: "cartridge" }) }), [part()]),

  // `save` is a list of chips, each a type and a size in bytes.
  "game-medium-save-as-a-map": gameMedium(map({ 0: "nes", 1: map({ 0: "sram", 1: 8192 }) })),
  "game-medium-memory-without-a-size": gameMedium(map({ 0: "nes", 1: [map({ 0: "sram" })] })),
  "game-medium-memory-of-nothing": gameMedium(map({ 0: "nes", 1: [map({ 0: "sram", 1: 0 })] })),
  "game-medium-memory-size-as-a-code": gameMedium(map({ 0: "gb", 1: [map({ 0: "sram", 1: "03" })] })),
  "game-medium-memory-width-of-twelve": gameMedium(map({ 0: "gb", 1: [map({ 0: "eeprom", 1: 256, 3: 12 })] })),
  "game-medium-memory-part-empty": gameMedium(map({ 0: "gb", 1: [map({ 0: "eeprom", 1: 256, 2: "" })] })),

  // A clock is named as the x.1sav.rtc family names its chip key.
  "game-medium-clock-not-a-slug": gameMedium(map({ 0: "gb", 2: "MBC3" })),
  "game-medium-clock-as-a-reading": gameMedium(map({ 0: "gb", 2: new Tag(1, 1712345678) })),
  "card-format-with-underscore": bundle(map({ 0: "card", 1: "psx", 4: map({ 0: "ps1_mc", 1: 131072 }) }), [
    smallCardEntry,
  ]),

  // A card format is spec-owned, and a producer may not mint one. An unknown
  // format leaves a consumer unable to write the card back at all, so a
  // reverse-DNS name here is malformed rather than a private extension.
  "card-format-reverse-dns": bundle(map({ 0: "card", 1: "psx", 4: map({ 0: "io.mgba.card", 1: 131072 }) }), [
    smallCardEntry,
  ]),

  // A device kind is spec-owned too, so a minted one is malformed. `app` in the
  // same map names the producer itself and is minted freely, so the two fields
  // of that map pull in opposite directions.
  "device-kind-reverse-dns": bundle(
    map({ 0: "save", 1: "gb", 3: map({ 0: "io.epilogue.operator", 2: "io.epilogue" }) }),
    [part()],
  ),

  // A core's slug derives from the name RetroArch reports, and is not that
  // name. `mGBA` is the core's `library_name` verbatim, which fails the slug
  // arm on case and the reverse-DNS arm for having no dot, so it is malformed
  // rather than a core nobody has listed yet.
  "core-as-library-name": bundle(map({ 0: "save", 1: "gba", 3: map({ 2: "retroarch", 4: "mGBA" }) }), [part()]),

  // The same for a platform written the way it writes its own name. `muOS` is
  // a display name, not a slug, and has no dot to be a minted one.
  "platform-as-display-name": bundle(map({ 0: "save", 1: "gba", 3: map({ 2: "retroarch", 6: "muOS" }) }), [part()]),

  // An offset is the span real zones occupy, -12:00 through +14:00. A day east is
  // no zone at all, and one a consumer would move a clock by.
  "utc-offset-out-of-range": bundle(map({ 0: "save", 1: "gbc", 3: map({ 2: "mister", 8: 86400 }) }), [part()]),

  // Zero is UTC, and anchors on UTC are written by leaving the key out.
  "utc-offset-zero": bundle(map({ 0: "save", 1: "gbc", 3: map({ 2: "mister", 8: 0 }) }), [part()]),

  // A role takes a registry slug and never a minted name. A socket is hardware
  // and belongs to nobody, and a private name for one could not be matched
  // against a target by anything but its author, which is the whole job the
  // field does.
  "role-reverse-dns": bundle(map({ 0: "save" }), [part({ role: "io.mgba.cart-slot" })]),

  // A binding names a category everyone shares, so it is spec-owned too. A
  // private one would split the category instead of extending it, leaving a
  // consumer unable to tell a device binding from an account one.
  "binding-reverse-dns": bundle(map({ 0: "save" }), [part({ binding: "io.mgba.console" })]),

  // A dotted name is a producer's own and therefore has to be a well-formed
  // reverse-DNS name, which forbids `_` in a label. Failing both arms is the
  // point: this is neither a spec slug nor a name anybody could hold.
  "kind-dotted-but-not-reverse-dns": bundle(map({ 0: "save" }), [part({ kind: "io.mgba_rewind" })]),

  // A segment is capped at 255 bytes, the most a filesystem keeps in one name,
  // in bytes rather than characters, since that is what a decoder can check.
  "path-segment-too-long": bundle(map({ 0: "save" }), [part({ path: ["a".repeat(256)] })]),

  // A path is a list of segments, and no segment is empty, `.` or `..`, or
  // holds `/` or `\`. Each of these is a second spelling of an address, or one
  // that climbs out of the folder a consumer writes it to.
  "path-as-text": bundle(map({ 0: "save" }), [part({ path: "title/data.bin" })]),
  "path-empty-segment": bundle(map({ 0: "save" }), [part({ path: ["title", "", "data.bin"] })]),
  "path-dot-segment": bundle(map({ 0: "save" }), [part({ path: ["title", ".", "data.bin"] })]),
  "path-dot-dot-segment": bundle(map({ 0: "save" }), [part({ path: ["title", "..", "data.bin"] })]),
  "path-segment-with-a-slash": bundle(map({ 0: "save" }), [part({ path: ["title/data.bin"] })]),
  "path-segment-with-a-backslash": bundle(map({ 0: "save" }), [
    part({ kind: "aux", payload: pattern(16), extra: new Map([[16, ["..\\..\\Startup\\x.bat"]]]) }),
  ]),

  // A resolver name is minted exactly as an extension key is, so a bare word
  // fails for the same reason: nothing says whose catalog this id is from.
  "resolver-name-not-reverse-dns": bundle(map({ 0: "save", 2: map({ 0: map({ hasheous: 1234 }) }) }), [part()]),

  // An extension key is a reverse-DNS name or it is nothing. Without that there
  // is no way to tell whose key this is, which is the one thing the namespace
  // buys. A bare word and an uppercase name are both unmintable, in `game` as
  // much as on the header or a part.
  "extension-key-not-reverse-dns": bundle(map({ 0: "save", parsed: 1 }), [part()]),
  "extension-key-uppercase": bundle(map({ 0: "save" }), [part({ extra: new Map([["IO.mgba.rtc", 1]]) })]),

  // A reverse-DNS name runs to 255 characters, as a domain does. This one has
  // 256, every label within its own limit.
  "extension-key-too-long": bundle(
    map({ 0: "save", [`io.${"a".repeat(63)}.${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(61)}`]: 1 }),
    [part()],
  ),
  "game-extension-key-not-reverse-dns": bundle(map({ 0: "save", 2: map({ 4: "Pokemon Ruby", revision: 1 }) }), [
    part(),
  ]),

  // Tag 1 admits a float and this format does not. Left open, one instant would
  // have two conforming encodings and the content hash would stop being a
  // function of what the bundle says.
  "bundled-at-as-float": bundle(map({ 0: "save", 6: new Tag(1, new Float(1712345678.5)) }), [part()]),

  // A state only loads into the core that took it, so its header has to say
  // which: a core, or the app where nothing runs one.
  "state-without-source": bundle(map({ 0: "state", 1: "gba" }), [smallStatePart()]),
  "state-source-without-core-or-app": bundle(map({ 0: "state", 1: "gba", 3: map({ 0: "emulator", 5: "0.10.5" }) }), [
    smallStatePart(),
  ]),

  // A state part and a screenshot part sit only in the shapes that hold them,
  // so a consumer restoring an in-game save never meets either.
  "state-part-in-a-save": bundle(map({ 0: "save", 1: "gba" }), [smallStatePart()]),
  "screenshot-part-in-a-save": bundle(map({ 0: "save", 1: "gba" }), [part({ id: 0 }), screenshot(1, pattern(16, 59))]),

  // An excerpt sits only in a state, names no game or media type, and has an
  // offset.
  "excerpt-in-a-save": bundle(map({ 0: "save", 1: "snes", 2: map({ 1: ROM_HASHES }) }), [
    part({ id: 0 }),
    excerpt(1, 0x034a10, pattern(16, 83)),
  ]),
  "excerpt-without-an-offset": snesState([
    part({ id: 1, kind: "excerpt", payload: pattern(16, 83), extra: new Map([[18, 0xc34a10]]) }),
  ]),
  "excerpt-offset-negative": snesState([excerpt(1, -1, pattern(16, 83))]),
  "excerpt-with-a-game": snesState([
    part({ id: 1, kind: "excerpt", payload: pattern(16, 83), game: map({ 4: "Another" }), extra: new Map([[17, 0]]) }),
  ]),
  "excerpt-with-a-content-type": snesState([
    part({
      id: 1,
      kind: "excerpt",
      payload: pattern(16, 83),
      extra: new Map([
        [6, "application/octet-stream"],
        [17, 0],
      ]),
    }),
  ]),

  // A state part is the core's own data, which has no media type to name.
  "state-part-with-content-type": bundle(map({ 0: "state", 3: MGBA }), [
    smallStatePart({ extra: new Map([[6, "application/octet-stream"]]) }),
  ]),

  // A screenshot names its image type, and the type is one every consumer can
  // show. Anything else is encoded as PNG on the way in.
  "screenshot-without-content-type": bundle(map({ 0: "screenshot" }), [
    part({ kind: "screenshot", payload: pattern(16, 59) }),
  ]),
  "screenshot-as-webp": bundle(map({ 0: "screenshot" }), [screenshot(0, pattern(16, 59), "image/webp")]),

  // A screenshot bundle is one image. Two images are two bundles, which a
  // collection can hold together.
  "screenshot-with-two-images": bundle(map({ 0: "screenshot" }), [
    screenshot(0, pattern(16, 59)),
    screenshot(1, pattern(16, 89)),
  ]),
  "screenshot-holding-a-save": bundle(map({ 0: "screenshot" }), [part()]),

  // `aspect` is how wide an image shows, so it sits on a screenshot alone, and
  // a side of no length is no ratio.
  "aspect-on-a-save-part": bundle(map({ 0: "save", 1: "snes" }), [part({ extra: new Map([[15, [4, 3]]]) })]),
  "aspect-with-zero-height": bundle(map({ 0: "screenshot" }), [screenshot(0, pattern(16, 59), "image/png", [4, 0])]),
  "aspect-with-one-side": bundle(map({ 0: "screenshot" }), [screenshot(0, pattern(16, 59), "image/png", [4])]),

  // A `system` part is an entry on a card that belongs to no game, so it sits on
  // a card and nowhere else, says where on the card it goes, and names no game.
  "system-part-in-a-save": bundle(map({ 0: "save", 1: "ps2" }), [
    part({ id: 0 }),
    part({ id: 1, kind: "system", path: ["BWNETCNF", "BWNETCNF"], payload: pattern(16, 103) }),
  ]),
  "system-part-without-path": card("ps2", "ps2-mc", 8388608, [part({ kind: "system", payload: pattern(16, 107) })]),
  "system-part-naming-a-game": card("ps2", "ps2-mc", 8388608, [
    part({ kind: "system", path: ["BWNETCNF"], game: FFX, payload: Buffer.alloc(0) }),
  ]),

  // `taken_at` is when a state or a screenshot was taken, which an in-game save
  // has no field for. `taken_with` and `origin` belong to a state alone.
  "taken-at-on-a-save": bundle(map({ 0: "save", 1: "gba", 7: TAKEN_AT }), [part()]),
  "taken-with-on-a-screenshot": bundle(map({ 0: "screenshot", 8: map({ 0: "little" }) }), [
    screenshot(0, pattern(16, 59)),
  ]),
  "origin-on-a-save": bundle(map({ 0: "save", 9: "auto" }), [part()]),

  // An origin names a category everyone shares, so like a binding it is
  // spec-owned, and a minted one is malformed.
  "origin-reverse-dns": bundle(map({ 0: "state", 3: MGBA, 9: "io.mgba.rewind" }), [smallStatePart()]),

  // Each `taken_with` entry takes only its own values, so that one setting has
  // one spelling. A byte order is little or big and a word size 32 or 64 bits.
  // A format version is a number, never the text a file writes it as. A
  // language tag is in BCP 47's own case, with the language in lower case.
  "byte-order-unknown": bundle(map({ 0: "state", 3: MGBA, 8: map({ 0: "middle" }) }), [smallStatePart()]),
  "word-size-16": bundle(map({ 0: "state", 3: MGBA, 8: map({ 1: 16 }) }), [smallStatePart()]),
  "format-version-as-text": bundle(map({ 0: "state", 3: MGBA, 8: map({ 5: "72" }) }), [smallStatePart()]),
  "language-not-canonical": bundle(map({ 0: "state", 3: MGBA, 8: map({ 3: "EN-us" }) }), [smallStatePart()]),

  // An optional map, text or byte string is absent rather than empty: an
  // empty one is a second spelling of absence.
  "empty-game": bundle(map({ 0: "save", 1: "gb", 2: new Map() }), [part()]),
  "empty-part-game": bundle(map({ 0: "save", 1: "gb" }), [part({ game: new Map() })]),
  "empty-source": bundle(map({ 0: "save", 1: "gb", 3: new Map() }), [part()]),
  "empty-taken-with": bundle(map({ 0: "state", 3: MGBA, 8: new Map() }), [smallStatePart()]),
  "empty-description": bundle(map({ 0: "save", 5: "" }), [part()]),
  "empty-serial": bundle(map({ 0: "save", 2: map({ 3: "", 4: "Pokemon Red" }) }), [part()]),
  "empty-dirent": bundle(map({ 0: "save" }), [part({ extra: new Map([[5, Buffer.alloc(0)]]) })]),

  // Empty maps, which absence already encodes.
  "empty-core-options": bundle(map({ 0: "state", 3: MGBA, 8: map({ 4: new Map() }) }), [smallStatePart()]),
  "empty-firmware": bundle(map({ 0: "state", 3: MGBA, 8: map({ 2: [] }) }), [smallStatePart()]),

  // A digest has to match the length its algorithm tag implies, and the tag has
  // to be one of the four the shared type defines. Neither is recoverable by
  // guessing, so both are malformed rather than skippable.
  "rom-hash-wrong-length": bundle(map({ 0: "save", 2: map({ 1: [new Tag(18540, pattern(20))] }) }), [part()]),
  "rom-hash-unknown-tag": bundle(map({ 0: "save", 2: map({ 1: [new Tag(9999, pattern(32))] }) }), [part()]),

  // Empty containers, which absence already encodes.
  "empty-rom-hashes": bundle(map({ 0: "save", 2: map({ 1: [] }) }), [part()]),
  "empty-game-id": bundle(map({ 0: "save", 2: map({ 0: new Map() }) }), [part()]),

  // A part's sha256 is exactly 32 bytes; the spec pins the algorithm, so a
  // shorter digest is a different algorithm smuggled in without its tag.
  "part-sha256-wrong-length": bundle(map({ 0: "save" }), [
    part({ extra: new Map([[9, new Tag(18540, pattern(16))]]) }),
  ]),

  // The tag is what lets a generic reader name the digest, so an untagged one
  // is not a hash value at all. A different algorithm's tag is rejected too:
  // this spec pins sha256 here so that identity has exactly one answer.
  "part-sha256-untagged": bundle(map({ 0: "save" }), [part({ extra: new Map([[9, pattern(32)]]) })]),
  "part-sha256-wrong-algorithm": bundle(map({ 0: "save" }), [
    part({ extra: new Map([[9, new Tag(18542, pattern(20))]]) }),
  ]),

  // A pre-renumber bundle, from when the payload sat in the unsigned range.
  // Key 11 is `game` now, and the payload is at -1, so this is rejected rather
  // than read as a game map.
  "payload-at-old-key-8": bundle(map({ 0: "save" }), [
    new Map([
      [0, 0],
      [8, SAVE.length],
      [9, digest(SAVE)],
      [11, SAVE],
    ]),
  ]),

  // A save holds no nested bundle: a component that is a card of its own makes
  // the bundle a device. A state holds none either: a state and an in-game save
  // in one file is a collection of two bundles.
  "save-holding-a-bundle-part": bundle(map({ 0: "save", 1: "n64", 2: MK64 }), [
    part({ id: 0, role: "cartridge", payload: pattern(512, 21), extra: n64Chip("eeprom-4k") }),
    nested(
      bundle(map({ 0: "card", 1: "n64", 4: map({ 0: "n64-cpak", 1: 32768 }) }), [
        nested(smallSave("n64", MK64), { id: 0, role: "controller-pak-1", path: ["MARIOKART64"], slot: 1 }),
      ]),
      { id: 1, role: "controller-pak-1" },
    ),
  ]),
  "state-holding-a-bundle-part": bundle(map({ 0: "state", 3: MGBA }), [
    smallStatePart(),
    nested(smallSave("gb", POKEMON), { id: 1 }),
  ]),

  // A card's own parts are its saves, each nested, and the entries beside them.
  // A bare save part on a card is a save flattened out of the bundle it
  // belongs in.
  "card-holding-a-bare-save": card("psx", "ps1-mc", 131072, [part({ role: "memcard-1", payload: pattern(16, 5) })]),

  // A device's component sits in a socket, and the role is the whole of what
  // tells two components apart, so it is required.
  "device-component-without-role": bundle(map({ 0: "device", 1: "sega-cd" }), [
    nested(bundle(map({ 0: "save", 1: "sega-cd" }), [part({ payload: pattern(16, 11) })]), { id: 0 }),
  ]),

  // A `bundle` part's media type is this format's by construction, so it names
  // none. It names no binding either: that belongs on the part inside holding
  // the bound bytes.
  "bundle-part-with-content-type": card("psx", "ps1-mc", 131072, [
    (() => {
      const p = nested(smallSave(), { id: 0, role: "memcard-1", path: ["BASLUS-00594"], slot: 1 });
      p.set(6, "application/vnd.1saves+cbor");
      return p;
    })(),
  ]),
  "bundle-part-with-binding": card("psx", "ps1-mc", 131072, [
    nested(smallSave(), { id: 0, role: "memcard-1", path: ["BASLUS-00594"], slot: 1, binding: "device" }),
  ]),

  // Part key 12 is an index copy of a nested bundle's `system`, so it sits on a
  // `bundle` part and nowhere else.
  "system-on-a-plain-part": bundle(map({ 0: "save", 1: "gb" }), [part({ system: "gb" })]),

  // A whole card belongs to no one game, so a `card-image` names none.
  "card-image-naming-a-game": bundle(map({ 0: "card", 1: "psx", 4: map({ 0: "ps1-mc", 1: 131072 }) }), [
    part({ role: "memcard-1", payload: pattern(16, 7), kind: "card-image", game: FF7 }),
  ]),

  // `bound_to` comes only with `binding`, and holds only the identifiers its
  // value names: a console's for `device`, never an account's.
  "bound-to-without-binding": bundle(map({ 0: "save", 1: "ps3" }), [
    part({ payload: pattern(16), extra: new Map([[14, map({ 0: pattern(4, 3) })]]) }),
  ]),
  "bound-to-naming-another-target": bundle(map({ 0: "save", 1: "ps3" }), [
    part({ payload: pattern(16), binding: "device", extra: new Map([[14, map({ 1: pattern(8, 3) })]]) }),
  ]),

  // An element left out at the end of the top-level array is not written. A
  // `null` there would be a second way to say a bundle has no archive, or no
  // element past it. A decoder rejects the second even though it carries an
  // element it does not know: no array ends in `null`.
  "archive-null-at-the-end": new Tag(BUNDLE_TAG, [map({ 0: "save", 1: "gb" }), [part()], null]),
  "archive-then-null": new Tag(BUNDLE_TAG, [map({ 0: "save", 1: "gb" }), [part()], map({ 6: "unaltered" }), null]),

  // Every key of an archive map is optional, so an empty one says nothing and is
  // left out. So is an empty item, rights map or list, and an empty term.
  "archive-empty": archived(new Map()),
  "archive-item-empty": archived(map({ 5: new Map() })),
  "archive-rights-empty": archived(map({ 8: new Map() })),
  "archive-images-empty": archived(map({ 5: map({ 7: [] }) })),
  "archive-files-empty": archived(map({ 4: [] })),
  "archive-credits-empty-list": archived(map({ 7: map({ player: [] }) })),
  "archive-subject-empty": archived(map({ 10: [""] })),

  // Zero reads is no capture at all.
  "archive-reads-zero": archived(map({ 3: 0 })),

  // A date is tag 1 over whole seconds, or EDTF text to the day or coarser. A
  // time of day in text is a moment, which takes tag 1, and free-form text is
  // no date at all.
  "archive-date-with-time": archived(map({ 2: "1998-11-21T10:00:00Z" })),
  "archive-date-not-edtf": archived(map({ 1: "circa 1999" })),
  "archive-date-as-float": archived(map({ 2: new Tag(1, new Float(1794913200.5)) })),

  // Level 1 of EDTF leaves digits unknown from the right only. A year with an
  // `X` names no month, and an unknown month names no known day. Both are level
  // 2, which a level-1 parser rejects.
  "archive-date-unknown-year-with-a-month": archived(map({ 1: "199X-04" })),
  "archive-date-unknown-month-with-a-day": archived(map({ 1: "1999-XX-15" })),
  "archive-restricted-until-as-text": archived(map({ 8: map({ 3: "2050-01-01" }) })),

  // A file carried whole names its part and nothing the payload gives. A file
  // left behind gives its length. Each names itself with a path, and its zone
  // is one real zones occupy.
  "archive-file-with-part-and-size": archived(map({ 4: [map({ 0: ["a.sav"], 1: 4, 4: 0 })] })),
  "archive-file-with-part-and-hashes": archived(
    map({ 4: [map({ 0: ["a.sav"], 3: [new Tag(18542, pattern(20, 7))], 4: 0 })] }),
  ),
  "archive-file-without-part-or-size": archived(map({ 4: [map({ 0: ["a.sav"], 2: [CAPTURED_AT] })] })),
  "archive-file-without-a-name": archived(map({ 4: [map({ 1: 4 })] })),
  "archive-file-name-as-text": archived(map({ 4: [map({ 0: "a.sav", 1: 4 })] })),
  "archive-file-zone-out-of-range": archived(map({ 4: [map({ 0: ["a.sav"], 1: 4, 2: [CAPTURED_AT, 86400] })] })),

  // A catalog, an authority file and a credit role are named the way the spec
  // says: the first two in reverse-DNS, the role as a slug from its list. A
  // person is credited under a name, and a rights statement is a URI.
  "archive-ids-not-reverse-dns": archived(map({ 0: map({ museum: 1 }) })),
  "archive-credit-role-reverse-dns": archived(map({ 7: map({ "io.example.tester": [map({ 0: "A. Tester" })] }) })),
  "archive-battery-reverse-dns": archived(map({ 5: map({ 5: "io.example.supercap" }) })),
  "archive-agent-without-name": archived(map({ 7: map({ player: [map({ 1: map({ "org.example": 1 }) })] }) })),
  "archive-statement-not-a-uri": archived(map({ 8: map({ 0: "CC0-1.0" }) })),

  // An attachment names itself with a path, and says what its bytes are. A list
  // of none is left out. An image is named by its attachment's name, never by a
  // part's id.
  "archive-attachments-empty": archived(map({ 11: [] })),
  "archive-attachment-without-content-type": archived(map({ 11: [map({ 0: ["a.tiff"], "-1": pattern(16) })] })),
  "archive-attachment-without-a-name": archived(map({ 11: [map({ 1: "image/tiff", "-1": pattern(16) })] })),
  "archive-attachment-name-as-text": archived(map({ 11: [attachment("a.tiff", pattern(16))] })),
  "archive-image-as-a-part-id": archived(map({ 5: map({ 7: [0] }) })),

  // A file kept whole names exactly one place its bytes are, and no hash those
  // bytes already give.
  "archive-file-with-part-and-attachment": archived(
    map({ 4: [map({ 0: ["a.sav"], 4: 0, 5: ["a.sav"] })], 11: [attachment(["a.sav"], pattern(16))] }),
  ),
  "archive-file-with-attachment-and-hashes": archived(
    map({
      4: [map({ 0: ["a.sav"], 3: [new Tag(18542, pattern(20, 7))], 5: ["a.sav"] })],
      11: [attachment(["a.sav"], pattern(16))],
    }),
  ),

  // A `filename` is a path, on an `aux` part or a kind a producer minted. A
  // save part has the save's own address, and no name of its own.
  "filename-on-a-save-part": bundle(map({ 0: "save" }), [part({ extra: new Map([[16, ["a.sav"]]]) })]),
  "filename-as-text": bundle(map({ 0: "save" }), [
    part({ kind: "aux", payload: pattern(16), extra: new Map([[16, "a.sav"]]) }),
  ]),
  "filename-empty": bundle(map({ 0: "save" }), [
    part({ kind: "aux", payload: pattern(16), extra: new Map([[16, []]]) }),
  ]),

  // A relation names a bundle by its content hash, which is a SHA-256 under tag
  // 18540 and nothing else.
  "archive-relation-not-sha256": archived(map({ 9: map({ "derived-from": [new Tag(18542, pattern(20, 3))] }) })),

  // The file is one tagged item and nothing else. Trailing bytes, the
  // self-describe tag in front, or no bundle tag at all each make it something
  // other than a bundle.
  "trailing-byte": new Raw(Buffer.concat([encode(bundle(map({ 0: "save" }), [part()])), Buffer.from([0x00])])),
  "self-describe-tag": new Tag(55799, bundle(map({ 0: "save" }), [part()])),
  untagged: [map({ 0: "save" }), [part()]],
};

// ---------------------------------------------------------------------------
// Malformed by the *determinism* rules rather than the data model.
//
// RFC 8949 section 4.2 is what makes the content hash a function of what a
// bundle says, and a schema cannot see any of it: CDDL validates the decoded
// data, so every case below decodes to a structurally perfect bundle and would
// pass the schema. A decoder that accepts them computes a different content
// hash from every other decoder, which is the one thing the format cannot
// tolerate. Nothing else in this suite covers these, so they are hand-encoded.
//
// Each is the `minimal` bundle with exactly one encoding rule broken. The
// canonical bytes are:
//
//   da 31534156        tag 827539798
//   82                 array(2)
//   a1                 header: map(1)
//   00 64 73617665       0: "save"                 shape
//   81                 parts: array(1)
//   a3                 part: map(3)
//   00 00                 0: 0                      id
//   09 d9486c 5820 …      9: 18540(h'…32 bytes…')   sha256
//   20 44 53415645       -1: h'SAVE'                payload

const MINIMAL_HEAD = "da3153415682a100647361766581";
const PART_ID = "0000";
const PART_SHA = "09d9486c5820" + sha256(SAVE).toString("hex");
const PART_PAYLOAD = "204453415645";
const hex = (...parts) => new Raw(Buffer.from(parts.join(""), "hex"));

export const malformedDeterminism = {
  // 9f/ff is an indefinite-length array. Definite lengths everywhere is the
  // first thing 4.2 requires, and an encoder that streams without knowing its
  // length ahead of time produces this without meaning to.
  "indefinite-length-parts": hex("da3153415682a1006473617665", "9f", "a3", PART_ID, PART_SHA, PART_PAYLOAD, "ff"),
  "indefinite-length-part-map": hex(MINIMAL_HEAD, "bf", PART_ID, PART_SHA, PART_PAYLOAD, "ff"),

  // 18 00 encodes 0 in two bytes where 00 does it in one. Preferred
  // serialization means the shortest head that fits, and a library that always
  // writes a fixed width emits this.
  "non-preferred-key-head": hex(MINIMAL_HEAD, "a3", "1800", "00", PART_SHA, PART_PAYLOAD),
  "non-preferred-value-head": hex(MINIMAL_HEAD, "a3", "00", "1800", PART_SHA, PART_PAYLOAD),

  // Keys sort by the bytewise order of their encodings. Here 9 precedes 0,
  // which decodes to the same map and hashes differently.
  "map-keys-out-of-order": hex(MINIMAL_HEAD, "a3", PART_SHA, PART_ID, PART_PAYLOAD),

  // Two entries for key 0. A decoder that keeps the last one and a decoder
  // that keeps the first disagree about what the bundle says.
  "duplicate-map-key": hex(MINIMAL_HEAD, "a4", PART_ID, "0001", PART_SHA, PART_PAYLOAD),

  // A byte string has a definite length too. 5f/ff is the payload sent in two
  // chunks, which decodes to the same four bytes.
  "indefinite-length-payload": hex(MINIMAL_HEAD, "a3", PART_ID, PART_SHA, "20", "5f", "425341", "424645", "ff"),

  // A length is a head like any other, so it takes the shortest form that fits.
  // A streaming encoder that reserves four bytes for a length writes this.
  "non-preferred-length-head": hex(MINIMAL_HEAD, "a3", PART_ID, PART_SHA, "20", "5a00000004", "53415645"),

  // Parts sit in strictly ascending `id` order. This one holds id 1 then id 0,
  // which decodes to the same two parts and hashes differently. The parts sit
  // in different slots, so nothing else about them is wrong.
  "parts-out-of-order": bundle(map({ 0: "save" }), [
    part({ id: 1, slot: 2 }),
    part({ id: 0, slot: 1, payload: pattern(16, 3) }),
  ]),

  // Strictly ascending means no two parts share an `id`, so nothing says which
  // of the two an extension key names.
  "parts-share-an-id": bundle(map({ 0: "save" }), [
    part({ id: 0, slot: 1 }),
    part({ id: 0, slot: 2, payload: pattern(16, 3) }),
  ]),

  // Text is in NFC. "Pokémon" written with a combining acute (U+0065 U+0301)
  // rather than the precomposed é (U+00E9) is the same string to a reader and
  // a different one to a hash. Real catalogues carry both forms.
  "text-not-nfc": bundle(map({ 0: "save", 1: "gb", 2: map({ 4: "Pok\u0065\u0301mon Red" }) }), [part()]),

  // Hash values sort ascending by tag, so sha1 (18542) after sha256 (18540).
  // Reversed here.
  "rom-hashes-out-of-order": bundle(
    map({ 0: "save", 2: map({ 1: [new Tag(18542, pattern(20, 7)), new Tag(18540, pattern(32, 11))] }) }),
    [part()],
  ),

  // At most one entry per algorithm. Two sha256 digests name two different
  // files, and nothing says which one the bundle means.
  "rom-hashes-duplicate-algorithm": bundle(
    map({ 0: "save", 2: map({ 1: [new Tag(18540, pattern(32, 13)), new Tag(18540, pattern(32, 17))] }) }),
    [part()],
  ),

  // The ordering rule holds for every list of hash values, a firmware file's
  // in `taken_with` as much as `rom_hashes`.
  "firmware-hashes-out-of-order": bundle(
    map({
      0: "state",
      3: MGBA,
      8: map({
        2: [map({ 0: ["gba_bios.bin"], 1: [new Tag(18542, pattern(20, 7)), new Tag(18540, pattern(32, 11))] })],
      }),
    }),
    [smallStatePart()],
  ),

  // The encoding rules hold at every depth. This card's save sets its part's
  // `id` in two bytes where one does, and the outer `sha256` is over those
  // bytes, so only the encoding is wrong.
  "nested-bundle-not-canonical": card("psx", "ps1-mc", 131072, [
    part({
      id: 0,
      role: "memcard-1",
      path: ["BASLUS-00594"],
      slot: 1,
      kind: "bundle",
      system: "psx",
      payload: Buffer.from("da3153415682a2006473617665016370737881a3" + "1800" + PART_SHA + PART_PAYLOAD, "hex"),
    }),
  ]),

  // An archive map's subjects, and each list of content hashes in its
  // relations, run in ascending order with nothing repeated. Otherwise one set
  // has as many encodings as it has orderings.
  "archive-subjects-out-of-order": archived(map({ 10: ["pokemon", "name removed"] })),
  "archive-subjects-repeated": archived(map({ 10: ["pokemon", "pokemon"] })),
  "archive-relations-out-of-order": archived(
    map({ 9: map({ "same-as": contentHashes(gbSave, smallSave("gb", POKEMON)).reverse() }) }),
  ),
  "archive-relations-repeated": archived(
    map({ 9: map({ "same-as": [...contentHashes(gbSave), ...contentHashes(gbSave)] }) }),
  ),

  // A list keyed by path runs in ascending order of path, segment by segment,
  // with no path repeated: `firmware`, and an archive map's `files` and
  // `attachments`. A path that runs out first sorts first.
  "firmware-out-of-order": bundle(
    map({
      0: "state",
      3: MGBA,
      8: map({
        2: [
          map({ 0: ["gba_bios.bin"], 1: [new Tag(18542, pattern(20, 7))] }),
          map({ 0: ["gba"], 1: [new Tag(18542, pattern(20, 9))] }),
        ],
      }),
    }),
    [smallStatePart()],
  ),
  "firmware-path-repeated": bundle(
    map({
      0: "state",
      3: MGBA,
      8: map({
        2: [
          map({ 0: ["gba_bios.bin"], 1: [new Tag(18542, pattern(20, 7))] }),
          map({ 0: ["gba_bios.bin"], 1: [new Tag(18542, pattern(20, 9))] }),
        ],
      }),
    }),
    [smallStatePart()],
  ),
  "archive-files-out-of-order": archived(
    map({ 4: [map({ 0: ["saves", "a.sav"], 1: 4 }), map({ 0: ["saves"], 1: 8 })] }),
  ),
  "archive-attachments-repeated": archived(
    map({ 11: [attachment(["a.tiff"], pattern(16)), attachment(["a.tiff"], pattern(16, 3))] }),
  ),
};

// ---------------------------------------------------------------------------
// Malformed by rules that need a look inside a payload or an extension value,
// or a comparison across parts or maps.
//
// The schema checks what each map holds, but not what sits inside a nested
// bundle's bytes or under an extension key, and not a rule that compares one
// value with another. These are the cases an implementation has to catch on
// its own.

const innerSave = bundle(map({ 0: "save", 1: "psx", 2: MGS }), [part({ payload: pattern(16, 5) })]);

export const malformedStructure = {
  // An excerpt's ROM is the one the header's game hashes, so the hashes have to
  // be there.
  "excerpt-without-rom-hashes": snesState(
    [excerpt(1, 0x034a10, pattern(16, 83), { address: 0xc34a10 })],
    map({ 4: "Final Fantasy III" }),
  ),

  // The limit is on a state's excerpts together, so one alone can break it,
  // and so can 8192 and 8193 bytes, one byte over between them.
  "excerpt-over-16-kib": snesState([excerpt(1, 0, pattern(16385, 83))]),
  "excerpts-over-16-kib-together": snesState([
    excerpt(1, 0, pattern(8192, 83)),
    excerpt(2, 0x10000, pattern(8193, 89)),
  ]),

  // `requested` says the ROM ended first, so it is longer than what came back.
  "excerpt-requested-not-longer": snesState([excerpt(1, 0x0ffff0, pattern(16, 103), { requested: 16 })]),
  "excerpt-requested-of-nothing": snesState([excerpt(1, 0, Buffer.alloc(0), { requested: 0 })]),
  "excerpt-empty-without-requested": snesState([excerpt(1, 0x100100, Buffer.alloc(0))]),

  // Excerpts sit in ascending order of offset, and a run that continues
  // another is joined to it, so two producers write one set of parts.
  "excerpts-out-of-order": snesState([excerpt(1, 0x200, pattern(16, 83)), excerpt(2, 0x100, pattern(16, 89))]),
  "excerpts-that-continue": snesState([excerpt(1, 0x100, pattern(16, 83)), excerpt(2, 0x110, pattern(16, 89))]),
  "excerpts-that-overlap": snesState([
    excerpt(1, 0x034a10, pattern(32, 83), { address: 0xc34a10 }),
    excerpt(2, 0x034a20, pattern(32, 89), { address: 0xc34a20 }),
  ]),

  // A state's excerpts all carry an address or none does, since a run with one
  // and a run without could continue each other and not be joined.
  "excerpts-with-and-without-an-address": snesState([
    excerpt(1, 0x100, pattern(16, 83)),
    excerpt(2, 0x200, pattern(16, 89), { address: 0xc00200 }),
  ]),

  // A ratio has one spelling, its lowest terms, or one screenshot would have two
  // content hashes.
  "aspect-not-in-lowest-terms": bundle(map({ 0: "screenshot" }), [screenshot(0, pattern(16, 59), "image/png", [8, 6])]),

  // A `bundle` part's payload has to decode as a bundle at all, and as a shape
  // its holder may hold. This one is a plain save's bytes.
  "bundle-part-payload-not-a-bundle": card("psx", "ps1-mc", 131072, [
    part({ id: 0, role: "memcard-1", path: ["BASLUS-00594"], kind: "bundle", payload: pattern(16, 5), system: "psx" }),
  ]),

  // A collection never holds another collection.
  "collection-in-a-collection": bundle(map({ 0: "collection" }), [
    nested(bundle(map({ 0: "collection" }), [smallEntry]), { id: 0 }),
  ]),

  // A card holds saves and nothing nested beyond them, and a device holds cards
  // and saves.
  "card-holding-a-card": card("psx", "ps1-mc", 131072, [
    nested(bundle(map({ 0: "card", 1: "psx", 4: map({ 0: "ps1-mc", 1: 131072 }) }), [smallCardEntry]), {
      id: 0,
      role: "memcard-1",
    }),
  ]),
  "device-holding-a-collection": bundle(map({ 0: "device", 1: "sega-cd" }), [
    smallComponent,
    nested(bundle(map({ 0: "collection" }), [smallEntry]), { id: 1, role: "ram-cart" }),
  ]),
  "device-holding-a-state": bundle(map({ 0: "device", 1: "gba" }), [
    nested(bundle(map({ 0: "state", 3: MGBA }), [smallStatePart()]), { id: 0, role: "cartridge" }),
  ]),

  // One bad part makes the whole bundle malformed, however deep it sits. The
  // card and its first save are fine; the second save writes out a default,
  // so the card is malformed too, and a decoder keeps neither save.
  "nested-save-spelling-out-a-default": card("psx", "ps1-mc", 131072, [
    smallCardEntry,
    nested(bundle(map({ 0: "save", 1: "psx", 2: FF7 }), [part({ role: "primary", payload: pattern(16, 3) })]), {
      id: 1,
      role: "memcard-1",
      path: ["BASCUS-94163FF7-S01"],
      slot: 2,
    }),
  ]),

  // A part's `sha256` is the digest of its payload. Here it names other bytes,
  // so a decoder handing the payload out would hand out something corrupt.
  "part-sha256-mismatch": bundle(map({ 0: "save", 1: "gb" }), [
    part({ extra: new Map([[9, new Tag(18540, sha256(Buffer.from("something else")))]]) }),
  ]),

  // The outer sha256 is the inner bundle's identity, which is what makes
  // extracting a save a byte copy. Here it names bytes the payload is not.
  "bundle-part-sha256-mismatch": card("psx", "ps1-mc", 131072, [
    (() => {
      const p = nested(innerSave, { id: 0, role: "memcard-1", path: ["BASLUS-00594"] });
      p.set(9, new Tag(18540, sha256(Buffer.from("something else"))));
      return p;
    })(),
  ]),

  // No two parts may agree on `role`, `path` and `slot` together, and with all
  // three defaulting to absence two bare parts collide on every one of them.
  // That is a bundle a consumer cannot name a part in, or match against a
  // target, so it cannot act on it at all.
  "parts-share-an-address": bundle(map({ 0: "save" }), [part({ id: 0 }), part({ id: 1, payload: pattern(16, 19) })]),

  // A device's components never share a role, whatever else tells them apart.
  // These two differ in `path`, which the ordinary addressing rule would allow.
  "device-components-share-a-role": bundle(map({ 0: "device", 1: "sega-cd" }), [
    smallComponent,
    nested(bundle(map({ 0: "save", 1: "sega-cd" }), [part({ payload: pattern(16, 13) })]), {
      id: 1,
      role: "internal",
      path: ["second"],
    }),
  ]),

  // A part's `game` that equals the header's is a default spelled out, since
  // a part with none takes the header's. On a card of one game, that makes an
  // index copy on each save's part a second spelling of the same card.
  "part-game-equal-to-header": bundle(map({ 0: "save", 1: "gb", 2: POKEMON }), [part({ game: POKEMON })]),
  "card-of-one-game-with-index-copies": cardOfOneGame(true),

  // Every part of one card names the same socket, or none does: a card sat in
  // one slot when it was read.
  "card-parts-disagree-on-role": card("psx", "ps1-mc", 131072, [
    smallCardEntry,
    nested(smallSave("psx", FF7), { id: 1, role: "memcard-2", path: ["BASCUS-94163FF7-S01"], slot: 2 }),
  ]),

  // A state bundle holds exactly one state part. Without one there is nothing
  // to load, and with two a consumer cannot tell which one the bundle is.
  "state-without-a-state-part": bundle(map({ 0: "state", 3: MGBA }), [screenshot(0, pattern(16, 59))]),
  "state-with-two-state-parts": bundle(map({ 0: "state", 3: MGBA }), [
    smallStatePart({ id: 0, slot: 1 }),
    smallStatePart({ id: 1, slot: 2, payload: pattern(16, 97) }),
  ]),

  // And at most one screenshot, since the screenshot is the state's picture.
  // A screenshot part takes no `role`, `path` or `slot`, so two of them also
  // share an address: a decoder may catch this by either rule.
  "state-with-two-screenshots": bundle(map({ 0: "state", 3: MGBA }), [
    smallStatePart(),
    screenshot(1, pattern(16, 59)),
    screenshot(2, pattern(16, 101)),
  ]),

  // A `system` file sits in a directory that has a `system` part of its own,
  // ahead of the file's, so a writer has made the directory before it reaches
  // the file. Here the directory is missing, and then it comes too late.
  "system-file-without-its-directory": card("ps2", "ps2-mc", 8388608, [
    part({ kind: "system", path: ["BWNETCNF", "icon.sys"], dirent: pattern(512, 8), payload: pattern(16, 9) }),
  ]),
  "system-file-before-its-directory": card("ps2", "ps2-mc", 8388608, [
    part({ id: 0, kind: "system", path: ["BWNETCNF", "icon.sys"], dirent: pattern(512, 8), payload: pattern(16, 9) }),
    part({ id: 1, kind: "system", path: ["BWNETCNF"], dirent: pattern(512, 7), payload: Buffer.alloc(0) }),
  ]),

  // A Neo Geo save's `path` is its NGH number in four lowercase hex digits, a
  // dash, then its sub-number in one more. Sub-number 10 is `a` and NGH 201 is
  // `0201`, so neither of these is how a producer spells them.
  "neogeo-path-uppercase": neogeoCard({ path: ["0201-A"], dirent: Buffer.from([0x0a, 0x02, 0x01, 0x05]) }),
  "neogeo-path-unpadded": neogeoCard({ path: ["201-0"] }),

  // A `dirent` is as long as its card's format makes it. A Neo Geo entry is
  // four bytes, and this one stops at three. A PS1 entry is 128 bytes, and
  // this one is 127.
  "dirent-wrong-length": neogeoCard({ dirent: Buffer.from([0x00, 0x02, 0x01]) }),
  "ps1-dirent-wrong-length": card("psx", "ps1-mc", 131072, [
    nested(smallSave(), { id: 0, role: "memcard-1", path: ["BASLUS-00594"], slot: 1, dirent: pattern(127, 3) }),
  ]),

  // A Neo Geo card's `system_area` is its whole 64-byte header block, which
  // carries the cardholder username and the card's region. The username alone
  // is 16 bytes and leaves the region behind.
  "neogeo-system-area-only-the-username": neogeoCard({}, pattern(16, 79)),

  // An N64 note's `path` is its name decoded through the pak's character
  // table, which has no lowercase letters. So this spelling cannot have come
  // from a note, and a producer leaves `path` out rather than invent one.
  "n64-path-outside-the-table": n64Pak(["MarioKart64"]),

  // A note's name is 16 bytes, so its spelling runs to 16 characters at most
  // before any extension. This one has 17 and no extension. Its extension is 4
  // bytes, so the next one has 5 after the dot.
  "n64-path-longer-than-a-note-name": n64Pak(["MARIOKART64DELUXE"]),
  "n64-path-extension-too-long": n64Pak(["MARIOKART64.ABCDE"]),

  // An N64 cartridge's chip fixes how long its payload is. A 16 Kbit EEPROM is
  // 2048 bytes, and this payload is the 512 of a 4 Kbit one, which is the
  // mix-up the key is there to prevent.
  "n64-cartridge-wrong-size": n64Cartridge(YOSHI, "eeprom-16k", { size: 512 }),

  // The chip names count kilobits, as the chips are sold. This one counts the
  // payload in KiB instead, so it is no chip the key's page lists, and a
  // consumer could not say how long the save should be.
  "n64-chip-undefined": n64Cartridge(OOT, "sram-32k", { size: 32768 }),

  // The value is a map whose key 0 names the chip. A bare name is not one.
  "n64-chip-not-a-map": bundle(map({ 0: "save", 1: "n64", 2: SM64 }), [
    part({ role: "cartridge", payload: pattern(512, 21), extra: new Map([["x.1sav.n64", "eeprom-4k"]]) }),
  ]),

  // The `cartridge` part of an N64 save says which chip it holds. Neither the
  // bytes nor their length can say it for the part.
  "n64-cartridge-without-its-chip": n64Cartridge(MK64, null, { size: 512 }),

  // The same inside a device and inside a state. The part has the role
  // `cartridge` in a bundle naming `n64`, so it is marked as a cartridge's
  // however deep it sits and whatever shape holds it.
  "n64-device-cartridge-without-its-chip": n64Device(n64Cartridge(MK64, null, { size: 512 })),
  "n64-state-cartridge-without-its-chip": bundle(
    map({ 0: "state", 1: "n64", 2: MK64, 3: map({ 2: "retroarch", 4: "mupen64plus-next" }) }),
    [smallStatePart({ id: 0, slot: 1 }), part({ id: 1, role: "cartridge", payload: pattern(512, 21) })],
  ),

  // The key goes on the part holding the chip's memory and nowhere else. A
  // header, the `bundle` part wrapping a device's cartridge save, a note's own
  // save, a `game` map and a Game Boy cartridge's part each hold something
  // other than an N64 chip.
  "n64-chip-on-the-header": bundle(map({ 0: "save", 1: "n64", 2: MK64, "x.1sav.n64": map({ 0: "eeprom-4k" }) }), [
    part({ role: "cartridge", payload: pattern(512, 21), extra: n64Chip("eeprom-4k") }),
  ]),
  "n64-chip-on-a-bundle-part": n64Device(n64Cartridge(MK64, "eeprom-4k"), { extra: n64Chip("eeprom-4k") }),
  "n64-chip-on-a-note": n64PakWithNote(n64Chip("eeprom-4k")),
  "n64-chip-in-a-game-map": bundle(
    map({ 0: "save", 1: "n64", 2: map({ 3: "NUS-NKTE", 4: "Mario Kart 64", "x.1sav.n64": map({ 0: "eeprom-4k" }) }) }),
    [part({ role: "cartridge", payload: pattern(512, 21), extra: n64Chip("eeprom-4k") })],
  ),
  "n64-chip-on-a-gb-cartridge": bundle(map({ 0: "save", 1: "gb", 2: POKEMON }), [
    part({ role: "cartridge", payload: pattern(512, 47), extra: n64Chip("eeprom-4k") }),
  ]),

  // A cartridge has one save chip, so a bundle naming `n64` holds one
  // `cartridge` part at most. These two differ only in `path`.
  "n64-two-cartridge-parts": bundle(map({ 0: "save", 1: "n64", 2: MK64 }), [
    part({ id: 0, role: "cartridge", path: ["eeprom"], payload: pattern(512, 21), extra: n64Chip("eeprom-4k") }),
    part({ id: 1, role: "cartridge", path: ["sram"], payload: pattern(32768, 23), extra: n64Chip("sram-256k") }),
  ]),

  // A Controller Pak is a card, and a note is a save on it. No part of a save
  // names a card's slot, so a note beside the cartridge's part is a save
  // flattened out of the card it belongs on.
  "n64-note-as-a-save-part": bundle(map({ 0: "save", 1: "n64", 2: MK64 }), [
    part({ id: 0, role: "cartridge", payload: pattern(512, 21), extra: n64Chip("eeprom-4k") }),
    part({ id: 1, role: "controller-pak-1", path: ["MARIOKART64"], slot: 1, payload: pattern(256) }),
  ]),

  // A 64DD disk's save holds its RAM area in one `save` part with no role, which
  // is how a decoder finds it. A role, or a second save part, leaves it unable
  // to tell which bytes are the area.
  "n64dd-disk-with-a-role": bundle(map({ 0: "save", 1: "n64dd" }), [
    part({ role: "cartridge", payload: pattern(1942080, 89) }),
  ]),
  "n64dd-disk-with-two-save-parts": bundle(map({ 0: "save", 1: "n64dd" }), [
    part({ id: 0, payload: pattern(1942080, 89) }),
    part({ id: 1, path: ["extra"], payload: pattern(16, 3) }),
  ]),

  // A 64DD disk's save is the whole of its RAM area, which no disk type makes
  // 32 KiB long. A save of part of the area cannot be told from a disk of
  // another type.
  "n64dd-disk-wrong-size": bundle(map({ 0: "save", 1: "n64dd" }), [part({ payload: pattern(32768, 89) })]),

  // A 3DS save holds its files, or what a console gives up without homebrew,
  // never both: a consumer would hold two copies of one save and nothing
  // saying which is current.
  "3ds-files-beside-card": bundle(map({ 0: "save", 1: "3ds" }), [
    part({ id: 0, path: ["savedata", "main"], payload: pattern(4096, 93) }),
    part({ id: 1, role: "cartridge", payload: pattern(131072, 97) }),
  ]),
  "3ds-files-beside-sd-files": bundle(map({ 0: "save", 1: "3ds" }), [
    part({ id: 0, path: ["savedata", "main"], payload: pattern(4096, 93) }),
    threeDsSdPart({ id: 1 }),
  ]),

  // A game whose medium is a 3DS card or title is a 3DS game, so its save names
  // `3ds` or `new-3ds`: not another system, and not none.
  "3ds-medium-on-a-gba-save": bundle(map({ 0: "save", 1: "gba", 2: map({ 6: map({ 0: "3ds" }) }) }), [
    part({ payload: pattern(32768, 93) }),
  ]),
  "3ds-medium-with-no-system": bundle(map({ 0: "save", 2: map({ 6: map({ 0: "3ds" }) }) }), [
    part({ path: ["savedata", "main"], payload: pattern(4096, 93) }),
  ]),

  // A file in the files form names its archive first and its own path after:
  // not a path that names no archive, nor one that names an archive alone.
  "3ds-files-path-outside-an-archive": bundle(map({ 0: "save", 1: "3ds" }), [
    part({ path: ["main"], payload: pattern(4096, 93) }),
  ]),
  "3ds-files-path-naming-only-the-archive": bundle(map({ 0: "save", 1: "3ds" }), [
    part({ path: ["savedata"], payload: pattern(4096, 93) }),
  ]),
  // The files form is decrypted, so nothing binds it.
  "3ds-files-bound": bundle(map({ 0: "save", 1: "3ds" }), [
    part({ path: ["savedata", "main"], payload: pattern(4096, 93), binding: "device" }),
  ]),

  // A card's save memory is the whole of the cartridge socket, and plays in any
  // 3DS, so it takes no path and no binding.
  "3ds-card-with-a-path": bundle(map({ 0: "save", 1: "3ds" }), [
    part({ role: "cartridge", path: ["savedata"], payload: pattern(131072, 97) }),
  ]),
  "3ds-card-bound": bundle(map({ 0: "save", 1: "3ds" }), [
    part({ role: "cartridge", payload: pattern(131072, 97), binding: "medium" }),
  ]),

  // A file off a console's SD card is bound to that console, by the 16 bytes of
  // its ID0, and named from the card's root.
  "3ds-sd-files-unbound": bundle(map({ 0: "save", 1: "3ds" }), [threeDsSdPart({ binding: null })]),
  "3ds-sd-files-bound-to-an-account": bundle(map({ 0: "save", 1: "3ds" }), [threeDsSdPart({ binding: "account" })]),
  "3ds-sd-files-path-not-from-the-root": bundle(map({ 0: "save", 1: "3ds" }), [
    threeDsSdPart({ path: ["title", "00040000", "00055d00", "data", "00000001.sav"] }),
  ]),
  "3ds-sd-files-device-not-16-bytes": bundle(map({ 0: "save", 1: "3ds" }), [
    threeDsSdPart({ device: Buffer.from("0011223344556677", "hex") }),
  ]),

  // A Wii save holds its files or one export, never both and never two: a
  // consumer would hold two copies of one save and nothing saying which is
  // current.
  "wii-files-beside-an-export": bundle(map({ 0: "save", 1: "wii" }), [
    part({ id: 0, path: ["banner.bin"], payload: pattern(29344, 101) }),
    part({ id: 1, role: "sd", path: WII_EXPORT, payload: pattern(70912, 103) }),
  ]),
  "wii-two-exports": bundle(map({ 0: "save", 1: "wii" }), [
    part({ id: 0, role: "sd", path: WII_EXPORT, payload: pattern(70912, 103) }),
    part({
      id: 1,
      role: "sd",
      path: ["private", "wii", "title", "RMGP", "data.bin"],
      payload: pattern(70912, 107),
    }),
  ]),

  // A game whose medium is a Wii title is a Wii game, so its save names `wii`:
  // not another system, and not none.
  "wii-medium-on-a-gc-save": bundle(map({ 0: "save", 1: "gc", 2: map({ 6: map({ 0: "wii" }) }) }), [
    part({ payload: pattern(8192, 101) }),
  ]),
  "wii-medium-with-no-system": bundle(map({ 0: "save", 2: map({ 6: map({ 0: "wii" }) }) }), [
    part({ path: ["banner.bin"], payload: pattern(29344, 101) }),
  ]),

  // Every file of a Wii save is one of several on a file system, so it names
  // its place there, from NAND or from the SD card.
  "wii-file-without-a-path": bundle(map({ 0: "save", 1: "wii" }), [part({ payload: pattern(29344, 101) })]),
  "wii-sd-file-without-a-path": bundle(map({ 0: "save", 1: "wii" }), [
    part({ role: "sd", payload: pattern(70912, 103) }),
  ]),

  // The NAND is storage built into the console, and a file from it still takes
  // no role. `internal` would put it in neither form.
  "wii-file-with-the-role-internal": bundle(map({ 0: "save", 1: "wii" }), [
    part({ role: "internal", path: ["banner.bin"], payload: pattern(29344, 101) }),
  ]),

  // Every Wii accepts an export, whichever console signed it, so nothing binds
  // it.
  "wii-export-bound": bundle(map({ 0: "save", 1: "wii" }), [
    part({ role: "sd", path: WII_EXPORT, payload: pattern(70912, 103), binding: "device" }),
  ]),

  // A DS card's save is as long as one of its chips. 8314 bytes is an 8 KiB EEPROM with DeSmuME's
  // footer still on, which no card holds.
  "nds-card-wrong-size": bundle(map({ 0: "save", 1: "nds" }), [part({ payload: pattern(8314, 91) })]),

  // An item's `images` names attachments in its own archive map that hold an
  // image, each once. Not an attachment that is not there, not a PDF, and not
  // one photo twice.
  "archive-image-naming-no-attachment": archived(map({ 5: map({ 7: [["front.tiff"]] }) })),
  "archive-image-not-an-image": archived(
    map({ 5: map({ 7: [["manual.pdf"]] }), 11: [attachment(["manual.pdf"], pattern(16), "application/pdf")] }),
  ),
  "archive-image-named-twice": archived(
    map({ 5: map({ 7: [["front.tiff"], ["front.tiff"]] }), 11: [attachment(["front.tiff"], pattern(16))] }),
  ),

  // A file kept whole names a part of its own bundle, or an attachment in its
  // own archive map.
  "archive-file-naming-no-part": archived(map({ 4: [map({ 0: ["a.sav"], 4: 5 })] })),
  "archive-file-naming-no-attachment": archived(map({ 4: [map({ 0: ["a.sav"], 5: ["a.sav"] })] })),

  // EDTF text names a day the calendar has, and a span runs forward between
  // two dates. The schema checks the digits, and none of these.
  "archive-date-impossible-day": archived(map({ 1: "1999-02-30" })),
  "archive-interval-ending-before-it-starts": archived(map({ 1: "2001/1998" })),
  "archive-interval-of-one-date": archived(map({ 1: "1998/1998" })),

  // Every bundle inside a restricted one repeats the restriction, no earlier,
  // at every depth. Otherwise a save split out of a restricted card or a
  // collection could be published at once.
  "archive-restriction-not-repeated": bundle(
    map({ 0: "collection" }),
    [smallEntry],
    map({ 8: map({ 3: RESTRICTED_UNTIL }) }),
  ),
  "archive-restriction-earlier-inside": bundle(
    map({ 0: "collection" }),
    [restrictedEntry(new Tag(1, 1893456000))],
    map({ 8: map({ 3: RESTRICTED_UNTIL }) }),
  ),
  "archive-restriction-not-repeated-two-levels-down": bundle(
    map({ 0: "collection" }),
    [
      nested(
        bundle(
          map({ 0: "card", 1: "psx", 4: map({ 0: "ps1-mc", 1: 131072 }) }),
          [nested(smallSave(), { id: 0, path: ["BASLUS-00594"], game: MGS })],
          map({ 8: map({ 3: RESTRICTED_UNTIL }) }),
        ),
        { id: 0 },
      ),
    ],
    map({ 8: map({ 3: RESTRICTED_UNTIL }) }),
  ),

  // A path's segments run to at most 512 bytes together, so a consumer can size
  // the head region. Each of these is short enough on its own.
  "path-too-long": bundle(map({ 0: "save" }), [part({ path: ["a".repeat(200), "b".repeat(200), "c".repeat(200)] })]),
};

// ---------------------------------------------------------------------------
// What a later version adds. A schema describes one version exactly, so each
// of these fails it. A decoder is looser on purpose: it accepts each, keeps it,
// and writes it back byte for byte, since the only thing an unfamiliar integer
// key or a new name in a list the spec owns can be is a later version's.

export const roundTrip = {
  // An integer key nobody has assigned yet, on a part and on the header.
  "part-unknown-integer-key": bundle(map({ 0: "save" }), [part({ extra: new Map([[20, "later"]]) })]),
  "header-unknown-integer-key": bundle(map({ 0: "save", 16: "later" }), [part()]),

  // A shape this version does not define. A decoder keeps the bundle, and
  // declines anything that depends on knowing what the shape means.
  "shape-unknown": bundle(map({ 0: "save-state" }), [part()]),

  // A card format this version does not list. A consumer keeps the card and
  // declines to write it, since it cannot rebuild what it cannot read.
  "card-format-unknown": bundle(map({ 0: "card", 1: "ps3", 4: map({ 0: "ps3-mc", 1: 131072 }) }), [
    nested(smallSave("ps3", map({ 4: "Unknown" })), { id: 0, path: ["SAVE0"] }),
  ]),

  // A new name in each of the other lists the spec owns. A kind the decoder does
  // not know is handled as `aux`; the rest are labels it carries.
  "kind-unknown": bundle(map({ 0: "save", 1: "gba" }), [
    part({ id: 0 }),
    part({ id: 1, kind: "thumbnail", payload: pattern(16, 3) }),
  ]),
  "binding-unknown": bundle(map({ 0: "save", 1: "ps3" }), [part({ binding: "region" })]),
  "origin-unknown": bundle(map({ 0: "state", 3: MGBA, 9: "rewind" }), [smallStatePart()]),
  "device-kind-unknown": bundle(map({ 0: "save", 1: "gb", 3: map({ 0: "phone", 2: "io.example.app" }) }), [part()]),

  // A new name in each of the archive map's lists, and a key a later version
  // assigns inside the map. Each is a label a decoder carries.
  "archive-alteration-unknown": archived(map({ 6: "translated" })),
  "archive-battery-unknown": archived(map({ 5: map({ 5: "capacitor" }) })),
  "archive-credit-role-unknown": archived(map({ 7: map({ translator: [map({ 0: "A. Translator" })] }) })),
  "archive-relation-unknown": archived(map({ 9: map({ "part-of": contentHashes(gbSave) }) })),
  "archive-unknown-integer-key": archived(map({ 12: "later" })),

  // An element a later version adds to the top-level array, after an archive.
  // A decoder carries it and writes it back.
  "top-level-element-unknown": new Tag(BUNDLE_TAG, [
    map({ 0: "save", 1: "gb" }),
    [part()],
    map({ 6: "unaltered" }),
    "later",
  ]),

  // The same after no archive. Every element past the parts is optional, so
  // one left out before a later one is `null`. A decoder carries it, and reads
  // the bundle as one with no archive.
  "top-level-element-after-no-archive": new Tag(BUNDLE_TAG, [map({ 0: "save", 1: "gb" }), [part()], null, "later"]),

  // A medium's keys 3 to 7 are kept for ones every kind will share, so a later
  // version is all that can assign one. The same goes for a new memory type, and
  // a new key on a `save` entry.
  "game-medium-key-kept-for-every-kind": gameMedium(map({ 0: "nes", 3: "later" })),
  "game-medium-memory-type-unknown": gameMedium(map({ 0: "nes", 1: [map({ 0: "mram", 1: 8192 })] })),
  "game-medium-memory-unknown-key": gameMedium(map({ 0: "nes", 1: [map({ 0: "sram", 1: 8192, 5: "later" })] })),
};
