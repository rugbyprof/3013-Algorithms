---
marp: true
theme: msu
size: 16:9
paginate: true
title: B-trees
description: A search tree with a lot of keys in each node.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013 / B-TREES AND R-TREES 1 OF 3

# B-trees

What if your tree is too big for memory, and every step is a trip to the disk?

<!-- First of three decks. It follows BTree.pptx, and uses its examples. Students should know binary search trees, and why balance matters. For a short version, use this deck and the inserting half of the second one. -->

---

## A tree on a disk

Reading one thing takes roughly:

| From | Time |
| --- | ---: |
| Memory | 0.0001 ms |
| A solid-state drive | 0.1 ms |
| A hard disk | 10 ms |

A balanced binary tree with a **billion** keys has about **30** levels. On a hard disk, that's 30 reads: **0.3 seconds**, for one key.

<!-- Rounded numbers, just for a sense of scale. A solid-state drive is about 1,000 times slower than memory, and a hard disk about 100,000 times. log2 of a billion is 29.9. At that point nobody cares how many comparisons you do. You count disk reads. -->

---

## The disk gives you a whole page

You can't read 8 bytes from a disk. You get a **page**, often 4,096 bytes.

A binary tree node uses one key from that page, and wastes the rest.

So put as much as you can in one node:

- 255 keys and 256 links, 8 bytes each, is **4,088 bytes**.
- Each read now cuts the search by up to **256** ways, not 2.

<!-- Same idea as going to the store: you don't make one trip for each egg. Invented by Rudolf Bayer and Edward McCreight. The PowerPoint gives 1972, the year of the paper. Nobody has ever said for sure what the B stands for. -->

---

<!-- _class: walk -->

## Keys and children

![The root holds 40, 70, and 80. Its children hold the keys below 40, from 40 to 70, from 70 to 80, and above 80.](../images/node.svg)

The keys in a node are signs. Three keys split everything below into **four** parts.

<!-- Ask which child 75 would go in. The third. A binary search tree is the same thing with one key and two children. -->

---

<!-- _class: dark -->

## The rules

In a B-tree of **order m**:

1. A node has at most **m** children.
2. A node with k children has **k − 1** keys, in order.
3. Every node but the root is at least **half full**: ⌈m/2⌉ children or more.
4. The root has at least 2 children, unless it's a leaf.
5. All of the leaves are on the **same level**.

So with m = 4, a node has 1 to 3 keys. With m = 256, it has 127 to 255.

<!-- For a leaf, count the children it would have: keys plus one. Watch out for the word order. Some books use it for the smallest number of children, or for the number of keys. The PowerPoint says Max Keys = 4 in the insert example, but it treats four keys as too many, so that's four children, as here. -->

---

<!-- _class: walk -->

## Which rule does each one break?

![A: one leaf is higher than the others. B: a node with two keys has only two children. C: 45 is in the child for keys below 40.](../images/broken.svg)

Each of these has something wrong, for m = 4.

<!-- A: rule 5. The leaf with 60 is higher than 10 and 30. B: rule 2. Two keys need three children. C isn't one of the numbered rules, it's the search order: 45 is to the left of 40. A search for 45 would go right and miss it. -->

---

## How tall can it get?

Rule 3 keeps every node at least half full, so each level has at least **m/2** times as many nodes.

| Keys | Balanced binary tree | B-tree, m = 256 |
| ---: | ---: | ---: |
| A million | 20 levels | **3** |
| A billion | 30 levels | **4 or 5** |

And the root usually stays in memory, so that's one less read.

<!-- The worst case is 2 children for the root and 128 for everyone else, so the height is at most 1 + log base 128 of (n + 1)/2. For a billion that's 5.1, so 5. If every node were full, 4 levels would do. It's still O(log n), but the base of the log matters when each step costs 10 ms. -->

---

<!-- _class: compact -->

## Searching

```cpp
bool contains(int key) {
    Node *n = root;
    while (true) {
        int i = first position in n->keys that is >= key;
        if (i < n->keys.size() && n->keys[i] == key) return true;
        if (n->leaf()) return false;
        n = n->kids[i];
    }
}
```

`i` is both the place to look for the key and **which child** to follow.

<!-- The comment line is lower_bound in the real code: a binary search inside the node. The whole search is still O(log n) comparisons. What changes is the number of nodes. -->

---

<!-- _class: walk -->

## Search for 70

![A tree with the root 42, 65, three nodes below it, and ten leaves.](../images/find-0.svg)

This tree has 34 keys, and we'll look in only **three** nodes.

<!-- This is the tree in the PowerPoint. Ask the class to say where to go at each step. -->

---

<!-- _class: walk -->

## Start at the root

![Looking in the root, 42 and 65.](../images/find-1.svg)

70 is more than 65, so take the **last** child.

<!-- One read. -->

---

<!-- _class: walk -->

## One level down

![Looking in the node with 72, 80, and 93.](../images/find-2.svg)

70 is less than 72, so take the **first** child.

<!-- Two reads. -->

---

<!-- _class: walk -->

## Found it

![Looking in the leaf with 66 and 70. Found.](../images/find-3.svg)

70 is here. **Three** nodes. A balanced binary tree with this many keys would have 6 levels.

<!-- If it were 69, we'd be in the same leaf, and we'd know it isn't in the tree, because a leaf has nowhere else to go. -->

---

## Your turn

1. In a B-tree of order 5, how many keys can a node have, if it isn't the root?
2. Order 4, three levels. What's the most keys it can hold? The fewest?
3. The tree we just searched follows all of the rules for exactly one order. Which one?
4. Which nodes do you look in to find **57** in that tree?

<!-- 1. 2 to 4. 2. 63: 1 + 4 + 16 nodes, with 3 keys each. The fewest is 7: every node has just 1 key, and there are 1 + 2 + 4 nodes. 3. 6. One leaf has 5 keys, so it's at least 6. Some nodes have only 3 children, so half of m can't be more than 3. 4. The root, then 46 58, then 48 50 51 53 56. It isn't there. -->

---

<!-- _class: dark -->

## What to Remember

- One node is one **disk page**.
- Lots of children means very few **levels**.
- Nodes are at least **half full**, and all leaves are on the **same level**.
- Searching works as in any search tree, with more choices.

Next: how do you add keys and keep all of the leaves level?

<!-- If this is all you have time for, tell them that databases and file systems are built on this. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
