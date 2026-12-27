<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L19-Trees
name: L19-Trees
title: B-trees and R-trees
description: Search trees with big nodes, for data on a disk and for things on a map.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# B-trees and R-trees

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

Both of these trees put many entries in each node, so the tree stays very short. That matters when each step means reading from a disk. A **B-tree** stores keys in order, and most databases use some form of it. An **R-tree** does the same job for things on a map, where there's no single order to sort by.

## The slides

| Part | Topic | Slides | What moves |
| :---: | --- | --- | --- |
| 1 | [B-trees](#1-b-trees) | [HTML](./decks/1-b-trees.html) · [PDF](./decks/1-b-trees.pdf) · [source](./decks/1-b-trees.md) | A search, one node at a time |
| 2 | [Growing and shrinking](#2-growing-and-shrinking) | [HTML](./decks/2-growing-and-shrinking.html) · [PDF](./decks/2-growing-and-shrinking.pdf) · [source](./decks/2-growing-and-shrinking.md) | Inserting 10 to 100, then removing four keys |
| 3 | [R-trees](#3-r-trees) | [HTML](./decks/3-r-trees.html) · [PDF](./decks/3-r-trees.pdf) · [source](./decks/3-r-trees.md) | A search, and four inserts on a map |

Step through an animation with the arrow keys, forward or back. **Gold** marks what's happening now. GitHub shows HTML files as code, so download those to run them, or use the PDFs.

You should already know [binary search trees](../15-Binary_Search_Trees/), and why balance matters, from [AVL trees](../16-AVL_Trees/). After this lesson you should be able to:

- explain why a tree on a disk should have big nodes
- check whether a tree follows the B-tree rules
- insert and remove keys in a B-tree by hand
- explain why the leaves of a B-tree are always on the same level
- search an R-tree, and choose where a new box goes

---

## 1. B-trees

Reading from a disk is slow: very roughly 0.1 ms for a solid-state drive and 10 ms for a hard disk, against 0.0001 ms for memory. A balanced binary tree with a billion keys has about 30 levels. That's 30 reads to find one key.

But a disk always gives you a whole **page**, often 4,096 bytes. So fill the page. With 8-byte keys and links, one node can hold 255 keys and 256 links, and each read cuts the search by up to 256 ways instead of 2.

### Keys and children

![The root holds 40, 70, and 80. Its children hold the keys below 40, from 40 to 70, from 70 to 80, and above 80.](./images/node.svg)

The keys in a node are signs. Three keys split everything below them into four parts.

### The rules

In a B-tree of **order m**:

1. A node has at most **m** children.
2. A node with k children has **k − 1** keys, in order.
3. Every node but the root has at least **⌈m/2⌉** children, so it's at least half full.
4. The root has at least 2 children, unless it's a leaf.
5. All of the leaves are on the **same level**.

For a leaf, count the children it would have: its keys plus one. So with m = 4, a node has 1 to 3 keys. Some books define the order differently, so check before you use another source.

![A: one leaf is higher than the others. B: a node with two keys has only two children. C: 45 is in the child for keys below 40.](./images/broken.svg)

For m = 4, A breaks rule 5, and B breaks rule 2. C has the right shape, but 45 is on the wrong side of 40, so a search would never find it.

### How tall can it get?

| Keys | Balanced binary tree | B-tree, m = 256 |
| ---: | ---: | ---: |
| A million | 20 levels | 3 |
| A billion | 30 levels | 4 or 5 |

> The height is at most 1 + log<sub>⌈m/2⌉</sub>((n + 1) / 2).

It's still O(log n). The base of the log is bigger, and here that matters.

### Searching

In each node, find the first key that isn't smaller than the one you want. If it's equal, you're done. If not, its position tells you which child to follow. To find 70:

![Searching for 70. From 42 and 65, take the last child. From 72, 80, and 93, take the first. The leaf holds 66 and 70.](./images/find-3.svg)

---

## 2. Growing and shrinking

### Inserting

A new key always goes into a **leaf**. If the leaf has too many keys now, **split** it, and move the middle key **up** into the parent. The parent might be too full then, so check it next.

With order 4, a node can have 3 keys. Here 40 is one too many, so 20 moves up:

| Before | After |
| :---: | :---: |
| ![10, 20, 30, and 40 in one node.](./images/ins-40a.svg) | ![20 is the root, with 10 on the left, and 30 and 40 on the right.](./images/ins-40.svg) |

Keep going to 100, and a split in a leaf makes the root too full as well:

| 80 moved up, and the root has four keys | 40 moves up into a new root |
| :---: | :---: |
| ![The root holds 20, 40, 60, and 80.](./images/ins-100b.svg) | ![The root is 40. Below it are 20, and 60 with 80.](./images/ins-100.svg) |

The tree gets taller only when the **root** splits. That makes every path longer by one, so the leaves stay on the same level.

With four keys, either middle one could move up. We always take the second. The code is in [btree.hpp](./examples/btree.hpp), and `make btree` prints each step.

> **Another way to do it.** The PowerPoint's steps split any full node on the way **down**, so a parent always has room. That's correct too, but it can give a different tree.

### Removing

1. If the key isn't in a leaf, replace it with the next smaller key, and remove that one from its leaf instead.
2. If the leaf is still at least half full, you're done.
3. If not, **borrow** from a sibling that has a key to spare. The key goes through the parent.
4. If neither sibling has one, **join** with a sibling, and bring down the key between them. Then check the parent.

**Borrow.** 80 comes down, and 90 goes up.

![Removing 70. 80 comes down from the parent, and 90 moves up from the sibling.](./images/rem-borrow.svg)

**Join.** The sibling has only one key. 60 comes down.

![Removing 50. The empty leaf joins its sibling 80, and 60 comes down.](./images/rem-merge.svg)

**Join, twice.** The parent is empty too, so it joins with its own sibling. The old root is left with nothing, and the tree gets shorter.

![Removing 10. 20 joins 30. Then 40 comes down to join 90, and the tree has two levels.](./images/rem-short.svg)

**A key that isn't in a leaf.** 30 takes the place of 40.

![Removing 40. 30 is the next smaller key, so it takes its place.](./images/rem-inner.svg)

Searching, inserting, and removing are all **O(log n)**.

### B+ trees

![Every key is in a leaf, and the leaves are linked. The keys from 20 to 60 are gold.](./images/bplus.svg)

In a **B+ tree**, every key is in a leaf, along with its data. The keys above are only signs, so some keys appear twice. The leaves are linked, so a range such as 20 to 60 takes one search and a walk along the bottom. Most databases use this kind for their indexes.

### In memory

A million keys, from [compare.cpp](./examples/compare.cpp) on one Mac. Yours will be different.

| | Levels | Time per lookup |
| --- | ---: | ---: |
| B-tree, order 4 | 13 | 579 ns |
| `std::set` | | 396 ns |
| B-tree, order 16 | 6 | 111 ns |
| B-tree, order 64 | 4 | 82 ns |
| B-tree, order 256 | 3 | 65 ns |

Big nodes help even without a disk. The processor reads memory in small blocks, and the keys in one node are next to each other. Very small nodes don't get that benefit.

---

## 3. R-trees

Which things on a map touch this window? If you sort by x, you still have to check a whole strip of the map. Sorting by y has the same problem.

![The search window is small, but the strip with the same x values runs from the top of the map to the bottom.](./images/sorted.svg)

### Boxes around boxes

First, put each shape in its **minimum bounding rectangle**, the smallest upright box that holds it. If the box doesn't touch the window, the shape doesn't either.

![A lake, a road, and an L-shaped building, each in the smallest upright rectangle that holds it.](./images/mbr.svg)

Then group the boxes that are near each other, and put a box around each group.

![P1 is the box around A, B, and C. P2 is around D and E, P3 around F and G, and P4 around H, I, and J.](./images/r-tree.svg)

The rules are like a B-tree's. Every node but the root has from m to M entries, the root has at least 2 unless it's a leaf, and all of the leaves are on the same level. Each box is the smallest one that holds everything below it. But boxes **can overlap**.

### Searching

Go into **every** child whose box touches the window.

![The window touches P3 and P4. Nothing in P3 touches it. In P4, H does.](./images/r-search.svg)

P3 was a waste of time. Since a search can take several paths, the worst case is O(n), though it's usually far less.

### Inserting

At each level, choose the box that has to **grow the least** to hold the new thing. If there's a tie, take the smaller box.

![Y is outside every box. P1 would grow by 836, P2 by 548, P3 by 424, and P4 by 584.](./images/r-y1.svg)

So Y goes in P3, and P3's box grows to fit.

If a node gets too full, split it into two groups with small boxes. The **quadratic** method picks two seeds, the pair that would waste the most space together. Then it adds the others one at a time, each to the group that grows less. Here W makes P1 too full:

| Before | After |
| :---: | :---: |
| ![A, B, C, K, and W are all in P1.](./images/r-w1.svg) | ![P1 holds A, B, and W. P5 holds C and K.](./images/r-w2.svg) |

Now the root has five entries, so it splits as well, and the tree gets taller at the top:

![Q1 holds P1 and P5. Q2 holds P2, P3, and P4. The tree has three levels.](./images/r-w3.svg)

### Removing

Take the thing out, and shrink the boxes above it. If a node has too few entries left, take it apart, and **insert** what's left again.

![Removing D from the first tree. E would be alone in P2, so P2 is taken apart, and E goes into P4.](./images/r-del.svg)

### Is it worth it?

100,000 small rectangles, averaged over 1,000 searches on one Mac:

| Window | Found | Nodes visited | R-tree | Check them all |
| --- | ---: | ---: | ---: | ---: |
| 1% of the map's width | 12 | 16 | 0.001 ms | 0.21 ms |
| 10% of the map's width | 1,017 | 160 | 0.010 ms | 0.31 ms |

There are better versions. An **R\*-tree** works harder to keep the boxes small, an **R+-tree** doesn't allow overlap, and a **Hilbert R-tree** visits the map along a curve to get an order back. You'll find trees like these in PostGIS and SQLite.

---

## Run the code

You need a C++17 compiler and `make`.

```bash
cd examples
make btree      # the B-tree example from the slides, one key at a time
make rtree      # the R-tree example from the slides
make test       # thousands of random changes, checking every rule each time
make compare    # heights, times, and how much of the map a search looks at
```

---

## Practice

1. In a B-tree of order 5, how many keys can a node have, if it isn't the root?
2. What's the most keys that a B-tree of order 4 with three levels can hold? What's the fewest?
3. Insert `1, 2, 3, 4, 5, 6, 7` into an empty B-tree of order 3. Draw the final tree. How many times did a node split?
4. Remove `1` from that tree.
5. Insert `50, 20, 70, 10, 60, 30, 80, 40, 90, 25, 35, 15` into an empty B-tree of order 5. When a node has 5 keys, the third one moves up.
6. In the first R-tree above, a window goes from (55, 20) to (65, 40). P2 goes from (60, 6) to (94, 22), P3 from (30, 36) to (52, 60), P4 from (62, 34) to (90, 62), and H from (62, 34) to (70, 46). Which nodes does the search look in? What does it find?
7. Why can a search in an R-tree have to follow several paths, when a search in a B-tree never does?

<details>
<summary>Answers</summary>

1. 2 to 4.
2. **63**: 1 + 4 + 16 nodes with 3 keys each. The fewest is **7**: 1 + 2 + 4 nodes with 1 key each.
3. The root is 4. Below it are 2 and 6, and the leaves are 1, 3, 5, and 7. There were **4** splits: a leaf at 3, 5, and 7, and then the root at 7.
4. The empty leaf joins with 3, and 2 comes down. Now its parent is empty, so it joins with 6, and 4 comes down. The root is `4 6`, with leaves `2 3`, `5`, and `7`.
5. The root is `25 50`. The leaves are `10 15 20`, `30 35 40`, and `60 70 80 90`.
6. The root, P2, and P4. The window doesn't touch P3. It finds H, and nothing in P2.
7. The boxes in an R-tree can overlap, and a window can touch several of them. In a B-tree, each key can be in only one place.

</details>

For more practice, try the [B-tree visualization](https://www.cs.usfca.edu/~galles/visualization/BTree.html) from the University of San Francisco.

### Try it in code

1. Add a function to `btree.hpp` that lists every key from `a` to `b`, in order, without visiting nodes it doesn't need.
2. Insert 1 to 1,000 in order, and then in random order. How full are the nodes each time? Why?
3. In `rtree.hpp`, change `choose` so that it picks a child at random. `make test` should still pass. What happens to the nodes visited in `make compare`?

---

## What's in this folder

| Item | What it is |
| --- | --- |
| [decks/](./decks/) | The three slide decks, with speaker notes |
| [examples/btree.hpp](./examples/btree.hpp) | A complete B-tree, for any order from 3 up |
| [examples/rtree.hpp](./examples/rtree.hpp) | A complete R-tree, with the quadratic split |
| [examples/btree.cpp](./examples/btree.cpp), [examples/rtree.cpp](./examples/rtree.cpp) | The examples from the slides |
| [examples/test.cpp](./examples/test.cpp) | Checks every rule after each of 180,000 random changes |
| [examples/compare.cpp](./examples/compare.cpp) | Measures heights, nodes visited, and time |
| [images/](./images/) | Figures, generated by [tools/figures.mjs](./tools/figures.mjs) |
| [BTree.pptx](./BTree.pptx) | The earlier PowerPoint slides on B-trees |
| [R-Tree.ppt](./R-Tree.ppt) | The earlier PowerPoint slides on R-trees |
| [original.md](./original.md) | The earlier version of this page |

### Rebuilding the slides

```bash
npm ci
npm run figures     # only if you change a figure
npm run build       # writes the HTML and PDF for all three decks
```
