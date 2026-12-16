---
title: solarus
description: A Solarus quest's properties, including the write_dir its saves are kept in and the engine format it uses.
slug: specifications/media/solarus
---

**Systems:** `solarus` · **Read from:** `quest.dat` · **Status:** normative schema, optional to carry

A Solarus quest keeps its properties in `quest.dat`, a UTF-8 file in Lua syntax at the root of `data/` or
`data.solarus`. The Solarus documentation's
[quest properties file](https://doxygen.solarus-games.org/latest/quest_properties_file.html) page defines them.

## Schema

```cddl file=./solarus.cddl

```

## Keys

| Key | Name           | Type | Notes                                                               |
| --- | -------------- | ---- | ------------------------------------------------------------------- |
| 8   | `title`        | text | `title`.                                                            |
| 9   | `author`       | text | `author`.                                                           |
| 10  | `version`      | text | `quest_version`.                                                    |
| 11  | `release_date` | text | `release_date`, as a [date](/specifications/media/#values).         |
| 12  | `description`  | text | `short_description`.                                                |
| 13  | `write_dir`    | text | `write_dir`: the folder the engine keeps the quest's saves in.      |
| 14  | `engine`       | text | `solarus_version`: the engine format the quest was made for, `1.6`. |
| 15  | `width`        | uint | The width of `normal_quest_size`, in pixels.                        |
| 16  | `height`       | uint | The height of `normal_quest_size`, in pixels.                       |

Each key is the property the table names. A producer leaves out a property the file leaves empty or out. It does not
write the engine's defaults in their place. A quest of Solarus 1.4 or earlier gives `title_bar` and no `title`, and gets
no `title`. A quest with no `normal_quest_size` gets no `width` or `height`, although the engine takes 320 by 240.

The documentation writes `release_date` as `YYYY-MM-DD`, and the quest editor writes `YYYYMMDD`. A producer writes
either as the date it names. It leaves out a `release_date` that is no date, and a `solarus_version` or a
`normal_quest_size` that it cannot read.

## The save

Solarus writes a quest's saves and settings to `$HOME/.solarus/<write_dir>/`, so `save` and `clock` are always absent.
The documentation asks for a `write_dir` that identifies the quest. `write_dir` is how a consumer finds the saves.
`engine` decides how Solarus reads them, and `width` and `height` the size of the screen a screenshot shows.

## Not carried

- **`long_description` and `website`.**
- **`min_quest_size` and `max_quest_size`**, the range of screens the quest allows.

## Example

An illustrative quest for Solarus 1.6.

```text
{
  0: "solarus",
  8: "Example Quest",
  9: "A. Developer",
  10: "1.0.0",
  11: "2020-04-01",
  13: "example_quest",
  14: "1.6",
  15: 320,
  16: 240,
}
```
