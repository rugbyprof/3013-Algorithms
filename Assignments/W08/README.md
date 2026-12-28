<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: true
id: W08
name: W08
title: AVL Trees & Tries
description: AVL insert and delete, building, searching, and pruning a trie, what
  a trie costs, and a short look at red-black trees
category: Assignments
date_due:
  month: 3
  day: 29
  year: 2027
  hour: 2359
```

</details>

## Worksheet 08 — AVL Trees & Tries

Covers week 9 (Mon Mar 22 and Wed Mar 24). Due **Monday, March 29, by 11:59 p.m.** in your course repo. It's the last worksheet before Exam 2 (Wed Mar 31). Quiz 8 (Wed Apr 7) is drawn from it.

[P02](../P02/) is due the same day, so start this one early.

Review worksheet covering:

- AVL trees: eight inserts with three different repairs, four deletes, and why the tree stores its heights
- Tries: building one, counting its nodes, searching, a `contains` with two bugs to find, and autocomplete
- Writing `longestWord`, which finds the longest match in one pass
- Removing words, and deciding which nodes can go
- What a trie costs in memory, compared with a sorted array and an AVL tree
- Red-black trees: checking the rules, and two inserts. Skip this part if we didn't get to it in class

The trie code is the same as in the week 9 slides. Height counts levels, and BF = height(right) − height(left).

Every tree, trie, and count was checked by running code.

| File | What it is |
| :-- | :-- |
| [W08.pdf](./W08.pdf) | Blank worksheet (6 pages), built from [W08.html](./W08.html) |
| [W08-Answers.md](./W08-Answers.md) | Markdown answer template. Copy it into your course repo as `Worksheets/W08/W08-Answers.md` and fill it in there |
