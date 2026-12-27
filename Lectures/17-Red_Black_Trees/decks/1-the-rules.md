---
marp: true
theme: msu
size: 16:9
paginate: true
title: Red-black trees
description: Two colors and a few rules that keep a search tree short.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---


<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-red-black-trees-dark.png)

<!-- _class: title -->

### RED-BLACK TREES 1 OF 3

## Red-black trees

AVL trees measure heights. What if you could stay balanced with one bit per node?

<!-- First of three decks. It follows 01_RedBlack-Trees.ppt, and uses the same example tree. For a short overview, this deck and the three cases in the second one are enough. Students should know binary search trees and rotations. -->

---

## The problem, again

Put 10,000 keys into a search tree, in order:

|                   |     Height |
| ----------------- | ---------: |
| Plain search tree | **10,000** |
| AVL tree          |         14 |
| Red-black tree    |         24 |

A red-black tree isn't as short as an AVL tree. It's short **enough**, and its rules are looser.

<!-- From make compare. Heights count levels. The plain tree is a linked list. Ask what the height would have to be for a perfect tree: 14. -->

---

<!-- _class: walk -->

## A search tree, with colors

![The example tree: 7 is the root, 18 is red, and every missing child is drawn as a small black box.](../images/rules.svg)

Every node is **red** or **black**. The small boxes are the empty links, which count as **black leaves**.

<!-- It's still a binary search tree. Searching ignores the colors completely. In code, an empty link is nullptr. The PowerPoint uses one shared NIL node, which works the same way. -->

---

<!-- _class: dark -->

## The five rules

1. Every node is red or black.
2. The **root** is black.
3. Every **empty leaf** is black.
4. A red node's children are both **black**.
5. From any node, every path down to an empty leaf passes the **same number of black nodes**.

Rules 4 and 5 do all of the work. The rest keep things tidy.

<!-- Short versions: no two reds in a row, and the same number of blacks on every path. The case numbers later in the PowerPoint aren't the rule numbers, so keep saying rule or case. -->

---

<!-- _class: walk -->

## Which rule does each one break?

![A: 20 black with red 10, which has red child 5. B: 20, 10, 30, and 25 are all black. C: the root is red.](../images/broken.svg)

Each of these breaks exactly **one** rule. Which one?

<!-- A breaks rule 4: 5 and 10 are both red. B breaks rule 5: through 25 there's one more black node than through 10. C breaks rule 2. Painting the root of C black fixes it, and that's always safe, because it adds one to every path. -->

---

## Black-height

The **black-height** of a node is the number of black nodes on any path below it, counting the empty leaf but not the node itself.

By rule 5, it doesn't matter which path you take.

In the example tree, what's the black-height of 7? Of 18? Of 26?

<!-- 2, 2, and 1. Check a few paths for 7: 3 and its leaf, 10 and the leaf under 8, 22 and the leaf under 26. If two paths ever give different answers, it isn't a red-black tree. -->

---

<!-- _class: walk -->

## How uneven can it get?

![The longest path is 7, 18, 22, 26. The shortest is 7, 3.](../images/paths.svg)

The shortest path here is 7, 3. The longest is 7, 18, 22, 26. That's **twice** as long, and it can't be worse. Why not?

<!-- Both paths have the same number of blacks. The shortest a path can be is all black. The longest alternates black and red, since there are never two reds in a row. -->

---

<!-- _class: compact -->

## So the height is O(log n)

- Every path has the same number of blacks, say **b**.
- The tree is full of black nodes for at least **b** levels, so n ≥ 2<sup>b</sup> − 1.
- Turn that around: b ≤ log₂(n + 1).
- Reds can at most **double** a path: height ≤ **2 log₂(n + 1)**.

For a million keys, that's at most **39**. A search never looks at more nodes than that.

<!-- Here b counts the black nodes on a path from the root, not the empty leaf. If you pull each red node up into its black parent, what's left has every leaf at the same depth, and that's where 2 to the b comes from. 2 times log2 of 1,000,001 is 39.9. In the test, sorted input gave a height of 37. -->

---

## Your turn

1. Can a red node have exactly **one** child that isn't empty?
2. Can a tree of all black nodes be legal? What would it have to look like?
3. A black node has only one child that isn't empty. What color is the child?
4. What's the fewest keys that a tree with 4 levels can have?

<!-- 1. No. The child would have to be black, by rule 4. Then that side has one more black than the empty side. 2. Yes, if it's a perfect tree: every level full. 3. Red, for the same reason as in 1. 4. 6. The long side alternates: black, red, black, red. The short sides need a black node each: 7, 3, 18, 10, 22, 26 is the example tree without 8 and 11. -->

---

<!-- _class: dark -->

## What to Remember

- No two **reds** in a row.
- The same number of **blacks** on every path.
- So the longest path is at most **twice** the shortest.
- Searching is the same as in any search tree.

Next: how do you keep the rules when you **insert**?

<!-- If this is all you have time for, tell them that insertion fixes the tree with a few color changes and at most two rotations. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
