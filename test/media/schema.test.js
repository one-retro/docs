// Each kind of medium against its own schema, and against the format's.
//
// The format's schema checks a medium's `kind`, `save` and `clock`, and leaves
// the keys from 8 up to the kind's own schema, so a kind is only checked at all
// if something runs it. This does, and checks that the two schemas, the kind's
// page and the Media overview all agree with each other.
//
// MEDIA_FAMILY=nintendo limits the run to one family of kinds, and skips the
// checks that need every kind at once.

import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";

import { skip, harness } from "../cddl.js";
import { map } from "../cbor.js";
import { bundle, part, valid as validBundles } from "../bundles.js";
import { DIR, load } from "./fixtures.js";

const BUNDLE_SCHEMA = "src/content/docs/specifications/universal-saves-format.cddl";
const SYSTEMS = "src/content/docs/registries/systems.md";
const family = process.env.MEDIA_FAMILY;
const kinds = await load(family);

const compareBytes = (a, b) => Buffer.compare(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));

// The rules a CDDL file defines, by name, each with its definition run onto one
// line. A rule runs from its name to the next blank line or the next rule, and
// comments are dropped.
function rules(cddl) {
  const out = new Map();
  let name = null;
  for (const raw of cddl.split("\n")) {
    const line = raw.replace(/;.*$/, "").trimEnd();
    const start = /^([a-z][a-z0-9-]*)\s*=\s*(.*)$/.exec(line);
    if (start) {
      name = start[1];
      out.set(name, start[2]);
    } else if (!line.trim()) {
      name = null;
    } else if (name) {
      out.set(name, `${out.get(name)} ${line.trim()}`);
    }
  }
  for (const [k, v] of out) out.set(k, v.replace(/\s+/g, " ").trim());
  return out;
}

const formatRules = rules(readFileSync(BUNDLE_SCHEMA, "utf8"));

// The format's rules a kind may copy rather than define for itself.
const SHARED = ["filled-text", "filled-bytes", "reverse-dns", "slug", "language-tag", "hash"];

describe("medium kinds", { skip }, () => {
  for (const [kind, { valid, invalid, sets }] of Object.entries(kinds)) {
    describe(kind, () => {
      const schema = `${DIR}/${kind}.cddl`;
      let h;
      before(() => (h = harness(schema)));
      after(() => h.cleanup());

      it("parses, and generates an instance from itself", () => {
        const run = h.generate();
        assert.equal(run.status, 0, run.stderr);
      });

      it("is the schema its page renders", () => {
        const page = readFileSync(`${DIR}/${kind}.md`, "utf8");
        assert.match(page, new RegExp(`\`\`\`cddl file=\\./${kind}\\.cddl`));
        assert.match(page, new RegExp(`^slug: specifications/media/${kind}$`, "m"));
      });

      // The root rule is the first in the file, named `medium` in every kind,
      // and fixes key 0 to the kind. Keys 1 and 2 are the format's to check.
      it("roots at a map whose key 0 is the kind", () => {
        const [name, definition] = rules(readFileSync(schema, "utf8")).entries().next().value;
        assert.equal(name, "medium", "the first rule is the root");
        assert.match(definition, new RegExp(`^\\{ 0 => "${kind}", \\? 1 => any, \\? 2 => any,`));
      });

      // A kind that copies one of the format's general rules copies it exactly,
      // so a value the format accepts is not one the kind rejects.
      it("defines the format's general rules as the format does", () => {
        for (const [name, definition] of rules(readFileSync(schema, "utf8"))) {
          if (SHARED.includes(name)) assert.equal(definition, formatRules.get(name), `rule ${name}`);
        }
      });

      describe("accepts", () => {
        for (const [name, value] of Object.entries(valid)) {
          it(name, () => {
            assert.equal(value.get(0), kind, "a fixture of this kind names it");
            const run = h.validate(h.writeItem(`${kind}-${name}`, value));
            assert.equal(run.status, 0, `expected valid, got: ${run.stdout}${run.stderr}`);
          });
        }
      });

      describe("rejects", () => {
        for (const [name, value] of Object.entries(invalid)) {
          it(name, () => {
            const run = h.validate(h.writeItem(`${kind}-${name}`, value));
            assert.equal(run.status, 1, "expected the schema to reject this value");
          });
        }
      });

      // The schema cannot say a set is sorted, so this does.
      if (sets.length) {
        it("writes each set of slugs once, in ascending byte order", () => {
          for (const [name, value] of Object.entries(valid)) {
            for (const key of sets) {
              if (!value.has(key)) continue;
              const set = value.get(key);
              const sorted = [...new Set(set)].sort(compareBytes);
              assert.deepEqual(set, sorted, `${name}, key ${key}`);
            }
          }
        });
      }
    });
  }

  // What the format's own schema makes of each kind's values: it checks keys 0
  // to 2, so every valid value of a kind has to pass it too, inside a game map.
  describe("inside a bundle", () => {
    let h;
    before(() => (h = harness(BUNDLE_SCHEMA)));
    after(() => h.cleanup());

    for (const [kind, { valid }] of Object.entries(kinds)) {
      it(`accepts every valid ${kind}`, () => {
        const parts = Object.values(valid).map((m, id) => part({ id, game: map({ 6: m }) }));
        const run = h.validate(h.writeItem(`bundle-${kind}`, bundle(map({ 0: "save" }), parts)));
        assert.equal(run.status, 0, `expected valid, got: ${run.stdout}${run.stderr}`);
      });
    }
  });

  // A medium in a bundle fixture is `any` past key 2 to the bundle schema, so
  // nothing else checks it against its kind.
  describe("as used by the bundle fixtures", () => {
    const games = function* (b) {
      if (b.value[0].has(2)) yield b.value[0].get(2);
      for (const p of b.value[1]) if (p.has(11)) yield p.get(11);
    };
    const used = [];
    for (const [name, fixture] of Object.entries(validBundles)) {
      for (const g of games(fixture)) {
        const m = g.get(6);
        if (m && kinds[m.get(0)]) used.push({ name, kind: m.get(0), value: m });
      }
    }

    for (const [i, { name, kind, value }] of used.entries()) {
      it(`${name} carries a ${kind} its own schema accepts`, () => {
        const h = harness(`${DIR}/${kind}.cddl`);
        try {
          const run = h.validate(h.writeItem(`used-${i}`, value));
          assert.equal(run.status, 0, `${name}'s ${kind}: ${run.stdout}${run.stderr}`);
        } finally {
          h.cleanup();
        }
      });
    }
  });
});

// The overview lists every kind once, and each row agrees with its page.
describe("the Media overview", { skip: family ? "MEDIA_FAMILY limits the run to one family" : false }, () => {
  const overview = readFileSync(`${DIR}/index.md`, "utf8");
  const table = overview.slice(overview.indexOf("## Kinds"));
  const rows = [
    ...table.matchAll(/^\| \[`([a-z0-9-]+)`\]\(\/specifications\/media\/([a-z0-9-]+)\/\)\s*\| ([^|]*?)\s*\|/gm),
  ];
  const listed = rows.map((r) => r[1]);
  const pages = readdirSync(DIR)
    .filter((f) => f.endsWith(".md") && f !== "index.md")
    .map((f) => f.slice(0, -3));
  const systems = new Set([...readFileSync(SYSTEMS, "utf8").matchAll(/^\| `([a-z0-9-]+)` /gm)].map((m) => m[1]));

  it("lists each kind once, in order", () => {
    assert.equal(new Set(listed).size, listed.length, "a kind is listed twice");
    assert.deepEqual(listed, [...listed].sort(compareBytes));
  });

  it("lists exactly the kinds that have a page, a schema and fixtures", () => {
    assert.deepEqual([...listed].sort(), [...pages].sort());
    for (const kind of pages) {
      assert.ok(existsSync(`${DIR}/${kind}.cddl`), `${kind} has no schema`);
      assert.ok(kinds[kind], `${kind} has no fixtures`);
    }
    for (const kind of Object.keys(kinds)) assert.ok(pages.includes(kind), `${kind} has fixtures and no page`);
  });

  for (const [, kind, link, cell] of rows) {
    it(`${kind}: links its own page, and names systems its page names`, () => {
      assert.equal(link, kind);
      const named = [...cell.matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1]);
      assert.ok(named.length > 0, "names no system");
      for (const s of named) assert.ok(systems.has(s), `${s} is not a system slug`);
      const page = readFileSync(`${DIR}/${kind}.md`, "utf8");
      const line = /^\*\*Systems:\*\* (.*?) ·/m.exec(page);
      assert.ok(line, "the page has no Systems line");
      assert.deepEqual(
        [...line[1].matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1]),
        named,
      );
    });
  }

  // A system added to the registry has to be placed: under a kind, or among
  // those with none.
  it("places every system in the registry once, under a kind or among those with none", () => {
    const without = overview.slice(overview.indexOf("## Systems with no kind"));
    const placed = [
      ...rows.flatMap(([, , , cell]) => [...cell.matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1])),
      ...[...without.matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1]).filter((s) => systems.has(s)),
    ];
    assert.deepEqual([...placed].sort(), [...systems].sort());
  });

  it("names no system under two kinds", () => {
    const seen = new Map();
    for (const [, kind, , cell] of rows) {
      for (const [, s] of cell.matchAll(/`([a-z0-9-]+)`/g)) {
        assert.ok(!seen.has(s), `${s} is under both ${seen.get(s)} and ${kind}`);
        seen.set(s, kind);
      }
    }
  });
});
