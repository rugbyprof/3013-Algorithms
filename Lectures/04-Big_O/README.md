<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L04-Big_O
name: L04-Big_O
title: Big O notation
description: Trace C++ examples and compare eight growth functions.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# CMPS 3013 · Big O notation

**What happens to the work when the input doubles?** Ask the class to predict the answer for a lookup, a scan and a nested loop. Test those predictions on slide 6.

## Present the lecture

Open [slides.html](slides.html) in a browser after downloading it. The deck embeds every image and the interactive graph, so you can present offline. Use the arrow keys to move between slides. Press Escape to leave the graph controls if they have keyboard focus.

- [slides.md](slides.md) contains the editable Marp slides and presenter notes in HTML comments.
- [slides.pdf](slides.pdf) gives students a printable copy with a static graph.
- [explorer.html](explorer.html) runs the same interactive graph on its own. Students can open it locally without installing software.

| Slides | Teaching focus |
| --- | --- |
| 1–5 | Count operations and distinguish an upper bound from a tight bound. |
| 6–7 | Compare eight functions as the input doubles. |
| 8–14 | Trace loops, count pairs and find where two cost curves cross. |
| 15–19 | Separate search cases and compare total Fibonacci calls with peak stack depth. |
| 20–21 | Optionally prove a linear bound and disprove one for a quadratic function. |
| 22–23 | Ask students to count visits, then reveal the answer. |

## Try the graph on slide 6

1. Click **Reset**, then **Up to n²** and **Linear**. Ask which values will double.
2. Click **Double**. As n goes from 8 to 16, log₂ n moves from 3 to 4, n doubles and n² jumps from 64 to 256.
3. Click **All curves**. Ask why the smaller functions look flat. At 16, even 2ⁿ is tiny compared with 16!.
4. Choose **Logarithmic** to make those curves visible together. Equal vertical distances now represent equal ratios. Select individual functions to isolate them.

The graph plots example work counts. An implementation can have different constants and lower-order terms. The controls round a halved input up to a whole number and limit n to the range 2–128.

## Run the C++ demonstration

From this directory, compile [examples/counts.cpp](examples/counts.cpp) and compare the results with [examples/output.txt](examples/output.txt).

```sh
c++ -std=c++17 -Wall -Wextra -pedantic examples/counts.cpp -o counts
./counts
```

Ask why a failed search uses eight comparisons and why computing F(5) requires 15 calls when only five calls are active at once.

## Edit and rebuild

Open the entire directory in VS Code so the Marp extension can load [the MSU theme](themes/msu.css). Edit the Markdown and keep [images](images/) beside it. Marp previews use the static graph. To rebuild the interactive HTML and PDF, install Node.js with npm and a Chrome or Chromium browser, then run these commands in this folder.

```sh
npm ci
npm run build
```

Use `npm run html` for just the interactive version. The [embedding script](tools/embed.mjs) inlines the images and adds the explorer to the slide marked `<!-- _class: explorer -->`. Edits to the standalone explorer appear in the deck after you rebuild it. The PDF uses [growth.svg](images/growth.svg). To regenerate the eight SVGs, edit [diagrams.mjs](tools/diagrams.mjs) and run `node tools/diagrams.mjs` before building. That command overwrites the matching SVG files.

## Source and teaching notes

The [original reading](original.md) credits Vineet Choudhary. Its external image link remains in the archived copy. The lecture uses locally drawn diagrams and an original interactive graph. It distinguishes the case being analyzed (best, average or worst) from the kind of bound being claimed (upper, lower or tight). The optional proof considers every possible constant and threshold when ruling out a linear upper bound for n².
