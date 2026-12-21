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
  hour: 1530
```

</details>

## Worksheet 01 — Arrays vs Linked Lists

Covers week 1 (Wed Jan 20). Due **Monday, January 25, by 3:30 p.m.** in your course repo.

Review worksheet covering:

- Memory layout: array address arithmetic, why indexes start at 0, why a list has no random access, and how much memory the pointers cost (4× to 6× an array of ints)
- What does it cost: a Big-O table for seven operations on an array and three kinds of linked list, plus the catch with a tail pointer (removing from the back of a singly linked list is still O(n))
- Count the work: shifting items in an array, and the first O(n²) of the course (499,500 shifts to insert 1,000 items at the front)
- Trace and debug: a linked list trace with one insert-after-head line, and a `popFront` that reads memory after deleting it
- Write it (prerequisite check): an array-based stack and a list-based queue from scratch, and which end of the queue to add and remove at
- Pick the structure: six real situations, each needing a justified choice
- Looking ahead: copies for grow-by-one vs doubling, a preview of P01
- About you: an ungraded self-rating on pointers, classes, recursion, binary search trees, Big-O, and Git

Every snippet and model answer was compiled and run (Apple clang 21, `-std=c++17`). The `popFront` bug was confirmed with AddressSanitizer (`heap-use-after-free`).

| File | What it is |
| :-- | :-- |
| [W01.pdf](./W01.pdf) | Blank worksheet (6 pages), built from [W01.html](./W01.html) |
| [W01-Answers.md](./W01-Answers.md) | Markdown answer template. Students copy it into their repo as `Worksheets/W01/W01-Answers.md` |
| [W01-Key.pdf](./W01-Key.pdf) | Answer key (3 pages), built from [W01-Key.html](./W01-Key.html). Publish after the due date. |
