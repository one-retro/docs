---
title: j2me
description: A Java ME MIDlet suite's name, vendor and version, which name its record stores, and what it needs.
slug: specifications/media/j2me
---

**Systems:** `j2me` · **Read from:** the JAR's manifest, the JAD · **Status:** normative schema, optional to carry

A Java ME game is a MIDlet suite: a JAR whose manifest describes it. A JAD descriptor often sits beside it and repeats
the manifest's attributes. [JSR 118](https://jcp.org/en/jsr/detail?id=118) defines them. Where the JAD is lost, the
manifest alone has every attribute this kind needs.

## Schema

```cddl file=./j2me.cddl

```

## Keys

| Key | Name            | Type | Notes                                                                 |
| --- | --------------- | ---- | --------------------------------------------------------------------- |
| 8   | `name`          | text | `MIDlet-Name`.                                                        |
| 9   | `vendor`        | text | `MIDlet-Vendor`.                                                      |
| 10  | `version`       | text | `MIDlet-Version`: `major.minor`, or `major.minor.micro`.              |
| 11  | `description`   | text | `MIDlet-Description`.                                                 |
| 12  | `profile`       | text | `MicroEdition-Profile`: `MIDP-1.0`, `MIDP-2.0` or `MIDP-2.1`.         |
| 13  | `configuration` | text | `MicroEdition-Configuration`: `CLDC-1.0` or `CLDC-1.1`.               |
| 14  | `data_size`     | uint | `MIDlet-Data-Size`: the persistent storage the suite needs, in bytes. |

`profile` and `configuration` keep JSR 118's spelling, as a code does. They are the platform the suite needs.

## The save

A MIDlet suite saves to record stores the handset keeps, so `save` and `clock` are always absent. A handset keeps the
stores under the suite's `vendor` and `name` together, not its `version`, so a save survives an upgrade. Those two are
how a consumer finds it.

## Not carried

- **`MIDlet-Jar-URL` and `MIDlet-Jar-Size`**, which describe where the file was and how long it is.
- **`MIDlet-<n>`**, the class and icon of each MIDlet.
- **Permissions**, and **a vendor's own attributes**, such as Nokia's.

A suite built for one handset and a suite built for another often share every attribute here. The hashes in `game` tell
them apart.

## Example

An illustrative MIDP 2.0 suite.

```text
{
  0: "j2me",
  8: "Example Game",
  9: "Example Mobile",
  10: "1.0.2",
  12: "MIDP-2.0",
  13: "CLDC-1.1",
}
```
