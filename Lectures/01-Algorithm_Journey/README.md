<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L01-Algorithm_Journey
name: L01-Algorithm_Journey
title: Algorithm Journey
description: Compare algorithms and data structures by tracing the operations they
  support.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# Algorithm Journey

**CMPS 3013 · Advanced Structures and Algorithms**

[PDF slides](./decks/1-algorithm-journey.pdf) · [Offline HTML deck](./decks/1-algorithm-journey.html) · [Editable Marp source](./decks/1-algorithm-journey.md)

A printer has three jobs waiting. Should it run the oldest one or the shortest one? If you press undo, which submission should disappear? The lecture uses these choices to introduce stacks, queues and priority queues.

![Jobs of eight, three and five pages arrive in order](./images/arrival.svg)

| Slides | Topic |
|---|---|
| 1–6 | Choosing an operation and tracing three C++ containers |
| 7–13 | Array and linked storage, searches, shifts and circular queues |
| 14–16 | BST height and heap order |
| 17–20 | Adjacency matrices and lists, BFS and DFS |
| 21–23 | Campus map exercise, solution and discussion |

## Run the example

From this folder, compile [jobs.cpp](./examples/jobs.cpp) with a C++17 compiler.

```bash
c++ -std=c++17 -Wall -Wextra -pedantic examples/jobs.cpp -o jobs
./jobs
```

Predict each removal order before running the program. What changes if you replace the priority queue declaration with `std::priority_queue<int> shortest;`? The original example includes an assertion for the minimum. Update that check to match your new prediction.

## Present or edit

Open the downloaded HTML file in a browser and use the arrow keys. The HTML embeds all diagrams and includes presenter notes. The PDF omits the notes.

Open this directory in VS Code with Marp for VS Code installed. Edit [1-algorithm-journey.md](./decks/1-algorithm-journey.md) and keep the [theme](./themes/msu.css) and [images](./images/) together. Use the lecture tables for operation costs and their assumptions, especially for linked-list edits, tree height and graph edges.

To rebuild, install Node.js with npm and a compatible browser such as Chromium. Run these commands in the lecture directory.

```bash
npm ci
npm run build
```

Use `npm run html` to generate only the self-contained presentation. To regenerate the illustrations, edit [figures.mjs](./tools/figures.mjs) and run `npm run figures` before rebuilding. This replaces generated SVGs. The HTML build uses [embed.mjs](./tools/embed.mjs) to include local images.
