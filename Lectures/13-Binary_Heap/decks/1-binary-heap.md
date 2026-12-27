---
marp: true
theme: msu
size: 16:9
paginate: true
title: Binary heaps and priority queues
description: Represent a complete tree in an array; trace insertion, removal, and Floyd's O(n) build-heap algorithm.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-binary-heap-dark.png)

<!-- _class: title -->

## Binary heaps and priority queues

How can an array always reveal the next smallest item quickly?

<!-- Open with a familiar task: a hospital triage queue, a game event queue, or Dijkstra's next frontier vertex. A heap does not keep every item sorted; it makes one extreme item easy to find. -->

---

## A priority queue answers one question repeatedly

> Which waiting item has the highest priority right now?

| Operation       | Meaning in a min-priority queue         |
| --------------- | --------------------------------------- |
| `push(x)`       | Add a new item with priority `x`        |
| `top()`         | Read the smallest priority              |
| `extract_min()` | Remove and return the smallest priority |
| `empty()`       | Check whether an item is available      |

An emergency room, event simulator, shortest-path algorithm, and scheduler all need this pattern.

<!-- Contrast FIFO queues with priority queues. If priorities tie, a basic binary heap does not promise first-in-first-out order. -->

---

## Min-heaps and max-heaps differ only in direction

| Heap type    | Rule at every parent | Root stores   |
| ------------ | -------------------- | ------------- |
| **Min-heap** | parent ≤ each child  | smallest item |
| **Max-heap** | parent ≥ each child  | largest item  |

This deck uses a **min-heap**. Reverse the comparisons to make a max-heap.

> Heap order is local: a parent is ordered with its children, not with every node below it.

<!-- Ask whether siblings must be ordered. They do not. Also ask why a min-heap cannot support a fast search for an arbitrary value: values below either child may be larger. -->

---

<!-- _class: figure -->

## A binary heap has two invariants

Every level is filled from left to right. In a min-heap, each parent is no larger than either child.

![A complete min-heap packed into a one-based array.](../images/heap-overview.svg)

<!-- The diagram is a min-heap. Check that each parent is no larger than its children: 4 with 7 and 6, 7 with 12 and 9, and 6 with 10. The shape rule makes an array representation compact. -->

---

## One-based indexing makes tree navigation arithmetic

Reserve array position 0. For a node at index **i**:

| Relationship | Array index |
| ------------ | ----------: |
| Parent       |     `i / 2` |
| Left child   |     `2 × i` |
| Right child  | `2 × i + 1` |

Use integer division for the parent. A node has a child only when that computed index is at most `size`.

> With zero-based indexing, the formulas become parent `(i − 1) / 2`, left `2i + 1`, and right `2i + 2`.

<!-- Have students calculate the parent and children of index 11 in both conventions. Choose one convention and keep it consistent throughout an implementation. -->

---

<!-- _class: figure -->

## Heap order is not a sorted array

The root is the smallest item. Reading array positions from left to right does **not** produce sorted order.

![Only each parent-child relationship must satisfy the heap rule.](../images/heap-order.svg)

<!-- Ask whether 7 must come before 6, or 12 before 9, because of where they sit. The answer is no: siblings have no order. To list every item in order, repeatedly extract the minimum or use a different structure. -->

---

## Why use a heap instead of a list?

| Representation              |       Insert | Read min |  Extract min |
| --------------------------- | -----------: | -------: | -----------: |
| Unsorted array or list      |         O(1) |     O(n) |         O(n) |
| Sorted array or linked list |         O(n) |     O(1) |         O(1) |
| **Binary min-heap**         | **O(log n)** | **O(1)** | **O(log n)** |

The heap avoids paying the full sorting cost on every insertion or every removal.

<!-- The linked-list row assumes the head contains the minimum. An array removal from the front can also cost O(n) because elements shift. -->

---

<!-- _class: figure -->

## Insert starts at the next open position

Append the new value at `heap[++size]`. Then compare it with its parent and swap while it is smaller.

![Insert 5 and bubble it upward.](../images/bubble-up.svg)

<!-- Point out that this first frame deliberately violates min-heap order: 5 is beneath 6. We have preserved shape but not order. -->

---

## Bubble up follows one ancestor path

Compare 5 with its parent 6. Since 5 is smaller, swap them.

Compare 5 with its new parent 4. Since 4 is smaller, stop.

Each swap moves the new item one level closer to the root. Stop at the root or when the parent is no larger.

<!-- Each swap moves the new item one level closer to the root. Stop at the root or when the parent is no larger. -->

---

## `push` repairs only the path that changed

```cpp
void push(int value) {
    heap[++size] = value;
    int i = size;
    while (i > 1 && heap[i] < heap[i / 2]) {
        std::swap(heap[i], heap[i / 2]);
        i /= 2;
    }
}
```

At most one comparison-and-swap sequence runs per level, so `push` costs **O(log n)**.

<!-- The tree height is floor(log2 n). Equal priorities stop in this version; a different tie rule is possible. -->

---

## Removing the root creates one possible violation

1. Save `heap[1]`, the minimum.
2. Move the final array item to the root and decrement `size`.
3. **Bubble down** that replacement until heap order is restored.

The moved item can only be out of order along a single downward path.

> Never leave a hole at the root: the shape invariant would be broken.

<!-- The final item is chosen because it is the rightmost item on the deepest level. Moving it preserves completeness. -->

---

<!-- _class: figure -->

## Bubble down chooses the smaller child

For a min-heap, compare the current item with **both** children. Swap with the smaller child only if that child is smaller.

![After removing 4, bubble the replacement 10 down.](../images/bubble-down.svg)

<!-- Ask which value will be at the root after the first swap. Stress that the parent must be no larger than both children, so the smaller child is the safe destination. -->

---

## Continue down until the local rule holds

First, 10 swaps with 5, the smaller of 5 and 7.

At the next level, compare 10 with its children 12 and 9. Swap with 9.

Now 10 has no children, so stop. In general, continue only while at least one child is smaller than the current item.

The figure highlights the moved item in gold. It follows one path from root to leaf.

<!-- Read the children from the diagram on the previous slide, and pause before the final state. The essential rule is to stop when no child is smaller or there is no child. -->

---

## The final state is a valid min-heap again

Every untouched subtree was already a heap. Bubble-down repairs exactly the path traversed by the replacement item.

`extract_min()` returns the saved old root and costs **O(log n)**.

<!-- The diagram uses 10 as the replacement. Have students verify every parent-child pair, not just the root. -->

---

## A reliable `bubble_down` implementation

```cpp
void bubble_down(int i) {
    while (2 * i <= size) {             // while a left child exists
        int child = 2 * i;
        if (child + 1 <= size && heap[child + 1] < heap[child])
            ++child;                    // choose the smaller child
        if (heap[i] <= heap[child]) break;
        std::swap(heap[i], heap[child]);
        i = child;
    }
}
```

`heap_starter.cpp` is incomplete: its `BubbleDown` needs this child-based logic, and `Extract` still needs empty-heap handling and a return value.

<!-- This is an important code-review slide. The existing method compares a node to its parent, which is bubble-up logic in the wrong direction. -->

---

## Build a heap from many values: do not insert one by one

Suppose the array already contains unsorted values.

| Strategy                         |       Work |
| -------------------------------- | ---------: |
| Call `push` n times              | O(n log n) |
| **Floyd's bottom-up build-heap** |   **O(n)** |

Floyd’s algorithm begins at the last parent, index `size / 2`, and bubbles each parent down while moving backward to the root.

<!-- Leaves start at floor(n/2)+1 in a one-based array, so they already satisfy heap order by themselves. No need to process them. -->

---

<!-- _class: figure -->

## Floyd's algorithm repairs subtrees from the bottom up

With 10 items, the last parent is at `10 / 2 = 5`. Indexes 6 to 10 are leaves, so each one is already a heap (blue). White nodes still need a check.

![The unsorted array 9, 12, 6, 5, 10, 8, 3, 14, 11, 4 drawn as a tree. Indexes 6 to 10 are leaves.](../images/floyd-build.svg)

<!-- We will visit indexes 5, 4, 3, 2, 1. Ask why that order works: by the time a parent is visited, both of its child subtrees are already heaps. Ask students to find the parents that break the rule now: 9 (above 6), 12 (above 5 and 10), 6 (above 3), and 10 (above 4). Only 5 is fine. -->

---

<!-- _class: figure -->

## i = 5: one child, one swap

Index 5 has only a left child, at index 10. Since 4 is smaller than 10, swap them.

![Compare 10 with 4, and swap. The array becomes 9, 12, 6, 5, 4, 8, 3, 14, 11, 10.](../images/floyd-1.svg)

<!-- Gold is the value being bubbled down, and pink marks its children. The thick line is the swap. Index 5 has no right child because 2 * 5 + 1 = 11 is past size. This is what the child + 1 <= size test in bubble_down is for. -->

---

<!-- _class: figure -->

## i = 4: nothing to do

5 is no larger than either child, so it stays. Checking still takes two comparisons.

![Compare 5 with 14 and 11. No swap. The array stays 9, 12, 6, 5, 4, 8, 3, 14, 11, 10.](../images/floyd-2.svg)

<!-- One comparison finds the smaller child, 11. The other compares it with 5. -->

---

<!-- _class: figure -->

## i = 3: pick the smaller child

Both 8 and 3 are children of 6. The smaller one is 3, so swap with 3.

![Compare 6 with 8 and 3, and swap with 3. The array becomes 9, 12, 3, 5, 4, 8, 6, 14, 11, 10.](../images/floyd-3.svg)

<!-- Now every subtree in the bottom two levels is a heap. Next we go up a level, so a value can fall two levels. -->

---

<!-- _class: figure -->

## i = 2: the first swap

4 is smaller than 5, so 12 swaps with 4. Now 12 has a new child, so we aren't done.

![Compare 12 with 5 and 4, and swap with 4. The array becomes 9, 4, 3, 5, 12, 8, 6, 14, 11, 10.](../images/floyd-4.svg)

<!-- Ask what would happen if we swapped with 5 instead: 5 would be above 4, which breaks the rule. -->

---

<!-- _class: figure -->

## i = 2, again: keep bubbling down

At index 5, 12 is still larger than its child 10. Swap again, and now 12 is a leaf.

![Compare 12 with 10, and swap. The array becomes 9, 4, 3, 5, 10, 8, 6, 14, 11, 12.](../images/floyd-5.svg)

<!-- This is still the same call, bubble_down(2). A common mistake is to stop after one swap. The subtree at 5 was a heap, then the 12 broke it, and bubble_down fixes it on the way down. -->

---

<!-- _class: figure -->

## i = 1: the root is last

Both subtrees are heaps, so only the root can be wrong. Swap 9 with 3, the smaller child.

![Compare 9 with 4 and 3, and swap with 3. The array becomes 3, 4, 9, 5, 10, 8, 6, 14, 11, 12.](../images/floyd-6.svg)

<!-- The minimum is now at the root. The left side is not touched from here on. -->

---

<!-- _class: figure -->

## i = 1, again: finish the job

9 is larger than both 8 and 6. Swap with 6. Now 9 is a leaf, so we stop.

![Compare 9 with 8 and 6, and swap with 6. The array becomes 3, 4, 6, 5, 10, 8, 9, 14, 11, 12.](../images/floyd-7.svg)

<!-- The loop ends here, because i = 0 is not a node. -->

---

<!-- _class: figure -->

## The whole array is a min-heap

Every parent is no larger than its children. The array still isn't sorted: 6 comes before 5.

![The finished heap: 3, 4, 6, 5, 10, 8, 9, 14, 11, 12.](../images/floyd-done.svg)

<!-- Have students check all nine parent-child edges: 3-4, 3-6, 4-5, 4-10, 6-8, 6-9, 5-14, 5-11, 10-12. -->

---

## Count the work

| Index | Value | Levels it could fall | Swaps |
| ----: | ----: | -------------------: | ----: |
|     5 |    10 |                    1 |     1 |
|     4 |     5 |                    1 |     0 |
|     3 |     6 |                    1 |     1 |
|     2 |    12 |                    2 |     2 |
|     1 |     9 |                    3 |     2 |

That's **6** swaps in all, out of at most 8. Pushing the same values one at a time takes **9**.

<!-- Five of the ten nodes are leaves, and cost nothing. Only the root could fall three levels. Pushing one at a time gives a different heap, 3, 4, 5, 11, 6, 9, 8, 14, 12, 10, which is also valid. With only 10 values the difference is small. For 1,000,000 values in descending order, this same code makes 999,988 swaps with make_heap, and 17,951,445 with push. -->

---

## Floyd's algorithm in one-based C++

```cpp
void make_heap() {
    for (int i = size / 2; i >= 1; --i)
        bubble_down(i);
}
```

The loop includes every parent and skips the leaves. It relies on the same `bubble_down` used by `extract_min()`.

> In a zero-based array, start at `n / 2 - 1` and finish at index 0.

<!-- Ask students to convert this loop to zero-based indexing. Do not use an unsigned loop index with i >= 0; it would never terminate. -->

---

## Why bottom-up construction is O(n)

Most nodes are near the leaves and can move only a short distance.

| Distance a node can fall | Approximate number of nodes |
| -----------------------: | --------------------------: |
|                 0 levels |                       n / 2 |
|                  1 level |                       n / 4 |
|                 2 levels |                       n / 8 |
|                 k levels |         at most n / 2^(k+1) |

The total is bounded by `n/4 + 2n/8 + 3n/16 + …`, which is less than **n**.

<!-- This is the reason “each heapify can be O(log n)” does not imply the entire loop is O(n log n). The expensive calls are rare. -->

---

## Your turn: build a heap

Use Floyd's algorithm on this array, with one-based indices:

`[ _, 9, 4, 6, 12, 7, 10 ]`

1. Which index do you start at?
2. Which calls to `bubble_down` make no swaps?
3. What does the final array look like?

<!-- 1. Index 3, because 6 / 2 = 3. 2. i = 3 (6 is below 10) and i = 2 (4 is below 12 and 7). 3. At i = 1, 9 swaps with 4, and then with 7. The result is [_, 4, 7, 6, 12, 9, 10]. That is the heap used in "Trace it yourself" near the end, so students can check their answer there. -->

---

<!-- _class: figure -->

## Heap sort repeatedly moves the extreme item to the end

1. Build a **max-heap** from the array in O(n).
2. Swap the root (largest item) with the final active position.
3. Shrink the active heap by one and bubble down the new root.
4. Repeat until one item remains.

![h:256 Heap sort keeps an active max-heap and a sorted suffix.](../images/heap-sort.svg)

Heap sort runs in **O(n log n)** time and uses **O(1)** auxiliary array space, but it is not stable.

<!-- Distinguish the shrinking active heap from the growing sorted suffix. A min-heap can analogously produce descending order in place. -->

---

## One class, one indexing convention, clear edge cases

| Concern          | A sound min-heap design                                     |
| ---------------- | ----------------------------------------------------------- |
| Empty heap       | Reject `top` and `extract_min`, or return an optional value |
| Capacity         | Use `std::vector` or grow the backing array                 |
| Indexing         | Keep formulas consistently one-based or zero-based          |
| Equal priorities | Document whether ties have a required order                 |
| Generic values   | Store `(priority, value)` pairs or provide a comparator     |

The heap property is an invariant: every public operation must restore it before returning.

<!-- Point back to the starter code's fixed 100-element array. C++ standard-library priority_queue is a max-heap by default; use a comparator for a min-priority queue. -->

---

<!-- _class: dark -->

## Trace it yourself

Start with this min-heap array, using one-based indices:

`[ _, 4, 7, 6, 12, 9, 10 ]`

1. Insert **5**. Which parent-child swaps occur?
2. Then extract the minimum. Which child does the replacement choose at each step?
3. Which array positions are examined by `make_heap()` when `size = 6`?

<!-- Answers: insert 5 at 7, compare with 6 and stop: [_,4,7,5,12,9,10,6]. Extract 4; move 6 to root, swap with 5, then stop: [_,5,7,6,12,9,10]. make_heap starts at 3, then 2, then 1. -->

---

<!-- _class: dark -->

## What to Remember

- A binary heap is a **complete** binary tree stored compactly in an array.
- `top` is O(1); `push` and `extract_min` repair one root-to-leaf path in O(log n).
- Bubble up compares with a parent; bubble down chooses the correct child first.
- Floyd's bottom-up method builds a heap from an array in O(n).

> A heap gives fast access to one extreme item, not a fully sorted collection.

<!-- Close by returning to the opening question. Invite students to explain why an ordinary queue is insufficient for Dijkstra's algorithm when a newly discovered path has a smaller cost. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
