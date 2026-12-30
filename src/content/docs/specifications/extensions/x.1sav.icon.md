---
title: x.1sav.icon
description: The image a console shows for a save, decoded so any consumer can display it.
slug: specifications/extensions/x.1sav.icon
---

**Owner:** these specifications, under a [reserved name](/registries/vendors/) · **Applies to:** a save's header ·
**Status:** normative schema, optional to carry

The picture a console puts beside a save, decoded so a consumer can display it without knowing which card the save came
off. [`x.1sav.label`](/specifications/extensions/x.1sav.label/) answers what the save is called; this answers what it
looks like. The name sits in the [`x` tree](/specifications/common-types/reverse-dns-name/#the-x-tree) because the value
belongs to no single producer.

## Schema

```cddl file=./x.1sav.icon.cddl

```

`frames` is the icon in display order. A still icon is one frame, and that frame carries no hold. An animated icon is
two frames or more, and every frame carries `hold_ms`: how long it shows before the next. A GameCube save varies the
hold per frame. A format whose frames all run at one rate gives each frame that same hold.

`banner` is the wider still image a format keeps beside the icon rather than instead of it: a GameCube save's 96x32
banner, a Wii save's 192x64 one, a VMU's 72x56 eyecatch.

## How it shows

`aspect` is the ratio each frame shows at, as `[width, height]`, and `banner_aspect` is the banner's. They follow the
same rules as a [screenshot's `aspect`](/specifications/screenshots/#how-it-shows), and are absent for the same reason:
the producer does not know.

- Each **MUST** be in lowest terms.
- `banner_aspect` **MUST NOT** appear without `banner`.
- A producer **SHOULD** set each when it knows the ratio the system showed that picture at.
- A consumer **SHOULD** show a picture stretched to its ratio.
- Where a ratio is absent, a consumer with no better guess **SHOULD** show each pixel square.

## Decoded to PNG

A producer decodes to PNG. A PS1 icon is 4bpp against a 16-colour CLUT. A GameCube icon is RGB5A3 or CI8, depending on
two bits in the directory entry. A VMU icon is 4bpp against a palette in the VMS header. A Wii save's banner and its
48x48 icon are RGB5A3, in `banner.bin`. A consumer needs none of those decoders to show it.

A producer **MUST NOT** improve the picture. Scaling it up, correcting its palette, compositing a background behind
transparency and reordering frames all produce something the card does not hold. The native bytes stay in the payload,
where a writer reads them through the format's own key.

## Where it goes

The [header](/specifications/bundle/#0-header-map) of the bundle that is the save, because the image bytes are in the
save's payload and travel with it. PS1 keeps them in the first block, VMU in the VMS header, and GameCube at the image
address the directory entry points to.

## What does not go here

- **Native pixel data.** Decode it, or omit the key.
- **A PS2 save's icon.** `icon.sys` and the `.ico` files it names are already parts inside the save's bundle, each with
  its own `path`, `slot` and `dirent`, and a `.ico` is a 3D model rather than a picture.
- **Screenshots.** A [screenshot](/specifications/screenshots/) bundle of their own.
- **Box art.** An [attachment](/specifications/bundle/#attachments) in the archive map.
- **The icon's native format, palette or animation flags.** The format's own key, such as
  [`x.1sav.dirent.gc-mc`](/specifications/extensions/x.1sav.dirent.gc-mc/).

## When to set it

Only when the producer decoded the picture. A producer that cannot decode a format's icon omits the key. N64 controller
pak notes, Neo Geo saves and Saturn backups have no picture at all.
