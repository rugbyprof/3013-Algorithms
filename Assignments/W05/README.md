<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: true
id: W05
name: W05
title: Merge Sort, Quicksort & Linear Sorts
description: Merging, partitioning, counting sort, radix sort, and why comparison
  sorts can't beat n log n
category: Assignments
date_due:
  month: 2
  day: 22
  year: 2027
  hour: 2359
```

</details>

## Worksheet 05 — Merge Sort, Quicksort & Linear Sorts

Covers week 5 (Mon Feb 15 and Wed Feb 17). Due **Monday, February 22, by 11:59 p.m.** in your course repo. It's the last worksheet before Exam 1 (Wed Feb 24).

Review worksheet covering:

- Merge sort: one merge, a trace level by level with its comparisons, how the work compares with selection sort, what one extra `=` does to stability, and writing a merge for two sorted vectors
- Quicksort: tracing the class version of `partition` swap by swap, finishing the sort, even and lopsided splits and their recurrences, and a recursive call with a bug to find
- Counting sort and radix sort: counts and starting slots, three digit passes, and why the digit sort has to be stable
- The limit: why a comparison sort needs about n log n comparisons, and why counting sort gets around it
- Choosing: a side-by-side table of four sorts, and five situations to match with a sort

All of the code is the same as in the week 5 slides.

Every trace and count was produced by running that code (Apple clang 21, `-std=c++17`).

| File | What it is |
| :-- | :-- |
| [W05.pdf](./W05.pdf) | Blank worksheet (7 pages), built from [W05.html](./W05.html) |
| [W05-Answers.md](./W05-Answers.md) | Markdown answer template. Copy it into your course repo as `Worksheets/W05/W05-Answers.md` and fill it in there |
