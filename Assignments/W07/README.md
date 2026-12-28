<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: true
id: W07
name: W07
title: Search Trees & Balance
description: Search tree find, insert, and delete, how insertion order decides the
  height, balance factors, and rotations
category: Assignments
date_due:
  month: 3
  day: 22
  year: 2027
  hour: 2359
```

</details>

## Worksheet 07 — Search Trees & Balance

Covers week 8 (Mon Mar 8 and Wed Mar 10). Due **Monday, March 22, by 11:59 p.m.** in your course repo. Quiz 7 (Wed Mar 24) is drawn from it.

Review worksheet covering:

- The search tree rule: spotting a tree that breaks it, tracing find and insert, and what one missing `&` does
- Delete: all three cases, three deletes in a row, a version with a bug to find, and writing `countBetween`
- Shape and speed: the shortest and tallest trees, what insertion order does, and a comparison with arrays
- Balance: balance factors, what a rotation moves, the four cases (LL, RR, LR, RL), and how tall an AVL tree can get

The code is the same as in the week 8 slides. Height counts levels, and BF = height(right) − height(left). The rotation questions are good practice for [P02](../P02/), due Monday, March 29.

Every tree, trace, and count was checked by running code (Apple clang 21, `-std=c++17`).

| File | What it is |
| :-- | :-- |
| [W07.pdf](./W07.pdf) | Blank worksheet (7 pages), built from [W07.html](./W07.html) |
| [W07-Answers.md](./W07-Answers.md) | Markdown answer template. Copy it into your course repo as `Worksheets/W07/W07-Answers.md` and fill it in there |
