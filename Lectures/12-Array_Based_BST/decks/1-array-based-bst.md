---
marp: true
theme: msu
size: 16:9
paginate: true
title: Binary search trees in an array
description: Trace seven insertions, map keys to indices, and compare space costs.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-array-bst-dark.png)

<!-- _class: title -->

## Binary search trees in an array

How do nodes get crammed into an array?

<!-- Ask what would happen if we simply appended each key. Return to this question when we place 5. -->

---

<!-- _class: split -->

## Where does each child go?

![Seven index positions. The right branch visits indices 1, 3 and 7.](../images/index_tree.svg)

The circles show **array indices**. The root is at index 1.

| Relative    | Index from i |
| ----------- | ------------ |
| Left child  | 2 × i        |
| Right child | 2 × i + 1    |
| Parent      | i / 2        |

Use integer division for the parent. The root has no parent.

<!-- Start at index 1. Go right twice, then work backward from 7. Only calculate the parent when i is greater than 1. A child position can be empty or outside the array. -->

---

<!-- _class: compact -->

## Finding parents and children by index

![The parent of 7 is 3. The children of 5 are 10 and 11.](../images/binary_tree_array_traversing.svg)

**Parent** &nbsp; 7 / 2 = 3 &emsp;&emsp; **Left child** &nbsp; 2 × 5 = 10 &emsp;&emsp; **Right child** &nbsp; 2 × 5 + 1 = 11

<!-- Where did the remainder go in C++? Ask students to confirm that the right child of index 3 leads back to 7. -->

---

## An empty binary search tree (BST)

Insert these keys in order.

### 13, 7, 3, 17, 5, 11, 23

At each node, go left for a smaller key and right for a larger key. Stop at the first empty slot on that path.

![The 12 cells have indices 0 through 11. X reserves index 0.](../images/binary_tree_array_00.svg)

> We reserve index 0. The first key goes at index 1.

<!-- For these distinct keys, every comparison sends us in one direction. Ask what rule we would need for duplicates. We also need a bounds check before accessing a slot. -->

---

<!-- _class: trace -->

## Insert 13 at the root

![The root holds 13.](../images/tree_01.svg)

**Index 1 is empty.**

Store 13 here. Every search starts at the root.

Gold marks the new key. Maroon marks the nodes we visit along the way.

![Index 1 holds the key 13.](../images/binary_tree_array_01.svg)

<!-- The circles now show keys. The array below gives both the key and its position. Ask students to identify each row. -->

---

<!-- _class: trace -->

## Insert 7 as the left child of 13

![7 goes to the left of 13.](../images/tree_02.svg)

| Compare | Move | Next index |
| ------- | ---- | ---------- |
| 7 < 13  | Left | 2 × 1 = 2  |

**Store 7 at index 2.**

Index 2 is the left child of index 1.

![New key 7 at index 2.](../images/binary_tree_array_02.svg)

<!-- Ask which number we doubled. The current index is 1, even though the key is 13. -->

---

<!-- _class: trace -->

## Insert 3 as the left child of 7

![3 goes to the left of 7.](../images/tree_03.svg)

| Compare | Move | Next index |
| ------- | ---- | ---------- |
| 3 < 13  | Left | 2 × 1 = 2  |
| 3 < 7   | Left | 2 × 2 = 4  |

**Store 3 at index 4.**

Index 3 stays open for the right child of 13.

![New key 3 at index 4.](../images/binary_tree_array_03.svg)

<!-- The third key does not have to occupy index 3. Ask who its parent would be there. -->

---

<!-- _class: trace -->

## Insert 17 as the right child of 13

![17 goes to the right of 13.](../images/tree_04.svg)

| Compare | Move  | Next index    |
| ------- | ----- | ------------- |
| 17 > 13 | Right | 2 × 1 + 1 = 3 |

**Store 17 at index 3.**

One comparison brings us to the open slot.

![New key 17 at index 3.](../images/binary_tree_array_04.svg)

<!-- Can we swap the last two insertions and still get this exact tree? -->

---

<!-- _class: pair -->

## What if we insert 17 before 3?

After 13 and 7, insert **17** to the right of 13. It takes index 3.

![17 at index 3. Index 4 is still free.](../images/binary_tree_array_03a.svg)

Now insert **3** to the left of 7. It still takes index 4.

![3 at index 4, with 17 still at index 3.](../images/binary_tree_array_04a.svg)

> The keys enter different subtrees, so swapping these two insertions leaves the tree unchanged.

<!-- Insertion order can change a BST. Here neither key lies on the search path of the other. Return to the original sequence after this comparison. -->

---

<!-- _class: trace -->

## Which index will hold 5?

![Root 13 with children 7 and 17. The left child of 7 is 3.](../images/tree_predict.svg)

**Start at 13.**

Trace each comparison and write down the indices you visit.

Index 5 is free. Can we use it?

![Indices 1 through 4 hold 13, 7, 17 and 3.](../images/binary_tree_array_predict.svg)

<!-- Pause here. Ask for the last comparison before revealing the next slide. -->

---

<!-- _class: trace -->

## Insert 5 as the right child of 3

![5 goes to the right of 3.](../images/tree_05.svg)

| Compare | Move  | Next index    |
| ------- | ----- | ------------- |
| 5 < 13  | Left  | 2 × 1 = 2     |
| 5 < 7   | Left  | 2 × 2 = 4     |
| 5 > 3   | Right | 2 × 4 + 1 = 9 |

**Store 5 at index 9.**

Index 5 belongs to the right child of 7.

![New key 5 at index 9.](../images/binary_tree_array_05.svg)

<!-- This answers the opening question. A key below 7 cannot go in the right subtree of 7. -->

---

<!-- _class: trace -->

## Insert 11 as the right child of 7

![11 goes to the right of 7.](../images/tree_06.svg)

| Compare | Move  | Next index    |
| ------- | ----- | ------------- |
| 11 < 13 | Left  | 2 × 1 = 2     |
| 11 > 7  | Right | 2 × 2 + 1 = 5 |

**Store 11 at index 5.**

Index 5 holds 11. The key 5 is at index 9.

![New key 11 at index 5.](../images/binary_tree_array_06.svg)

<!-- Have students locate the key 5, then locate the key at index 5. -->

---

<!-- _class: trace -->

## Insert 23 as the right child of 17

![23 goes to the right of 17.](../images/tree_07.svg)

| Compare | Move  | Next index    |
| ------- | ----- | ------------- |
| 23 > 13 | Right | 2 × 1 + 1 = 3 |
| 23 > 17 | Right | 2 × 3 + 1 = 7 |

**Store 23 at index 7.**

Index 6 stays open for a left child of 17.

![New key 23 at index 7.](../images/binary_tree_array_07.svg)

<!-- Which distinct integer keys could go at index 6? They must be greater than 13 and less than 17. -->

---

<!-- _class: trace -->

## Seven keys leave two gaps before index 9

![Final BST rooted at 13. Nodes 17 and 3 have only a right child.](../images/tree_08.svg)

**Why are 6 and 8 empty?**

17 has no left child at index 6.  
3 has no left child at index 8.

**Inorder traversal**

3, 5, 7, 11, 13, 17, 23

![Occupied indices are 1, 2, 3, 4, 5, 7 and 9.](../images/binary_tree_array_08.svg)

<!-- Contrast reading occupied array slots in order with visiting left subtree, node, right subtree. Why would moving 5 into index 6 break the tree? -->

---

## The same seven keys can reach index 7 or 127

Compare two insertion orders in a BST that never rebalances.

| Tree shape  | Insertion order         | Occupied indices         | Last index |
| ----------- | ----------------------- | ------------------------ | ---------- |
| Complete    | 11, 5, 17, 3, 7, 13, 23 | 1, 2, 3, 4, 5, 6, 7      | **7**      |
| Right chain | 3, 5, 7, 11, 13, 17, 23 | 1, 3, 7, 15, 31, 63, 127 | **127**    |

In increasing order, every key goes right. Each step takes us to 2 × i + 1.

> With index 0 reserved, the chain needs an array of 128 cells for seven keys.

<!-- Imagine an array that can grow. Sketch the first three keys of each order. A right chain of n keys reaches index 2 raised to the power n, minus 1. -->

---

<!-- _class: split -->

## When does an array fit the tree?

![Complete max-heap with 23 above 13 and 17. Its leaves are 3, 11, 5 and 7.](../images/max_heap.svg)

### Binary heaps

A heap fills each level from left to right. In this max-heap every parent is at least as large as each child. Seven keys fit at indices 1 through 7.

### Binary search trees

A fixed, nearly complete BST can fit well in an array. If insertions leave large gaps, linked nodes can save space.

<!-- Ask why 17 can be to the right of 23 in a max-heap. Heapsort keeps the active heap complete as it moves each maximum into a sorted suffix. Tournament and segment trees also have predictable shapes. Fenwick trees use different index arithmetic. -->

---

<!-- _class: trace -->

## Can we insert 19 into this array?

![The right branch from 13 visits 17 and 23.](../images/tree_08.svg)

**Four slots are empty.**

Which nodes would you visit before placing 19?

What index would you need?

![Slots 6, 8, 10 and 11 are free.](../images/binary_tree_array_08.svg)

<!-- Ask the class to write the visited keys and indices in separate rows. If someone suggests index 6, ask which subtree it belongs to. -->

---

<!-- _class: trace -->

## 19 needs index 14, but the array ends at 11

![The search for 19 visits 13, 17 and 23.](../images/tree_limit.svg)

| Compare | Move  | Next index    |
| ------- | ----- | ------------- |
| 19 > 13 | Right | 2 × 1 + 1 = 3 |
| 19 > 17 | Right | 2 × 3 + 1 = 7 |
| 19 < 23 | Left  | 2 × 7 = 14    |

**Check bounds before access.**

Use at least 15 cells to store 19 as the left child of 23, or reject the insertion.

![The path visits indices 1, 3 and 7. Index 14 is outside the array.](../images/binary_tree_array_limit.svg)

<!-- No gold cell appears because no insertion took place. In C++, check the index against the container size before reading or writing. Ask why a heap avoids these gaps. -->

---

<!-- _class: dark -->

## What to Remember

- With the root at index 1, the children of i are at **2i** and **2i + 1**.
- The parent of i is at **i / 2**, using integer division.
- Gaps in the tree are **empty slots** in the array. A chain of 7 keys needs index 127.
- Check the **bounds** before you read or write.

Next: **binary heaps**, a tree with no gaps.

<!-- Seven keys fit in indices 1 to 7 when the tree is full. The same seven keys in a chain of right children reach index 127. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
