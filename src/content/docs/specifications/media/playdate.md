---
title: playdate
description: A Playdate game's pdxinfo, whose bundle ID names the folder its save is kept in.
slug: specifications/media/playdate
---

**Systems:** `playdate` · **Read from:** the `pdxinfo` file · **Status:** normative schema, optional to carry

A Playdate game is a `.pdx` bundle with a `pdxinfo` file at its root, which holds one `key=value` pair per line.
[Inside Playdate](https://sdk.play.date/inside-playdate/) defines the keys.

## Schema

```cddl file=./playdate.cddl

```

## Keys

| Key | Name          | Type | Notes                                                      |
| --- | ------------- | ---- | ---------------------------------------------------------- |
| 8   | `name`        | text | `name`.                                                    |
| 9   | `author`      | text | `author`.                                                  |
| 10  | `description` | text | `description`.                                             |
| 11  | `bundle_id`   | text | `bundleID`: the game's unique id, in reverse-DNS form.     |
| 12  | `version`     | text | `version`, which a person reads and which follows no form. |
| 13  | `build`       | uint | `buildNumber`, which only ever increases.                  |

`bundle_id` keeps the case the game gives it. A Playdate decides whether a sideloaded copy is an update by `build`, not
by `version`.

## The save

A Playdate keeps each game's data under `Data/<bundleID>/`, on the device and in the Simulator alike. The folder is the
console's, not the game's, so `save` and `clock` are always absent, and `bundle_id` is how a consumer finds the save.

## Not carried

- **The image and sound paths**, `imagePath` and `launchSoundPath`.
- **The content warnings**, `contentWarning` and `contentWarning2`.
- **The SDK version and build time** that the compiler adds, which the SDK does not document.

## Example

An illustrative game, build 12 of version 1.2.

```text
{
  0: "playdate",
  8: "Example Game",
  9: "A. Developer",
  11: "com.example.game",
  12: "1.2",
  13: 12,
}
```
