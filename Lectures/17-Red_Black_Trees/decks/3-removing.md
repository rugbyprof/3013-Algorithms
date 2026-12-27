---
marp: true
theme: msu
size: 16:9
paginate: true
title: Removing, and is it worth it?
description: Fixing a missing black node, and how these trees compare.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---


<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-red-black-trees-dark.png)

<!-- _class: title -->

### RED-BLACK TREES 3 OF 3

## Removing, and is it worth it?

Removing a red node is free. Removing a black one leaves a hole.

<!-- Third of three decks. Removal is the hardest part, and the schedule lists red-black trees as an overview, so you can skip to the comparison at the end. Students need this deck for the last two worksheet questions. -->

---

<!-- _class: compact -->

## Start like any search tree

| The node has | Do this                                                         |
| ------------ | --------------------------------------------------------------- |
| No children  | Remove it                                                       |
| One child    | The child takes its place                                       |
| Two children | Copy in the **predecessor's** key, and remove that node instead |

So the node we really take out has **at most one** child. What matters is **its** color.

<!-- The predecessor is the largest key on the left side. The successor works too. The worksheet asks for the predecessor. When the key is copied, the node keeps its own color. -->

---

<!-- _class: walk -->

## A red one is easy

![Removing red 5 leaves 20 with black children 10 and 30.](../images/del-red.svg)

A red node isn't counted on any path. Take it out, and every rule still holds.

<!-- Nothing else to do. Ask why no two reds can end up next to each other: its children were empty, so nothing moves up. -->

---

<!-- _class: walk -->

## A black one with a red child

![Removing black 10. Its red child 5 moves up and is painted black.](../images/del-child.svg)

10 was counted, and now it's gone. Its child was red, so paint it **black**, and the count is right again.

<!-- If the removed node has one child, the child is always red, and this always works. So the only hard case is a black node with no children. -->

---

<!-- _class: dark -->

## A black leaf leaves a hole

Take out a black node with **no** children, and every path through that spot is **one black short**.

There's nothing there to paint. So look at the **sibling, S**, on the other side.

> If there's a red node over there, borrow it. If there isn't, take a black away from that side too.

<!-- Books call the short spot double black. Short is the same idea: this side is owed one. The sibling can't be empty, because its side has at least one black node. -->

---

<!-- _class: walk -->

## A red nephew, on the outside

![10 is removed. The sibling 30 has a red right child, 40. Rotate left at 20, and paint 40 black.](../images/del-borrow.svg)

Rotate toward the hole. **S** goes on top with the parent's old color, and the parent and the red nephew turn **black**. **Done.**

<!-- The short side gains a black node, the old parent. The other side loses S but the red nephew turns black to make up for it. Nothing above has to change. -->

---

<!-- _class: walk -->

## A red nephew, on the inside

![The sibling 30 has a red left child, 25. Rotate right at 30, then left at 20.](../images/del-inside.svg)

Straighten the bend first, just like case 4 of inserting. Then it's the case we just did.

<!-- If both nephews are red, treat it as the outside case. It takes one rotation and not two. -->

---

<!-- _class: walk -->

## No red to borrow

![The sibling 30 has no red children. It turns red, and the red parent 20 turns black.](../images/del-push.svg)

Paint **S** red, so that **both** sides are one short. The parent was red, so paint it black, and that makes up for both.

What if the parent was already black?

<!-- Then the whole subtree is one short, and we do the same thing again one level up. This is the only case that can climb. If it gets to the root, every path is one shorter, and that's fine. -->

---

<!-- _class: walk -->

## The sibling itself is red

![The sibling 40 is red. Rotate left at 20, and the new sibling is 30, which is black. Then 30 turns red and 20 turns black.](../images/del-sibling.svg)

Rotate toward the hole. The new sibling is **black**, and it's one of the cases we've already seen.

<!-- A red sibling has black children, and one of them becomes the new sibling. After this, the parent is red, so the no red to borrow case ends right away. -->

---

## What it costs

- Getting there: O(log n).
- Only one case climbs, and it only changes **colors**.
- A removal never needs more than **three** rotations.

An AVL removal can need rotations **at every level** on the way back up.

<!-- Three: one for a red sibling, one to straighten a bend, and one to finish. The test program saw a maximum of three in 120,000 random changes. In an AVL tree, a fixed subtree can end up shorter, so its parent can go out of balance too. -->

---

<!-- _class: compact -->

## Red-black or AVL?

A million keys:

|                               |    AVL | Red-black |
| ----------------------------- | -----: | --------: |
| Height, inserted in order     | **20** |        37 |
| Height, in random order       |     24 |        24 |
| Rotations per insert, random  |   0.70 |  **0.58** |
| Rotations per removal, random |   0.37 |      0.38 |

AVL trees are shorter in the worst case. Red-black trees do a little less rotating on inserts. Both are **O(log n)** for everything.

<!-- People often say that red-black trees are faster to change and AVL trees are faster to search. In our test the AVL tree was faster at inserting too: 185 ms compared with 346 ms for a million random keys. But that's as much about the code as the trees. Our red-black nodes have parent pointers and are bigger. The lesson is to measure. -->

---

## Where you've used one

```cpp
set<int> s;
map<string, int> ages;
```

In the usual C++ libraries, these are **red-black trees**. So is Java's `TreeMap`, and the Linux kernel uses them too.

That's why a `set` prints in order, and why its operations are O(log n).

<!-- The C++ standard only requires O(log n) and sorted order. The three big libraries all chose red-black trees. unordered_map is a hash table, which comes next in the course. -->

---

## Your turn

For each tree, remove the key. Which case is it, and what do you get?

1. 20 black, with children 10 black and 30 black. Remove **10**.
2. 20 black, with children 10 black and 30 black, and 30 has red children 25 and 40. Remove **10**.
3. In 1, how tall is the tree afterward, and why is that all right?

<!-- 1. No red to borrow. 30 turns red, and the hole moves up to 20, which is the root, so we stop: 20 black with red 30. 2. Both nephews are red, so use the outside one: 30 on top, black, with 20 and 40 black, and 25 red as 20's right child. 3. Still two levels, but one fewer black on every path. The hole reached the root, and all paths lost one together. -->

---

<!-- _class: dark -->

## What to Remember

- Taking out a **red** node breaks nothing.
- Taking out a **black** one leaves a path short. Borrow a red from the sibling's side, or move the problem up.
- At most **2** rotations to insert, and **3** to remove.
- This is what's inside `std::set` and `std::map`.

<!-- The older worksheet, handouts/worksheet.md, has two trees with inserts and removals. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
