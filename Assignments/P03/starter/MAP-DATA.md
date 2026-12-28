# Map Data

`nodes.csv`, `streets.csv`, and `places.csv` were made from [OpenStreetMap](https://www.openstreetmap.org/copyright) data, downloaded December 27, 2026.

© OpenStreetMap contributors. The data is available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). If you share these files or a map made from them, keep this credit.

| File          | Columns                                             |
| :------------ | :-------------------------------------------------- |
| `nodes.csv`   | `id`, `lat`, `lon`: one line for each intersection  |
| `streets.csv` | `from`, `to`, `meters`, `mph`, `one_way` (1 or 0), `name`, `bends` (`lon lat`, separated by a vertical bar) |
| `places.csv`  | `id`, `name`: the closest intersection to some places you know |

What was changed: only streets open to the public were kept, a street is one line between two intersections, and small wiggles were straightened. Most streets have no speed limit in the data, so those got a typical speed for their type (30 mph on a neighborhood street, 65 on a freeway). There are no traffic lights, turn restrictions, or traffic.
