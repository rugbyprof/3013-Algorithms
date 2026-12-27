<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L17-Red_Black_Trees
name: L17-Red_Black_Trees
title: Red-black trees
description: A search tree that stays short by following a few rules about colors.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# Red-black trees

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

A red-black tree is a binary search tree with one extra bit per node: its color. A few rules about the colors keep the tree short, whatever order the keys arrive in. This is the tree inside `std::set` and `std::map` in most C++ libraries.

## The slides

| Part | Topic | Slides | What moves |
| :---: | --- | --- | --- |
| 1 | [The rules](#1-the-rules) | [HTML](./decks/1-the-rules.html) · [PDF](./decks/1-the-rules.pdf) · [source](./decks/1-the-rules.md) | |
| 2 | [Inserting](#2-inserting) | [HTML](./decks/2-inserting.html) · [PDF](./decks/2-inserting.pdf) · [source](./decks/2-inserting.md) | Inserting 15, one case at a time |
| 3 | [Removing](#3-removing) | [HTML](./decks/3-removing.html) · [PDF](./decks/3-removing.pdf) · [source](./decks/3-removing.md) | Before and after, for each case |

Step through an animation with the arrow keys, forward or back. A **gold ring** marks the nodes that a step is about. GitHub shows HTML files as code, so download those to run them, or use the PDFs.

You should already know [binary search trees](../15-Binary_Search_Trees/) and rotations, from [AVL trees](../16-AVL_Trees/). After this lesson you should be able to:

- check whether a tree follows the red-black rules
- explain why the rules keep the height at O(log n)
- insert a key, and name each case you use
- remove a key, and explain what goes wrong when a black node disappears
- compare red-black trees with AVL trees

---

## 1. The rules

![The example tree: 7 is the root, 18 is red, and every missing child is drawn as a small black box.](./images/rules.svg)

1. Every node is red or black.
2. The **root** is black.
3. Every **empty leaf** is black. In the code, that's an empty link (`nullptr`).
4. A red node's children are both **black**.
5. From any node, every path down to an empty leaf passes the **same number of black nodes**.

In short: no two reds in a row, and the same number of blacks on every path. Searching ignores the colors.

The **black-height** of a node is the number of black nodes on any path below it, counting the empty leaf but not the node itself. In the tree above, it's 2 for the root.

### Which rule does each one break?

![A: 20 black with red 10, which has red child 5. B: 20, 10, 30, and 25 are all black. C: the root is red.](./images/broken.svg)

A breaks rule 4, B breaks rule 5, and C breaks rule 2.

### Why the tree stays short

Every path has the same number of blacks. The shortest a path can be is all black. The longest alternates black and red. So the longest path is at most **twice** as long as the shortest.

![The longest path is 7, 18, 22, 26. The shortest is 7, 3.](./images/paths.svg)

If every path has b black nodes, the tree holds at least 2<sup>b</sup> − 1 keys, so b ≤ log₂(n + 1). Reds can at most double that:

> The height is at most 2 log₂(n + 1). For a million keys, that's 39 levels.

---

## 2. Inserting

Add the new node at the bottom, as in any search tree, and paint it **red**. A black node would change the count on just one path, which breaks rule 5. A red one can only break rule 4, and only if its parent is red.

Call the new node **x**, its parent **P**, its grandparent **G**, and its uncle, G's other child, **U**. An empty uncle counts as black.

| Case | When | Do this |
| :---: | --- | --- |
| 1 | x is the root | Paint it black. Done. |
| 2 | P is black | Nothing. Done. |
| 3 | P and U are both red | Paint P and U black and G red. Then check G, as the new x. |
| 4 | P is red, U is black, x is on the inside | Rotate at P to make a straight line. Then do case 5. |
| 5 | P is red, U is black, x is on the outside | Rotate at G. Paint P black and G red. Done. |

**Case 3.** The black counts don't change, but the problem can move up.

![5 is inserted under red 10. The uncle 30 is red. Then 10 and 30 turn black, and 20 turns red.](./images/case-3.svg)

**Case 4.** A bend becomes a line. It isn't finished yet.

![15 is the right child of 10, which is the left child of 20. After a left rotation at 10, they are in a straight line.](./images/case-4.svg)

**Case 5.** The top is black, as it was before, so nothing above it has to change.

![After a right rotation at 20, 10 is on top and black, with red children 5 and 20.](./images/case-5.svg)

Each case has a mirror image on the other side.

### Example: insert 15

15 goes to the right of 11. Its parent and uncle are both red: **case 3**.

![15 is red, under red 11. The uncle 8 is red, and the grandparent is 10.](./images/ins-1.svg)

Now 10 is red, and so is its parent. The uncle, 3, is black, and 10 is on the inside: **case 4**. Rotate right at 18.

![10 is red, under red 18. The uncle 3 is black.](./images/ins-2.svg)

Now it's a straight line: **case 5**. Rotate left at 7, and swap the colors of 7 and 10.

![18 is under 10, which is under 7, in a straight line to the right.](./images/ins-3.svg)

![Done. 10 is the root, and 7 and 18 are red.](./images/ins-4.svg)

`make demo` prints these same steps.

### What it costs

Walking down is O(log n). Case 3 can go all the way back up, but it only changes colors. Cases 4 and 5 happen once. So an insert is **O(log n)**, with at most **two rotations**.

[03-Tree_Rotations.md](./03-Tree_Rotations.md) has the code for rotations without parent pointers. The nodes in [rb_tree.hpp](./examples/rb_tree.hpp) do have them, so its rotations fix a few more links.

---

## 3. Removing

Start as in any search tree. If the node has two children, copy in the predecessor's key and remove that node instead. So the node you really take out has at most one child, and what matters is **its** color.

- **It's red:** nothing to fix.
- **It's black, with a red child:** the child moves up, and turns black.
- **It's black, with no children:** every path through that spot is now **one black short**.

For the last one, look at the **sibling, S**:

| When | Do this |
| --- | --- |
| S is red | Rotate at the parent, toward the hole. The new sibling is black, so use one of the other rows. |
| S is black, with a red child on the **outside** | Rotate at the parent, toward the hole. S takes the parent's color, and the parent and the red child turn black. Done. |
| S is black, with a red child on the **inside** only | Rotate at S to move the red one to the outside. Then use the row above. |
| S is black, with no red child | Paint S red. If the parent is red, paint it black, and you're done. If not, the parent's whole side is one short, so repeat one level up. |

**A red child on the outside:**

![10 is removed. The sibling 30 has a red right child, 40. Rotate left at 20, and paint 40 black.](./images/del-borrow.svg)

**No red to borrow:**

![The sibling 30 has no red children. It turns red, and the red parent 20 turns black.](./images/del-push.svg)

The slides show the others. Only the last row can climb the tree, and it only changes colors. So a removal is **O(log n)**, with at most **three rotations**.

### Red-black or AVL?

A million keys, from [compare.cpp](./examples/compare.cpp):

| | AVL | Red-black |
| --- | ---: | ---: |
| Height, inserted in order | 20 | 37 |
| Height, inserted in random order | 24 | 24 |
| Rotations per insert, random order | 0.70 | 0.58 |
| Rotations per removal, random order | 0.37 | 0.38 |

An AVL tree has stricter rules, so it's shorter in the worst case. A red-black tree does a little less rotating on inserts, and never needs more than three rotations for a removal, where an AVL tree might need one at every level. Everything is O(log n) in both. Which one is faster depends a lot on the code, so measure.

---

## Run the code

You need a C++17 compiler and `make`.

```bash
cd examples
make demo       # the example from the slides, one case at a time
make test       # thousands of random changes, checking every rule each time
make compare    # red-black, AVL, and plain search trees
```

---

## Practice

1. Can a red node have exactly one child that isn't empty? Why or why not?
2. Can every node in a legal tree be black? What would the tree have to look like?
3. A black node has only one child that isn't empty. What color is the child?
4. What's the fewest keys that a tree with 4 levels can have?
5. Insert `30, 10, 20, 40, 5, 50` into an empty tree, in that order. Name the cases, and draw the final tree.
6. The root is 20, with children 10 and 30. All three are black. Remove 10.
7. The same tree, but 30 also has red children 25 and 40. Remove 10.

<details>
<summary>Answers</summary>

1. No. The child would have to be black, by rule 4. Then that side would have one more black node than the empty side.
2. Yes, but only if every level is full.
3. Red, for the same reason as in 1.
4. **6.** The long path alternates colors: black, red, black, red. The short ones each need a black node. For example, `7, 3, 18, 10, 22, 26` from the example tree.
5. 30: case 1. 10: case 2. 20: case 4, then 5. 40: case 3, then case 1. 5: case 2. 50: case 5. The root is 20, black. Its left child is 10, black, with 5, red, on the left. Its right child is 40, black, with 30 and 50, both red.
6. There's no red to borrow, so 30 turns red. The hole moves up to 20, which is the root, so we're done: 20 black, with 30 red on the right. Every path lost one black node together.
7. Use the outside child, 40. Rotate left at 20. Now 30 is the root, with 20 and 40 black, and 25 is 20's right child, still red.

</details>

For more practice, try the [insertion handout](./02-RB_Tree_Insertion_Handout.md) and the [worksheet](./04-RB_Worksheet.md). They use the same case numbers.

### Try it in code

1. Change `demo.cpp` to insert the keys from question 5, and check your answer.
2. Write a function that returns the number of red nodes. In a large tree built from random keys, about what fraction are red?
3. Break one rule on purpose. For example, comment out case 4 in `fixInsert`. How soon does `make test` notice?

---

## What's in this folder

| Item | What it is |
| --- | --- |
| [decks/](./decks/) | The three slide decks, with speaker notes |
| [examples/rb_tree.hpp](./examples/rb_tree.hpp) | A complete red-black tree |
| [examples/demo.cpp](./examples/demo.cpp) | Inserts and removes keys, and explains each step |
| [examples/test.cpp](./examples/test.cpp) | Checks every rule after each of 120,000 random changes |
| [examples/compare.cpp](./examples/compare.cpp) | Compares three kinds of search tree |
| [images/](./images/) | Figures. The SVG files are generated by [tools/figures.mjs](./tools/figures.mjs) |
| [01_RedBlack-Trees.ppt](./01_RedBlack-Trees.ppt) | The earlier PowerPoint slides |
| [02-RB_Tree_Insertion_Handout.md](./02-RB_Tree_Insertion_Handout.md) | Four trees to insert into |
| [03-Tree_Rotations.md](./03-Tree_Rotations.md) | C++ code for rotations |
| [04-RB_Worksheet.md](./04-RB_Worksheet.md) | Practice problems |
| [original.md](./original.md) | The earlier version of this page |

### Rebuilding the slides

```bash
npm ci
npm run figures     # only if you change a figure
npm run build       # writes the HTML and PDF for all three decks
```
