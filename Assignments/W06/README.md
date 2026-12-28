<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: true
id: W06
name: W06
title: Trees, Heaps & Heap Sort
description: Tree terms, traversals, trees stored in arrays, binary heaps, heap sort,
  and priority queues
category: Assignments
date_due:
  month: 3
  day: 8
  year: 2027
  hour: 2359
```

</details>

## Worksheet 06 — Trees, Heaps & Heap Sort

Covers week 7 (Mon Mar 1 and Wed Mar 3). Due **Monday, March 8, by 11:59 p.m.** in your course repo. Quiz 6 (Wed Mar 10) is drawn from it.

Review worksheet covering:

- Binary trees: naming the parts, height, counting null pointers, all four traversals, rebuilding a tree from two of them, and writing `height` and `countLeaves`
- Trees in an array: finding parents and children by index, and what gaps cost
- Binary heaps: spotting a broken one, tracing `push` and `extract_min`, and a `bubble_down` with a bug to find
- Building a heap with Floyd's algorithm, and why it's O(n)
- Heap sort: a full trace, and a comparison with merge sort and quicksort
- Priority queues: what three versions cost, writing `isMinHeap`, and finding the top k scores

The code is the same as in the week 7 slides. Height counts levels, and arrays start at index 1.

Every trace and count was produced by running that code (Apple clang 21, `-std=c++17`).

| File | What it is |
| :-- | :-- |
| [W06.pdf](./W06.pdf) | Blank worksheet (8 pages), built from [W06.html](./W06.html) |
| [W06-Answers.md](./W06-Answers.md) | Markdown answer template. Copy it into your course repo as `Worksheets/W06/W06-Answers.md` and fill it in there |
