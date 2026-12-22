<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: true
id: W04
name: W04
title: Recursion, Binary Search & O(n²) Sorts
description: Recursion and call counts, binary search, simple recurrences, bubble/selection/insertion
  sort
category: Assignments
date_due:
  month: 2
  day: 15
  year: 2027
  hour: 1530
```

</details>

## Worksheet 04 — Recursion, Binary Search & O(n²) Sorts

Covers week 4 (Mon Feb 8 and Wed Feb 10). Due **Monday, February 15, by 3:30 p.m.** in your course repo.

Review worksheet covering:

- Recursion: tracing a function that counts 1 bits, counting the calls naive `fib` makes (25 for `fib(6)`), a base case that gets skipped over (stack overflow), and writing a recursive `maxOf`
- Binary search: two traces on a 15-item array, worst-case probes (20 for a million items), a `hi = mid` bug that loops forever, why `mid = lo + (hi - lo) / 2`, and filling in the recursive version
- Simple recurrences: expanding five recurrences to T(8), giving each a Big-O, and matching each to an algorithm
- The O(n²) sorts: bubble, selection, and insertion sort traced on the same array, inversions, comparisons and swaps on sorted and reversed input, stability, and picking a sort

Merge sort and quick sort come next week; the recurrence for merge sort appears here only as a preview.

Every trace and count was produced by running code (Apple clang 21, `-std=c++17`): the three sorts with counters, binary search checked against every present and absent key, and the recursive version checked against the loop. The `sumTo` bug was confirmed with AddressSanitizer (`stack-overflow`).

| File | What it is |
| :-- | :-- |
| [W04.pdf](./W04.pdf) | Blank worksheet (7 pages), built from [W04.html](./W04.html) |
| [W04-Answers.md](./W04-Answers.md) | Markdown answer template. Students copy it into their repo as `Worksheets/W04/W04-Answers.md` |
| [W04-Key.pdf](./W04-Key.pdf) | Answer key (3 pages), built from [W04-Key.html](./W04-Key.html). Publish after the due date. |
