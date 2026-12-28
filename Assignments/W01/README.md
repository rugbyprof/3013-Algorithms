<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: true
id: W01
name: W01
title: Arrays vs Linked Lists
description: Memory layout, operation costs, and a prerequisite check
category: Assignments
date_due:
  month: 1
  day: 25
  year: 2027
  hour: 2359
```

</details>

## Worksheet 01 — Arrays vs Linked Lists

Covers week 1 (Wed Jan 20). Due **Monday, January 25, by 11:59 p.m.** in your course repo.

Review worksheet covering:

- Memory layout: array address arithmetic, why indexes start at 0, why a list has no random access, and how much memory the pointers cost
- What does it cost: a Big-O table for seven operations on an array and three kinds of linked list, plus the catch with a tail pointer
- Count the work: shifting items in an array, and what it costs to keep inserting at the front
- Trace and debug: a linked list trace with one insert-after-head line, and a `popFront` with a bug to find
- Write it (prerequisite check): an array-based stack and a list-based queue from scratch, and which end of the queue to add and remove at
- Pick the structure: six real situations, each needing a justified choice
- Looking ahead: copies for grow-by-one vs doubling, a preview of P01
- About you: an ungraded self-rating on pointers, classes, recursion, binary search trees, Big-O, and Git

Every snippet was compiled and run (Apple clang 21, `-std=c++17`).

| File | What it is |
| :-- | :-- |
| [W01.pdf](./W01.pdf) | Blank worksheet (6 pages), built from [W01.html](./W01.html) |
| [W01-Answers.md](./W01-Answers.md) | Markdown answer template. Copy it into your course repo as `Worksheets/W01/W01-Answers.md` and fill it in there |
