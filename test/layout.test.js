// Where things land in an encoded bundle, and the determinism underneath it.
//
// These need no external tooling, so they always run. CDDL cannot express any
// of this: it validates the data model, not the encoding, which is exactly why
// the spec's ordering claims need tests of their own.

import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { decode, encode, encodedKeyLayout, everyPart, map, sha256 } from "./cbor.js";
import { part, ps1Card, valid } from "./bundles.js";

const PAYLOAD = -1;
const KIND = 1;
const SLOT = 4;
const DIRENT = 5;
const SHA256 = 9;
const GAME = 11;
const SYSTEM = 12;
const ARCHIVE = 2; // its position in the top-level array

describe("file framing", () => {
  it("starts with the 1SAV magic", () => {
    const bytes = encode(ps1Card);
    assert.equal(bytes.subarray(0, 5).toString("hex"), "da31534156");
    assert.equal(bytes.subarray(1, 5).toString("ascii"), "1SAV", "bytes 1-4 read as ASCII magic");
  });
});

describe("part key ordering", () => {
  const entries = ps1Card.value[1];

  it("assigns every key ahead of the payload", () => {
    for (const p of entries) {
      const { order } = encodedKeyLayout(p);
      assert.deepEqual(order, [0, KIND, 2, 3, SLOT, DIRENT, SHA256, GAME, SYSTEM, PAYLOAD]);
    }
  });

  it("puts the payload last, at every nesting level", () => {
    for (const { part: p } of everyPart(ps1Card)) {
      const { order } = encodedKeyLayout(p);
      assert.equal(order.at(-1), PAYLOAD);
    }
  });

  it("keeps game, slot and dirent ahead of the blob", () => {
    for (const p of entries) {
      const { offsets } = encodedKeyLayout(p);
      for (const key of [GAME, SLOT, DIRENT]) {
        assert.ok(offsets.get(key) < offsets.get(PAYLOAD), `key ${key} precedes payload`);
      }
    }
  });

  it("leaves the blob bytes at the tail of the part", () => {
    for (const { part: p } of everyPart(ps1Card)) {
      assert.ok(encode(p).subarray(-p.get(PAYLOAD).length).equals(p.get(PAYLOAD)));
    }
  });
});

describe("cheap identification", () => {
  it("fits the head region ahead of the first blob in under 2 KiB", () => {
    const bytes = encode(ps1Card);
    const firstBlob = bytes.indexOf(ps1Card.value[1][0].get(PAYLOAD));
    assert.ok(firstBlob > 0, "payload bytes appear in the encoded bundle");
    assert.ok(firstBlob < 2048, `head region is ${firstBlob} bytes, spec claims typically under 2 KiB`);
  });

  // What a card lists is its saves, and each entry's index data sits ahead of
  // that save's bundle. So listing the contents of a card never means decoding
  // one, which is why the outer part repeats the inner header's game.
  it("keeps every card entry's index data ahead of its save", () => {
    const bytes = encode(ps1Card);
    for (const { part: p, depth } of everyPart(ps1Card)) {
      if (depth !== 0) continue;
      const blobAt = bytes.indexOf(p.get(PAYLOAD));
      const gameAt = bytes.indexOf(encode(p.get(GAME)));
      assert.ok(gameAt > 0 && gameAt < blobAt, `entry ${p.get(0)}'s game hint precedes its bundle`);
    }
  });
});

describe("determinism", () => {
  it("encodes the same logical bundle to the same bytes", () => {
    assert.ok(encode(ps1Card).equals(encode(ps1Card)));
  });

  it("ignores insertion order, because keys sort on their encodings", () => {
    const forwards = part({ game: map({ 4: "Metal Gear Solid" }), slot: 1, dirent: Buffer.from("DIR") });
    const backwards = new Map([...forwards].reverse());
    assert.ok(encode(forwards).equals(encode(backwards)));
  });
});

// Why the payload sits at a negative key. Nothing in the format is allowed to
// depend on where a key lands inside a part, but -1 is chosen so that no
// unsigned key a later minor version assigns can ever displace it.
describe("negative payload key", () => {
  it("sorts after every unsigned key, whatever its magnitude", () => {
    for (const key of [0, 23, 24, 255, 256, 65535, 2 ** 32]) {
      const p = new Map([
        [key, "assigned later"],
        [PAYLOAD, Buffer.from("BLOB")],
      ]);
      assert.equal(encodedKeyLayout(p).order.at(-1), PAYLOAD, `payload still follows key ${key}`);
    }
  });

  it("costs one byte, the same as key 23 did", () => {
    assert.equal(encode(PAYLOAD).length, 1);
    assert.equal(encode(23).length, 1);
    assert.equal(encode(24).length, 2);
  });

  it("still precedes a flat extension key, which the format no longer minds", () => {
    const p = new Map([
      [0, 0],
      [PAYLOAD, Buffer.from("BLOB")],
      ["x.example.thing", map({ 0: 1 })],
    ]);
    assert.deepEqual(encodedKeyLayout(p).order, [0, PAYLOAD, "x.example.thing"]);
  });
});

// One logical bundle has one encoding, or the content hash stops being a
// function of what the bundle says. CDDL catches most of this; these are the
// rules the schema leaves out, or cannot reach. "At least one of these
// optional keys" is beyond what it can say, and it never sees inside a nested
// bundle's bytes.
describe("one encoding per bundle", () => {
  const everyBundle = function* (b, depth = 0) {
    yield { bundle: b, depth };
    for (const { bundle: inner, depth: d } of everyPart(b)) if (inner) yield { bundle: inner, depth: d };
  };

  // Absence is the only encoding of each of these. The schema catches all three
  // on a bundle's own parts, but a nested bundle is bytes to it, so this walks
  // every depth the schema cannot.
  const DEFAULTS = [
    [2, "primary", "role"],
    [KIND, "save", "kind"],
  ];
  it("never spells out a default", () => {
    for (const [name, fixture] of Object.entries(valid)) {
      for (const { part: p } of everyPart(fixture)) {
        for (const [key, def, field] of DEFAULTS) {
          assert.notEqual(p.get(key), def, `${name}: part ${p.get(0)} writes ${field} out as "${def}"`);
        }
        assert.notEqual(p.get(3)?.length, 0, `${name}: part ${p.get(0)} writes its path out as no segments`);
      }
    }
  });

  // The same rule for every optional container: nothing is absence.
  it("omits an empty container rather than encoding one", () => {
    for (const [name, fixture] of Object.entries(valid)) {
      for (const { bundle: b } of everyBundle(fixture)) {
        const header = b.value[0];
        for (const key of [2, 4, 8]) {
          const m = header.get(key);
          if (m !== undefined) assert.ok(m.size > 0, `${name}: header key ${key} is present but empty`);
        }
        const archive = b.value[ARCHIVE];
        if (b.value.length > ARCHIVE) assert.ok(archive?.size > 0, `${name}: the archive is present but empty`);
      }
      for (const { part: p } of everyPart(fixture)) {
        for (const key of [11]) {
          const m = p.get(key);
          if (m !== undefined) assert.ok(m.size > 0, `${name}: part ${p.get(0)} key ${key} is present but empty`);
        }
      }
    }
  });
});

// Paths compare segment by segment, each by its UTF-8 bytes, and a path that
// runs out first sorts first.
const comparePaths = (a, b) => {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const c = Buffer.compare(Buffer.from(a[i], "utf8"), Buffer.from(b[i], "utf8"));
    if (c !== 0) return c;
  }
  return a.length - b.length;
};
const byPath = (entries) => entries.every((e, i) => i === 0 || comparePaths(entries[i - 1].get(0), e.get(0)) < 0);
const pathKey = (path) => JSON.stringify(path);

describe("paths", () => {
  it("run to at most 512 bytes together", () => {
    for (const [name, fixture] of Object.entries(valid)) {
      for (const { part: p } of everyPart(fixture)) {
        for (const key of [3, 16]) {
          const bytes = (p.get(key) ?? []).reduce((n, seg) => n + Buffer.byteLength(seg, "utf8"), 0);
          assert.ok(bytes <= 512, `${name}: part ${p.get(0)} key ${key} runs to ${bytes} bytes`);
        }
      }
    }
  });

  it("keep a state's firmware in ascending order of path, each once", () => {
    for (const [name, fixture] of Object.entries(valid)) {
      const firmware = fixture.value[0].get(8)?.get(2);
      if (firmware) assert.ok(byPath(firmware), `${name}: firmware out of order or repeated`);
    }
  });
});

// The archive map's rules the schema cannot see: its ordered lists, the
// references from one key into another or into the parts, and its dates.
// Checked over every valid fixture at every depth, so a fixture that breaks one
// cannot pass as an example.
describe("archive map", () => {
  const ascending = (list, bytes) => list.every((v, i) => i === 0 || Buffer.compare(bytes(list[i - 1]), bytes(v)) < 0);

  // Each bundle with an archive, at every depth.
  const archives = function* () {
    for (const [name, fixture] of Object.entries(valid)) {
      const walk = function* (b) {
        const archive = b.value[ARCHIVE];
        if (archive) yield { name, bundle: b, archive };
        for (const p of b.value[1]) if (p.get(KIND) === "bundle") yield* walk(decode(p.get(PAYLOAD)));
      };
      yield* walk(fixture);
    }
  };

  it("is carried by at least one fixture", () => {
    assert.ok([...archives()].length > 0);
  });

  it("keeps subjects, each relation's hashes, files and attachments in ascending order, each once", () => {
    for (const { name, archive } of archives()) {
      const subjects = archive.get(10) ?? [];
      assert.ok(
        ascending(subjects, (s) => Buffer.from(s, "utf8")),
        `${name}: subjects out of order or repeated`,
      );
      for (const [relation, hashes] of archive.get(9) ?? new Map()) {
        assert.ok(
          ascending(hashes, (h) => h.value),
          `${name}: ${relation} out of order or repeated`,
        );
      }
      assert.ok(byPath(archive.get(4) ?? []), `${name}: files out of order or repeated`);
      assert.ok(byPath(archive.get(11) ?? []), `${name}: attachments out of order or repeated`);
    }
  });

  it("names only its own parts and attachments, and images only by attachments holding one", () => {
    for (const { name, bundle: b, archive } of archives()) {
      const parts = new Set(b.value[1].map((p) => p.get(0)));
      const attachments = new Map((archive.get(11) ?? []).map((a) => [pathKey(a.get(0)), a]));
      const images = (archive.get(5)?.get(7) ?? []).map(pathKey);
      assert.equal(new Set(images).size, images.length, `${name}: an image named twice`);
      for (const image of images) {
        assert.ok(attachments.has(image), `${name}: image ${image} names no attachment`);
        assert.match(attachments.get(image).get(1), /^image\//, `${name}: image ${image} is not an image`);
      }
      for (const file of archive.get(4) ?? []) {
        const at = pathKey(file.get(0));
        if (file.has(4)) assert.ok(parts.has(file.get(4)), `${name}: ${at} names no part`);
        if (file.has(5)) assert.ok(attachments.has(pathKey(file.get(5))), `${name}: ${at} names no attachment`);
      }
    }
  });

  it("repeats a restriction in every bundle held, no earlier", () => {
    for (const [name, fixture] of Object.entries(valid)) {
      const walk = (b, above) => {
        const own = b.value[ARCHIVE]?.get(8)?.get(3)?.value;
        if (above !== undefined) {
          assert.ok(own !== undefined && own >= above, `${name}: a bundle inside one restricted until ${above} is not`);
        }
        for (const p of b.value[1]) if (p.get(KIND) === "bundle") walk(decode(p.get(PAYLOAD)), own ?? above);
      };
      walk(fixture, undefined);
    }
  });

  // Text dates only: a day the calendar has, and an interval running forward
  // between two different dates. Where an `X` hides a digit, the order is left
  // alone, since either way could be true.
  it("dates a day the calendar has, and runs an interval forward", () => {
    const realDay = (date) => {
      const m = date.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (!m) return true;
      const [y, mo, d] = m.slice(1).map(Number);
      return new Date(Date.UTC(y, mo - 1, d)).getUTCDate() === d;
    };
    for (const { name, archive } of archives()) {
      for (const key of [1, 2]) {
        const date = archive.get(key);
        if (typeof date !== "string") continue;
        const [start, end] = date.split("/").map((side) => side?.replace(/[?~%]$/, ""));
        for (const side of [start, end]) if (side) assert.ok(realDay(side), `${name}: ${date} names no real day`);
        if (start && end && end !== ".." && !/X/.test(start + end)) {
          assert.ok(start < end, `${name}: ${date} does not run forward`);
        }
      }
    }
  });
});

describe("fixtures", () => {
  it("hashes every part payload with its own sha256", () => {
    for (const [name, fixture] of Object.entries(valid)) {
      for (const { part: p } of everyPart(fixture)) {
        assert.ok(sha256(p.get(PAYLOAD)).equals(p.get(SHA256).value), `${name}: part ${p.get(0)} sha256 matches`);
      }
    }
  });
});
