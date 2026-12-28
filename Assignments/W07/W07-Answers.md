# W07 — Search Trees: Answers

|                 |      |
| :-------------- | :--- |
| **Name**        |      |
| **GitHub user** |      |
| **Date**        |      |

**How to use this file**

1. Copy this file into your course repo as `Worksheets/W07/W07-Answers.md`.
2. Replace every `...` with your answer. Leave the questions and headings alone so your answers are easy to find.
3. Put code answers inside the ` ```cpp ` blocks.
4. For a drawing, use a ` ```text ` block, or put a photo in the same folder and link it here.
5. Run `git add`, `git commit`, and `git push` by **11:59 p.m. Monday, March 22**. Work that isn't pushed isn't turned in.

---

## Part 1 — Find and Insert

### Question 1 — Is it a search tree?

1. A: ... · B: ... · C: ... · For each "no", the value in the wrong place and the node whose rule it breaks: ...
2. The trees the test gets wrong: ... · What it misses: ...

### Question 2 — Find

| Search for | Nodes visited | Found? (y / n) |
| :-- | :-: | :-: |
| 40 | ... | ... |
| 55 | ... | ... |
| 28 | ... | ... |

### Question 3 — Insert

1. 33: parent ... · which child: ... · 62: parent ... · which child: ...
2. Which inserts make the tree taller: ... · Height then: ...
3. Why nothing else has to move: ...

### Question 4 — One missing character

**What's missing, what `node` is with it, and what it is without it:** ...

1. Why the second insert of 5 returned `true`: ...

---

## Part 2 — Delete

### Question 5 — Three cases

Start from the original big tree each time.

| Delete | Children | Successor (or –) | Which link changes? |
| :-- | :-: | :-: | :-: |
| 10 | ... | ... | ... |
| 60 | ... | ... | ... |
| 25 | ... | ... | ... |
| 75 | ... | ... | ... |

### Question 6 — Three in a row

| After deleting | Root |
| :-- | :-: |
| 50 | ... |
| 60 | ... |
| 35 | ... |

Final tree:

```text

```

Preorder of the final tree: ...

1. Its inorder, and how you know: ...
2. Why the successor never has two children: ...

### Question 7 — Find the bug

**What the last line finds first, why it never ends, and the fix:** ...

### Question 8 — Write It: using the rule

```cpp
int countBetween(Node<int> *node, int lo, int hi) {

}
```

1. 30 to 60: ... · 70 to 95: ... · A subtree it never looks inside for 70 to 95: ...

---

## Part 3 — Shape and Speed

### Question 9 — Short and tall

| Values in the tree | Smallest possible height | Largest possible height |
| :-- | :-: | :-: |
| 15 | ... | ... |
| 500 | ... | ... |
| 1,000,000 | ... | ... |

1. Nodes visited in the best tree and in the worst, and the order that gives the worst: ...

### Question 10 — Same values, different orders

| Insertion order | Height | Root's left child | Root's right child |
| :-- | :-: | :-: | :-: |
| 4 6 2 7 5 3 1 | ... | ... | ... |
| 1 7 2 6 3 5 4 | ... | ... | ... |
| 2 1 4 3 6 5 7 | ... | ... | ... |

1. Same tree as the first row? ... · What has to be true about the order: ...
2. What's going on at each step in the second row: ...

### Question 11 — Sorted data

1. Visits for 1,000 values: ... · For 2,000, about how many times as many: ... · Building the tree is O(...)
2. Saved in inorder: ... · Saved in preorder: ...
3. What to insert first, and then what: ...

### Question 12 — Side by side

| Stored as | Find | Insert | Print in sorted order |
| :-- | :-: | :-: | :-: |
| Unsorted array | ... | ... | ... |
| Sorted array | ... | ... | ... |
| Search tree, balanced | ... | ... | ... |
| Search tree, one long chain | ... | ... | ... |

1. Why the insert into a sorted array is still slow: ...

---

## Part 4 — Balance

### Question 13 — Balance factors

Put a – where the tree doesn't have that node.

| Node | 5 | 10 | 20 | 30 | 40 | 50 | 60 | 70 |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Tree 1 | ... | ... | ... | ... | ... | ... | ... | ... |
| Tree 2 | ... | ... | ... | ... | ... | ... | ... | ... |

1. The AVL tree: ... · In the other one, the node that breaks the rule: ...
2. What checking only the root misses: ...
3. Value to add to Tree 1: ... · The lowest node that breaks the rule: ...

### Question 14 — One right rotation

The tree after `rotateRight` at 30:

```text

```

1. Before: BF(30) = ... · BF(20) = ...
2. `Temp`: ...
3. The other node with a new parent: ...
4. After: BF(20) = ... · BF(30) = ...
5. Inorder, before and after: ...
6. Why 25 is allowed to be in 30's left subtree: ...
7. Links changed: ... · So it's O(...)

### Question 15 — Which case?

| Insert in this order | z | BF(z) | y | BF(y) | Case | Rotations, in order | New root |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| 50 30 60 20 40 10 | ... | ... | ... | ... | ... | ... | ... |
| 20 10 40 30 50 60 | ... | ... | ... | ... | ... | ... | ... |
| 20 10 50 40 60 45 | ... | ... | ... | ... | ... | ... | ... |

1. The two cases where BF(z) is −2, and how to tell which one you have: ...

### Question 16 — Fix a bend

After rotating left at 20:

```text

```

After rotating right at 50:

```text

```

1. With only the right rotation at 50, the root: ... · Its BF: ... · Is the tree fixed? ...
2. Where 35 ended up, and why there: ...

### Question 17 — How tall can an AVL tree get?

| h | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| N(h) | 0 | 1 | ... | ... | ... | ... | ... | ... |

An AVL tree with height 4 and as few nodes as possible:

```text

```

1. Tallest AVL tree with 50 nodes: ...
2. Tallest plain search tree with 50 nodes: ...
3. Why AVL trees don't go for 20 levels: ...
