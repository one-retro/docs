// Builders every family of medium fixtures shares.

import { map } from "../../cbor.js";

// A medium of one kind: key 0 is the kind, and `fields` holds the rest, keyed
// by number, plus any extension keys.
export const medium = (kind, fields = {}) => map({ 0: kind, ...fields });

// One entry of `save`. Only the keys given are written.
export const memory = (type, size, part, width, name) => {
  const m = new Map([
    [0, type],
    [1, size],
  ]);
  if (part !== undefined) m.set(2, part);
  if (width !== undefined) m.set(3, width);
  if (name !== undefined) m.set(4, name);
  return m;
};
