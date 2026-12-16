---
title: zx-spectrum-next
description: A ZX Spectrum Next program's RAM and core requirements, from its NEX header.
slug: specifications/media/zx-spectrum-next
---

**Systems:** `zx-spectrum-next` · **Read from:** the `.nex` header · **Status:** normative schema, optional to carry

A ZX Spectrum Next program ships as a `.nex` file, which begins with a 512-byte header. The
[NEX file format](https://wiki.specnext.dev/NEX_file_format) page defines it. The header names nothing, but it says what
the program needs to run.

## Schema

```cddl file=./zx-spectrum-next.cddl

```

## Keys

| Key | Name   | Type | Notes                                                                             |
| --- | ------ | ---- | --------------------------------------------------------------------------------- |
| 8   | `ram`  | uint | The RAM the program needs, in bytes: 786432 for byte 8's 0, 1835008 for its 1.    |
| 9   | `core` | text | The oldest core the program runs on, from bytes 135 to 137, as `major.minor.sub`. |

`ram` is 768 KiB or 1792 KiB, the two amounts byte 8 can ask for. `core` is three decimal numbers, one per byte. Bytes
135 to 137 hold 0.0.0 where the program asks for no core, and a producer leaves `core` out for them.

## The save

A `.nex` file holds no memory a save is kept in, so `save` and `clock` are always absent.

## Not carried

- **The banks to load, the loading screen and the loading bar**, which say how the file loads.
- **The stack pointer, program counter and entry bank.**
- **The header's version**, `V1.0` to `V1.2`, which describes the file.

## Example

An illustrative program that needs 1792 KiB and core 3.1.10.

```text
{
  0: "zx-spectrum-next",
  8: 1835008,
  9: "3.1.10",
}
```
