# W06 — Trees, Heaps & Heap Sort: Answers

|                 |      |
| :-------------- | :--- |
| **Name**        |      |
| **GitHub user** |      |
| **Date**        |      |

**How to use this file**

1. Copy this file into your course repo as `Worksheets/W06/W06-Answers.md`.
2. Replace every `...` with your answer. Leave the questions and headings alone so your answers are easy to find.
3. Put code answers inside the ` ```cpp ` blocks.
4. Run `git add`, `git commit`, and `git push` by **11:59 p.m. Monday, March 8**. Work that isn't pushed isn't turned in.

---

## Part 1 — Binary Trees

### Question 1 — The parts of a tree

1. Root: ... · Leaves: ... · Height: ... · Parent of R: ... · Nodes in the subtree rooted at C: ...
2. Nodes with exactly one child: ... · Null pointers: ...
3. Why n nodes always have n + 1 null pointers: ...
4. Most nodes with height 6: ... · Shortest height that can hold 1,000 nodes: ...

### Question 2 — Four traversals

| Traversal | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Preorder | ... | ... | ... | ... | ... | ... | ... | ... | ... |
| Inorder | ... | ... | ... | ... | ... | ... | ... | ... | ... |
| Postorder | ... | ... | ... | ... | ... | ... | ... | ... | ... |
| Level order | ... | ... | ... | ... | ... | ... | ... | ... | ... |

1. The queue right after T is visited and its children are added: ...

### Question 3 — Work backward

Draw the tree with text, or put a photo of your drawing in the folder and link it here.

```text

```

1. Postorder: ...
2. Could you draw it from the preorder alone? The smallest example: ...

### Question 4 — Write It: recursion on a tree

```cpp
int height(Node<T> *node) {

}

int countLeaves(Node<T> *node) {

}
```

1. For Question 1's tree: `height` ... · `countLeaves` ...
2. The traversal `height` is like: ... · Big-O of both functions: ...
3. The order to delete every node, and what goes wrong with preorder: ...

---

## Part 2 — Trees in an Array

### Question 5 — Index arithmetic

| Node at index | Parent | Left child | Right child | Level (root = 1) |
| :-- | :-: | :-: | :-: | :-: |
| 5 | ... | ... | ... | ... |
| 12 | ... | ... | ... | ... |
| 31 | ... | ... | ... | ... |

1. The last index with a child: ... · Leaves: ...
2. What goes wrong at the first node, and the right formulas: ...

### Question 6 — Gaps

Insert `20 10 30 25 40 27`. Leave empty slots blank.

| index | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| key | X |     |     |     |     |     |     |     |     |     |     |     |     |     |

1. Slots wasted: ...
2. For 1, 2, 3, …, 10: index of 10 ... · size of the array ...
3. When an array is the better choice: ...

### Question 7 — Three ideas, one tree

1. You get: ... · That traversal is: ...
2. The traversal that gives sorted order, and why it works only for a search tree: ...

---

## Part 3 — Binary Heaps

### Question 8 — Is it a min-heap?

| Array, from index 1 | y / n | Parent and child that break the rule |
| :-- | :-: | :-: |
| 2 5 3 9 6 4 | ... | ... |
| 1 7 2 9 8 6 3 | ... | ... |
| 3 6 4 8 5 7 | ... | ... |
| 4 4 9 4 10 9 | ... | ... |

1. Indices that could hold the second smallest: ... · With 10 items, the largest: ...
2. Why finding 42 is O(n): ...

### Question 9 — `push`

Leave empty slots blank.

| push | 1 | 2 | 3 | 4 | 5 | 6 | Swaps |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| 8 | 8 |  |  |  |  |  | 0 |
| 5 |  |  |  |  |  |  | ... |
| 9 |  |  |  |  |  |  | ... |
| 3 |  |  |  |  |  |  | ... |
| 6 |  |  |  |  |  |  | ... |
| 2 |  |  |  |  |  |  | ... |

1. The most swaps one `push` could make with 1,000,000 items, and how you know: ...

### Question 10 — `extract_min`

| Returns | 1 | 2 | 3 | 4 | 5 | Swaps |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: |
| ... |  |  |  |  |  | ... |
| ... |  |  |  |  |  | ... |
| ... |  |  |  |  |  | ... |

1. Why the last item moves to the root: ...

### Question 11 — Find the bug

**The array afterward, and the parent and child that break the rule:** ...

1. What happens without `child + 1 <= size`: ...

### Question 12 — Build a heap

| i | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | Swaps |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| start | 15 | 11 | 7 | 9 | 12 | 3 | 8 | 2 | 5 | – |
| 4 | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... |
| 3 | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... |
| 2 | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... |
| 1 | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... |

1. Why it starts at size / 2: ...
2. Total swaps: ... · Can both arrays be right? Why? ...
3. Why the calls go from the last parent up to the root: ...

### Question 13 — Why O(n)?

| Nodes on this level | Most levels each could fall | Most swaps for the level |
| :-- | :-: | :-: |
| 1 (the root) | 3 | 3 |
| 2 | ... | ... |
| 4 | ... | ... |
| 8 (the leaves) | ... | ... |

1. Total: ... · Is the classmate's statement true? Is it the best one? ...
2. Which number of swaps is Floyd's, and how you can tell: ...

---

## Part 4 — Heap Sort and Priority Queues

### Question 14 — Trace heap sort

Sort `4 9 2 7 5 8`. Put **bold** on the items in the sorted part.

| After… | 1 | 2 | 3 | 4 | 5 | 6 |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: |
| building the heap | ... | ... | ... | ... | ... | ... |
| 1st swap | ... | ... | ... | ... | ... | ... |
| 2nd swap | ... | ... | ... | ... | ... | ... |
| 3rd swap | ... | ... | ... | ... | ... | ... |
| 4th swap | ... | ... | ... | ... | ... | ... |
| 5th swap | ... | ... | ... | ... | ... | ... |

1. Why a max-heap, and what a min-heap would give you: ...

### Question 15 — Side by side

| Sort | Average | Worst | Needs a second array? (y / n) | Stable? (y / n) |
| :-- | :-: | :-: | :-: | :-: |
| Merge (W05) | ... | ... | ... | ... |
| Quick (W05) | ... | ... | ... | ... |
| Heap | ... | ... | ... | ... |

1. What heap sort has that neither of the others does: ...

### Question 16 — Three ways to make a priority queue

| Stored as | Add an item | Read the smallest | Remove the smallest |
| :-- | :-: | :-: | :-: |
| Unsorted array | ... | ... | ... |
| Sorted linked list | ... | ... | ... |
| Binary min-heap | ... | ... | ... |

1. Adding n items and then removing all n: unsorted array ... · sorted linked list ... · binary min-heap ...

### Question 17 — Write It: check a heap

```cpp
bool isMinHeap(const vector<int> &heap) {

}
```

### Question 18 — The top k

1. The 3 scores left: ... · At the root: ...
2. Why a min-heap: ...
3. Time: ... · Memory: ...
