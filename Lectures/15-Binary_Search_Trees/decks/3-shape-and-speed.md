---
marp: true
theme: msu
size: 16:9
paginate: true
title: Shape and speed
description: The same values can make a tree that is quick, or one that is as slow as a list.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-bst-header-dark.png)

# Shape and speed

Binary search trees, part 3 of 3

<!-- Last of three decks. It opens Wednesday, March 10, on why balance matters, and leads into AVL rotations. It follows Parts 3 and 4 of the README. It's short, so that there's time to start lecture 16. -->

---

<!-- _class: walk -->

## Same values, different trees

![One tree has height 3, and the other is a chain with height 7.](../images/two-shapes.svg)

Finding 7 takes **3** nodes on the left, and **7** on the right. Only the **order** of the inserts is different.

<!-- In sorted order, each value is the largest so far, so it always goes right. Ask what happens if you insert 7 6 5 4 3 2 1. It's a chain to the left. -->

---

## Everything depends on the height

| Operation            | In general | Balanced     | Chain     |
| -------------------- | ---------- | ------------ | --------- |
| Find, insert, delete | O(h)       | **O(log n)** | O(n)      |
| Any traversal        | O(n)       | O(n)         | O(n)      |
| Build from n values  |            | O(n log n)   | **O(n²)** |

A chain is a linked list with an extra pointer in every node.

<!-- Building a chain: the last insert walks past n - 1 nodes, the one before it n - 2, and so on. That's about n squared over 2. -->

---

<!-- _class: walk -->

## What about a random order?

![31 values inserted in a shuffled order. The tree has height 9.](../images/random.svg)

This tree has height **9**. The best possible is 5, and the worst is 31.

<!-- The first value matters the most. It was 24 here, so the left side got 23 values and the right side only 7. -->

---

<!-- _class: compact -->

## Random is usually fine

|  Values | Shortest | Shuffled |      Sorted |
| ------: | -------: | -------: | ----------: |
|   1,000 |       10 |       22 |       1,000 |
|  10,000 |       14 |       32 |      10,000 |
| 100,000 |       17 |   **41** | **100,000** |

Those are heights. Each shuffled number is the average of 20 trees.

A shuffled tree is about twice as tall as it has to be. It's still **O(log n)**.

<!-- From make shapes. In the shuffled tree with 100,000 values, a search looks at 21 nodes on average. Of the 5,040 orders for 1 to 7, 80 give the perfect tree and 64 give a chain. -->

---

## But real data is often sorted

- Student ID numbers, from a report
- Log entries, by time
- A word list, from A to Z
- Anything you **saved with an inorder traversal**

Sorted 5,000 dictionary words give a tree with height **5,000**. The same words in another order give **17**.

> The worst case isn't rare. Many files are sorted before you ever see them.

<!-- From Part 4 of main.cpp. The last item in the list surprises people: write a tree to a file in sorted order, read it back in, and you get a chain. Save in preorder instead, and you get the same tree back. -->

---

<!-- _class: walk -->

## What order makes a short tree?

![The sorted values 1 to 15. Insert 8 first, then 4 and 12, then 2, 6, 10, and 14.](../images/middle.svg)

Insert the **middle** value first. Then the middle of each half, and so on. It's a binary search, turned into a tree.

<!-- Gold goes in first, then pink, then blue, then white. The dictionary file is like this. Its first word is lincrusta, which is exactly the middle one of the 128,325 sorted words. -->

---

## A real dictionary

`dictionary_balanced.txt` has **128,325** words, and the tree has height **17**.

| Search for                   | Nodes visited |
| ---------------------------- | ------------: |
| duck                         |            16 |
| zebra                        |            16 |
| duckzilla, which isn't there |            17 |

Could it be shorter? 16 levels hold only 65,535 words. So **17** is the best you can do.

<!-- Run make run and look at Part 4. In an unsorted list, finding out that a word isn't there takes 128,325 compares. -->

---

<!-- _class: compact -->

## How does it compare?

|                | Find            | Insert          | In order? |
| -------------- | --------------- | --------------- | --------- |
| Unsorted array | O(n)            | O(1)            | No        |
| Sorted array   | O(log n)        | O(n)            | Yes       |
| BST, balanced  | O(log n)        | O(log n)        | **Yes**   |
| BST, chain     | O(n)            | O(n)            | Yes       |
| Hash table     | O(1) on average | O(1) on average | No        |

If you only look things up, a hash table is quicker. A tree also gives you the smallest, the largest, the next one, and everything **between** two values.

<!-- The hash table is lecture 20. For the unsorted array, insert means adding to the end, without checking for duplicates. -->

---

<!-- _class: walk -->

## What if the tree could fix itself?

![10, 20, 30 is a chain. After a rotation, 20 is at the top.](../images/rotate.svg)

We can't choose the order that data arrives in. But we can **change the shape** as we go, and still follow the rule.

<!-- This is a rotation. Inorder is 10, 20, 30 before and after. AVL trees, lecture 16, and red-black trees, lecture 17, both do this. std::set and std::map are usually red-black trees. -->

---
<!-- _class: dark -->

## Your turn

1. What's the smallest height for 100 values? What's the largest?
2. Give an order for 1 to 7 that makes a tree with height 3, but doesn't start 4, 2, 6.
3. You insert 1 to 1,000 in order. About how many nodes do you visit in all?
4. Does 5, 2, 8, 1, 9, 3 make the same tree as 5, 8, 2, 9, 3, 1?

<!-- 1. 7, because 6 levels hold only 63. The largest is 100. 2. 4 has to be first, and 2 and 6 have to come before their children. For example, 4 6 2 7 5 3 1, or 4 2 1 3 6 5 7. 3. About half a million: 0 + 1 + ... + 999 = 499,500. 4. Yes. Each value goes in after the values above it, so the paths are the same. -->

---

<!-- _class: dark -->

## What to Remember

- The cost is the **height**, and the height depends on the **insertion order**.
- Shuffled: about **twice** the shortest. Sorted: a **chain**.
- Real data is often sorted.
- A tree keeps things in order. A hash table doesn't.

Next: **AVL trees**, which keep themselves short.

<!-- Go straight on to lecture 16 if there's time. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
