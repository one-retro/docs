// Fixtures for each kind of medium, checked against that kind's own schema.
//
// A medium's keys from 8 up are `any` to the bundle schema, so as with an
// extension key, nothing else catches a kind's page and its example drifting
// apart. Each family of kinds keeps its fixtures in a file of its own under
// ./fixtures, and an entry there reads:
//
//   nes: {
//     valid:   { name: medium, ... },  // values the kind's schema accepts
//     invalid: { name: medium, ... },  // values it rejects
//     sets:    [18],                   // keys holding a set of slugs, if any
//   }
//
// The schema is the `.cddl` named for the kind beside its page.

export const DIR = "src/content/docs/specifications/media";

export const FAMILIES = ["nintendo", "nintendo-later", "sega", "sony", "atari", "computers", "arcade"];

// Every kind, or only one family's when `family` is given. A family loads on
// its own so that a half-written sibling cannot stop it being checked.
export async function load(family) {
  const kinds = {};
  for (const name of family ? [family] : FAMILIES) {
    const { kinds: entries } = await import(`./fixtures/${name}.js`);
    for (const [kind, entry] of Object.entries(entries)) {
      if (kinds[kind]) throw new Error(`kind ${kind} has fixtures in both ${kinds[kind].family} and ${name}`);
      kinds[kind] = { valid: {}, invalid: {}, sets: [], ...entry, family: name };
    }
  }
  return kinds;
}
