# W08 — AVL Trees & Tries: Answers

|                 |      |
| :-------------- | :--- |
| **Name**        |      |
| **GitHub user** |      |
| **Date**        |      |

**How to use this file**

1. Copy this file into your course repo as `Worksheets/W08/W08-Answers.md`.
2. Replace every `...` with your answer. Leave the questions and headings alone so your answers are easy to find.
3. Put code answers inside the ` ```cpp ` blocks.
4. For a drawing, use a ` ```text ` block, or put a photo in the same folder and link it here.
5. Run `git add`, `git commit`, and `git push` by **11:59 p.m. Monday, March 29**. Work that isn't pushed isn't turned in.

---

## Part 1 — AVL Insert and Delete

### Question 1 — Eight inserts

Insert `30 40 50 10 20 60 55 45`. One row for each insert that needs a repair.

| Insert | z | BF(z) | y | BF(y) | Case | Rotations, in order | Root now |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| ... | ... | ... | ... | ... | ... | ... | ... |
| ... | ... | ... | ... | ... | ... | ... | ... |
| ... | ... | ... | ... | ... | ... | ... | ... |

The tree after all eight inserts:

```text

```

1. Height as a plain search tree: ... · As an AVL tree: ...
2. The same AVL tree in the opposite order? ...

### Question 2 — Delete, then repair

Start from the original tree each time.

| Delete | z | BF(z) | y | BF(y) | Rotations, in order | Root now | Height now |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| 35 | ... | ... | ... | ... | ... | ... | ... |
| 10 | ... | ... | ... | ... | ... | ... | ... |
| 70 | ... | ... | ... | ... | ... | ... | ... |
| 40 | ... | ... | ... | ... | ... | ... | ... |

After deleting 10:

```text

```

After deleting 70:

```text

```

1. BF(20) = ... · BF(30) = ... · How that's different from an insert: ...
2. Why you can't pick the case by which way the value went, and what to look at instead: ...

### Question 3 — Is it worth it?

1. AVL tree: ... · Worst plain search tree: ...
2. The cost of one insert without stored heights, and why: ...

---

## Part 2 — Tries

### Question 4 — Build one

| Word | BE | BEE | BET | SON | SO | BEEP | SOB | BAT |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| New nodes | ... | ... | ... | ... | ... | ... | ... | ... |

The finished trie. Show which nodes are marked, for example with a `*`.

```text

```

1. Nodes, counting the root: ... · Word that made no new nodes: ... · What it changed: ...
2. The same trie in a different order? ... · How that's different from Question 1: ...

### Question 5 — Search

| Search for | Links followed | Found? (y / n) | If not, why not? (no link / no mark) |
| :-- | :-: | :-: | :-: |
| BEEP | ... | ... | ... |
| BA | ... | ... | ... |
| BEET | ... | ... | ... |
| SONG | ... | ... | ... |

1. Steps to find BEEP with a million more words, and why: ...

### Question 6 — Find the bugs

- A word that gets the wrong answer, and the fix: ...
- A word that crashes, and the fix: ...

1. What `contains("be")` does, and why: ...

### Question 7 — Write It: the longest match

```cpp
string longestWord(Node *root, const string &s) {

}
```

1. SONG: ... · BATH: ... · BOOK: ...

### Question 8 — Autocomplete

1. Words that start with BE, in order: ...
2. Nodes visited: ... · Why they come out in alphabetical order: ...

### Question 9 — Remove

Start from the whole trie each time.

| Remove | BE | BET | BEEP | BAT | SO |
| :-- | :-: | :-: | :-: | :-: | :-: |
| Nodes deleted | ... | ... | ... | ... | ... |

1. SON, then SOB, then SO: ... , ... , ... · Nodes left, counting the root: ...
2. What goes wrong when `remove("BEE")` deletes the second E: ...

### Question 10 — What does it cost?

1. Bytes in a node for the digits 0 to 9: ...
2. At most ... nodes · Why a real trie has fewer: ...
3. Where all that space goes: ...

### Question 11 — Side by side

| Stored as | Find a word | Add a word |
| :-- | :-: | :-: |
| Sorted array | ... | ... |
| AVL tree of words | ... | ... |
| Trie | ... | ... |

1. Phone contacts, and your reason: ...
2. Small device, and your reason: ...

---

## Part 3 — A Short Look at Red-Black Trees

Skip this part if we didn't cover red-black trees in class.

### Question 12 — Which rule is broken?

1. The tree that follows all of the rules: ... · For the others, the rule that's broken, and where: ...

### Question 13 — Two inserts

After inserting 5 (write R or B next to each value):

```text

```

After inserting 7:

```text

```

1. Why a new node starts out red, and the rule that a black one would break: ...

### Question 14 — Red-black or AVL?

1. Why choose the taller one: ...
