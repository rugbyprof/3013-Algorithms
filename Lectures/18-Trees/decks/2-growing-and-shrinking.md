---
marp: true
theme: msu
size: 16:9
paginate: true
title: Growing and shrinking
description: A B-tree grows from the top.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013 / B-TREES AND R-TREES 2 OF 3

# Growing and shrinking

Split a node that gets too full. Join two that get too empty.

<!-- Second of three decks. The example inserts 10 to 100 into a B-tree of order 4, so at most 3 keys in a node. The first half is the example in the PowerPoint. make btree prints the same steps. -->

---

## Two ways to grow

**A binary search tree** adds a new node at the **bottom**. Some paths get longer than others.

**A B-tree** adds the key to a leaf that's already there.

- If the leaf has room, that's all.
- If it's too full, **split** it in two, and move the middle key **up**.

The tree gets taller only when the **root** splits. Then every path gets longer by one, so the leaves stay level.

<!-- That last sentence is the whole trick. No rotations and no heights to keep track of. -->

---

<!-- _class: split -->

## Insert 10, 20, 30

![The tree at this step. Insert 10, 20, 30.](../images/ins-30.svg)

They all fit in one node. Order 4 means at most **3 keys**.

<!-- The root is also a leaf here. -->

---

<!-- _class: split -->

## Insert 40: too many

![The tree at this step. Insert 40: too many.](../images/ins-40a.svg)

Four keys. One too many.

Which one should move up?

<!-- 20 or 30 would both work. We take the second of the four, as the PowerPoint does. Be consistent on a test. -->

---

<!-- _class: split -->

## Split

![The tree at this step. Split.](../images/ins-40.svg)

**20** moves up into a new root. 10 is on its left, and 30 and 40 are on its right.

<!-- First time the tree gets taller. The key moves. It is not copied: 20 is in one place only. -->

---

<!-- _class: split -->

## Insert 50

![The tree at this step. Insert 50.](../images/ins-50.svg)

More than 20, so go right. There is room.

<!-- New keys always go into a leaf, never straight into the root. -->

---

<!-- _class: split -->

## Insert 60: too many

![The tree at this step. Insert 60: too many.](../images/ins-60a.svg)

The right leaf is too full now. What happens?

<!-- Let them do this one: 40 goes up. -->

---

<!-- _class: split -->

## Split again

![The tree at this step. Split again.](../images/ins-60.svg)

**40** moves up, next to 20. The root has room for it, so we stop.

<!-- Same number of levels as before. Most splits end like this. -->

---

<!-- _class: split -->

## Insert 70, 80, 90, 100

![The tree at this step. Insert 70, 80, 90, 100.](../images/ins-100a.svg)

80 split a leaf, and moved 60 up. Now 100 makes the last leaf too full.

<!-- 70 fits. 80 makes 50 60 70 80, which splits and sends 60 up. 90 fits. -->

---

<!-- _class: split -->

## The split moves up

![The tree at this step. The split moves up.](../images/ins-100b.svg)

**80** moves up. But now the **root** has four keys.

<!-- A split can cause another one in the parent, all the way to the top. -->

---

<!-- _class: split -->

## Split the root

![The tree at this step. Split the root.](../images/ins-100.svg)

**40** moves up into a new root. Three levels now, and every leaf is on the last one.

<!-- The children go with their keys: 20 keeps two, and 60 80 gets three. Check it: 60 80 has children 50, 70, and 90 100. -->

---

<!-- _class: compact -->

## Splitting, in code

```cpp
void split(Node *n, int i) {              // child i of n is too full
    Node *left = n->kids[i], *right = new Node;
    int mid = (left->keys.size() - 1) / 2;
    int up = left->keys[mid];
    right->keys = everything after mid;   // and the links that go with them
    left->keys.resize(mid);
    n->keys.insert(n->keys.begin() + i, up);
    n->kids.insert(n->kids.begin() + i + 1, right);
}
```

Insert goes **down** to a leaf, then checks for splits on the way back **up**.

<!-- The real version is in btree.hpp. The steps on slide 16 of the PowerPoint do it another way: split any full node on the way down, so there's always room for a key from below. Both are correct. They can give different trees, so say which one you want on a test. -->

---

<!-- _class: compact -->

## Removing a key

1. If the key isn't in a leaf, replace it with the **next smaller** key, and remove that one from its leaf instead.
2. If the leaf is still at least half full, you're done.
3. If not, look at the siblings:
   - One has a key to spare: **borrow**, through the parent.
   - Neither does: **join** with one, and bring down the key between them.

Joining takes a key from the parent. So the parent might be too empty next.

<!-- The same shape as inserting: down to a leaf, then fix on the way up. Joining is splitting, backward. The PowerPoint sends students to the visualization at usfca.edu for this part. It is good for practice. -->

---

<!-- _class: walk -->

## Remove 70: borrow

![80 comes down from the parent, and 90 moves up from the sibling.](../images/rem-borrow.svg)

The leaf is empty, but its sibling has two. **80** comes down, and **90** goes up.

<!-- Why not just move 90 across? It would be to the left of 80, which is out of order. It has to go through the parent, like a rotation. -->

---

<!-- _class: walk -->

## Remove 50: join

![The empty leaf joins its sibling 80, and 60 comes down from the parent.](../images/rem-merge.svg)

The sibling has only one key, so it can't spare any. Join the two, and bring down **60**.

<!-- The parent goes from two keys to one. That's still enough for order 4, so we stop. -->

---

<!-- _class: walk -->

## Remove 10: the tree gets shorter

![First 20 joins 30, which leaves their parent empty. Then 40 comes down to join 90, and the tree has two levels.](../images/rem-short.svg)

Joining brings down 20, and now the **parent** is empty. So it joins with 90, and brings down 40.

<!-- The dashed box is the empty parent. The old root has no keys left, so it goes away. That's the only way a B-tree gets shorter, and again every path changes by the same amount. -->

---

<!-- _class: walk -->

## Remove 40: it isn't in a leaf

![30 is the largest key below 40, so it takes its place.](../images/rem-inner.svg)

Copy in **30**, the largest key below 40. Then remove 30 from its leaf.

<!-- The same move as removing a node with two children from a binary search tree. The leaf still has 20, so we're done. -->

---

<!-- _class: walk -->

## B+ trees

![Every key is in a leaf, and the leaves are linked. The keys from 20 to 60 are gold.](../images/bplus.svg)

In a **B+ tree**, every key is in a leaf, with its data. The keys above are only **signs**, and the leaves are linked.

<!-- This is what most databases use for their indexes. Here a key is copied up when a leaf splits, not moved, so 30, 50, and 80 appear twice. Inner nodes don't hold data, so they fit more keys. And a range such as every order from May is one search and a walk along the bottom. -->

---

<!-- _class: compact -->

## Does it help in memory too?

A million keys, on one Mac:

| | Levels | Time per lookup |
| --- | ---: | ---: |
| B-tree, order 4 | 13 | 579 ns |
| `std::set` (red-black) | | 396 ns |
| B-tree, order 16 | 6 | 111 ns |
| B-tree, order 256 | 3 | **65 ns** |

Memory has "pages" too: the processor reads it in small blocks, and keeps recent ones close by.

<!-- From make compare. The blocks are cache lines, usually 64 or 128 bytes. Keys in one node are next to each other, so they come in together. Order 4 loses, because our nodes use two vectors each, and that's extra jumping around. Some languages use a B-tree for their standard sorted map: Rust does. -->

---

## Your turn

Use **order 3**, so at most 2 keys in a node.

1. Insert **1, 2, 3, 4, 5, 6, 7**. Draw the tree after 3, 5, and 7.
2. How many times did a node split?
3. Now remove **1**. What does the tree look like?

<!-- 1. After 3: 2 over 1 and 3. After 5: 2 4 over 1, 3, 5. After 7: 4 over 2 and 6, over 1, 3, 5, 7. That's the picture on slide 7 of the PowerPoint. 2. Four: at 3, 5, and 7 a leaf splits, and at 7 the root splits too. 3. 1's leaf is empty, and 3 can't spare a key. Join them and bring down 2. Now that parent is empty, so it joins with 6 and brings down 4. Two levels: 4 6 over 2 3, 5, 7. -->

---

<!-- _class: dark -->

## What to Remember

- Too full: **split**, and move the middle key up.
- Too empty: **borrow** through the parent, or **join**.
- The height changes only at the **root**.
- Every operation is **O(log n)**, with very few disk reads.

Next: what if your data isn't a line of numbers, but a **map**?

<!-- Ask why the leaves are always level. If they can answer that, they understand it. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
