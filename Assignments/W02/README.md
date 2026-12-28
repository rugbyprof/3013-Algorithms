<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: true
id: W02
name: W02
title: Array-Based Lists & Big-O
description: ArrayStack, ArrayDeque, Big-O/Omega/Theta, counting loops, brute force
category: Assignments
date_due:
  month: 2
  day: 1
  year: 2027
  hour: 2359
```

</details>

## Worksheet 02 — Array-Based Lists & Big-O

Covers week 2 (Mon Jan 25 and Wed Jan 27). Due **Monday, February 1, by 11:59 p.m.** in your course repo.

Review worksheet covering:

- ArrayStack as a list: a trace of `add(i, x)` and `remove(i)` that counts shifts and resize copies separately, and the cost of 9 pushes into a doubling array
- ArrayDeque: the circular index `(j + i) % a.length`, a trace that wraps around, and shifting the smaller side for `add(i, x)`
- Big-O, Ω, and Θ: the definitions, a proof that 4n² + 10n + 3 is O(n²), eight true/false statements, and ranking eight growth rates
- Counting operations: five loop fragments, counted at n = 8 and given a Big-O
- Brute force as a baseline: counting two-sum's pairs at n = 1,000, a faster idea for sorted input, and what n² vs n log n means in seconds at a million items

Resizing *rules* (grow-by-one vs doubling, and when to shrink) are left out on purpose. P01, due Mon Feb 8, measures them.

Every trace and count was produced by running code (Apple clang 21, `-std=c++17`): textbook-style `ArrayStack` and `ArrayDeque` classes, the loop fragments at n = 8, and the proof's inequality checked up to n = 10⁶.

| File | What it is |
| :-- | :-- |
| [W02.pdf](./W02.pdf) | Blank worksheet (5 pages), built from [W02.html](./W02.html) |
| [W02-Answers.md](./W02-Answers.md) | Markdown answer template. Copy it into your course repo as `Worksheets/W02/W02-Answers.md` and fill it in there |
