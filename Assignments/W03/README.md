<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: true
id: W03
name: W03
title: Linked Lists, Stacks & Queues
description: SLList, DLList with a dummy node, circular lists, stack/queue/deque/priority
  queue costs
category: Assignments
date_due:
  month: 2
  day: 8
  year: 2027
  hour: 1530
```

</details>

## Worksheet 03 — Linked Lists, Stacks & Queues

Covers week 3 (Mon Feb 1 and Wed Feb 3). Due **Monday, February 8, by 3:30 p.m.** in your course repo.

Review worksheet covering:

- The textbook's `SLList`: a `push`/`pop`/`add`/`remove` trace that empties the list and fills it again, the three empty-list special cases, and an `add(x)` that crashes on an empty list
- The `DLList` and its dummy node: how many steps `getNode(i)` takes from each end, an `addBefore` with its pointer assignments in the wrong order (the new node ends up pointing at itself), and the special cases the dummy gets rid of
- Circular lists: what a circular list with only a `tail` pointer costs, and a seven-player elimination circle
- Stack, queue, deque, priority queue: a Big-O table for eight interface and implementation pairs, evaluating a postfix expression with a stack, tracing a sorted-list priority queue, and picking the interface for six situations

Basic linked list traces and writing a list-based queue were in W01, so this worksheet works with the textbook's versions.

Every trace and count was produced by running code (Apple clang 21, `-std=c++17`): textbook-style `SLList` and `DLList` classes, the elimination circle, the postfix evaluator, and the sorted-list priority queue. The `add(x)` crash was confirmed with AddressSanitizer (a null pointer dereference), and the broken `addBefore` was run to show what the forward and backward walks print.

| File | What it is |
| :-- | :-- |
| [W03.pdf](./W03.pdf) | Blank worksheet (6 pages), built from [W03.html](./W03.html) |
| [W03-Answers.md](./W03-Answers.md) | Markdown answer template. Students copy it into their repo as `Worksheets/W03/W03-Answers.md` |
| [W03-Key.pdf](./W03-Key.pdf) | Answer key (3 pages), built from [W03-Key.html](./W03-Key.html). Publish after the due date. |
