<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L12-Array_Based_BST
name: L12-Array_Based_BST
title: Binary search trees in an array
description: Trace seven insertions and compare the space costs of different tree
  shapes.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# Binary search trees in an array

[Lecture PDF](./decks/1-array-based-bst.pdf) · [Marp source](./decks/1-array-based-bst.md) · [HTML deck for local playback](./decks/1-array-based-bst.html)

Why does the fifth key land at index 9? To answer that, keep track of **what a node stores** and **where the node lives**. The key determines which branch to take. The current array index determines where that branch leads.

## Finding the next index

Our array has 12 cells numbered 0 through 11. We mark index 0 with an X and put the root at index 1. At a node with index `i`, use these calculations.

| Relative | C++ expression | Example |
|---|---|---|
| Left child | `2 * i` | Index 5 has left child position 10. |
| Right child | `2 * i + 1` | Index 5 has right child position 11. |
| Parent, when `i > 1` | `i / 2` | Integer division gives `7 / 2 == 3`. |

![Parent and child positions in a one-based array](./images/binary_tree_array_traversing.svg)

A calculated position might be empty or outside the array. Check bounds before reading or writing. The root has no parent.

## Build the tree

Insert **13, 7, 3, 17, 5, 11, 23**, in that order. For these distinct keys, go left for a smaller key and right for a larger key. Stop at the first empty position on that path. Maroon marks the search path and gold marks the new key.

![Empty array with index 0 reserved](./images/binary_tree_array_00.svg)

### 1. Insert 13

The root position is empty. Store 13 at index 1.

![13 at index 1](./images/binary_tree_array_01.svg)

### 2. Insert 7

Since 7 is smaller than 13, go left to `2 * 1 = 2`.

![7 at index 2](./images/binary_tree_array_02.svg)

### 3. Insert 3

Go left at 13, then left at 7. That takes us to `2 * 2 = 4`. Index 3 stays open for the right child of 13.

![3 at index 4](./images/binary_tree_array_03.svg)

### 4. Insert 17

Go right at 13 to reach `2 * 1 + 1 = 3`.

![17 at index 3](./images/binary_tree_array_04.svg)

<details>
<summary>Would swapping the insertions of 3 and 17 change the result?</summary>

Insert 17 first. It goes into the right subtree.

![Alternate order with 17 at index 3](./images/binary_tree_array_03a.svg)

Now insert 3. It goes into the left subtree. The two search paths separate at the root, so swapping this pair leaves the tree unchanged.

![Alternate order with 3 at index 4](./images/binary_tree_array_04a.svg)

</details>

### 5. Insert 5

Index 5 is free. Why can't we put 5 there?

| Comparison | Branch | Next index |
|---|---|---|
| 5 < 13 | Left | `2 * 1 = 2` |
| 5 < 7 | Left | `2 * 2 = 4` |
| 5 > 3 | Right | `2 * 4 + 1 = 9` |

Index 5 belongs to the right child of 7, which must hold a key greater than 7. The key 5 belongs to the right of 3 at index 9.

![5 at index 9](./images/binary_tree_array_05.svg)

### 6. Insert 11

Go left at 13 and right at 7. The result is `2 * 2 + 1 = 5`. The key at index 5 is 11.

![11 at index 5](./images/binary_tree_array_06.svg)

### 7. Insert 23

Go right at 13 and right at 17. The result is `2 * 3 + 1 = 7`.

![23 at index 7](./images/binary_tree_array_07.svg)

## Read the result

![Tree rooted at 13 with 7 and 17 as its children](./images/tree_08.svg)

![Final array with gaps at 6 and 8](./images/binary_tree_array_08.svg)

| Reading order | Keys |
|---|---|
| Array order, skipping empty slots | 13, 7, 17, 3, 11, 23, 5 |
| Inorder traversal, visiting left subtree, node, then right subtree | 3, 5, 7, 11, 13, 17, 23 |

Moving 5 to index 6 would change its parent to 17 and place it in the right subtree of 13. That would violate the BST ordering rule.

## How tree shape affects memory

| Insertion order without rebalancing | Occupied indices | Minimum array length including index 0 |
|---|---|---|
| 11, 5, 17, 3, 7, 13, 23 | 1, 2, 3, 4, 5, 6, 7 | 8 |
| 13, 7, 3, 17, 5, 11, 23 | 1, 2, 3, 4, 5, 7, 9 | 10 |
| 3, 5, 7, 11, 13, 17, 23 | 1, 3, 7, 15, 31, 63, 127 | 128 |

The increasing sequence makes a chain of right children. Each new index is twice the previous one plus one. A chain of $n$ rightward nodes reaches index $2^n-1$.

A **binary heap** keeps a complete shape. It fills every level before starting the next and fills the last level from left to right. With one-based indexing, the active heap in heapsort occupies consecutive positions. A max-heap requires each parent to be at least as large as each child. A BST requires smaller keys in the left subtree and larger keys in the right for distinct keys.

![Max-heap using the same seven keys](./images/max_heap.svg)

A static, nearly complete BST or a tree with a small, fixed depth may also fit well in an array. Linked nodes avoid allocating large runs of empty cells in sparse trees. Tournament trees and segment trees often use arrays because their shapes are predictable. Fenwick trees support prefix sums with a different index calculation.

## Try it

Four slots remain open in our 12-cell example. Can you insert 19?

<details>
<summary>Check your path</summary>

Go right at 13, right at 17, and left at 23. The indices are 1, 3, 7, then 14. The last legal index is 11. Grow the array to at least 15 cells or reject the insertion before accessing that position.

</details>

## Rebuilding this lecture

Open this folder in VS Code with the Marp extension. With Node.js, npm and a local browser installed, run `npm ci` once, then `npm run build`. Use `npm run html` to create only the portable HTML. Presenter notes appear in the Markdown and HTML. The PDF omits the notes.

The handout and slides use the same editable SVGs. To change them consistently, edit [the diagram generator](tools/figures.mjs) and run `npm run figures` before rebuilding. Regeneration replaces the generated SVGs, including any hand edits you made to them.
