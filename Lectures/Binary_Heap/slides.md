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

![Midwestern State University, CMPS 3013, Advanced Structures and Algorithms](./images/cmps-3013-header-dark.png)

# Binary heaps and priority queues

How can an array always reveal the next smallest item quickly?

<!-- Open with a familiar task: a hospital triage queue, a game event queue, or Dijkstra's next frontier vertex. A heap does not keep every item sorted; it makes one extreme item easy to find. -->

---

## A priority queue answers one question repeatedly

> Which waiting item has the highest priority right now?

| Operation | Meaning in a min-priority queue |
|---|---|
| `push(x)` | Add a new item with priority `x` |
| `top()` | Read the smallest priority |
| `extract_min()` | Remove and return the smallest priority |
| `empty()` | Check whether an item is available |

An emergency room, event simulator, shortest-path algorithm, and scheduler all need this pattern.

<!-- Contrast FIFO queues with priority queues. If priorities tie, a basic binary heap does not promise first-in-first-out order. -->

---

## Min-heaps and max-heaps differ only in direction

| Heap type | Rule at every parent | Root stores |
|---|---|---|
| **Min-heap** | parent ≤ each child | smallest item |
| **Max-heap** | parent ≥ each child | largest item |

This deck uses a **min-heap**. Reverse the comparisons to make a max-heap.

> Heap order is local: a parent is ordered with its children, not with every node below it.

<!-- Ask whether siblings must be ordered. They do not. Also ask why a min-heap cannot support a fast search for an arbitrary value: values below either child may be larger. -->

---

<!-- _class: figure -->

## A binary heap has two invariants

Every level is filled from left to right. In a min-heap, each parent is no larger than either child.

![A complete min-heap packed into a one-based array.](./images/heap-overview.svg)

<!-- The diagram is a max-heap example; identify that its parent values are greater than their children. The shape rule makes an array representation compact. -->

---

## One-based indexing makes tree navigation arithmetic

Reserve array position 0. For a node at index **i**:

| Relationship | Array index |
|---|---:|
| Parent | `i / 2` |
| Left child | `2 × i` |
| Right child | `2 × i + 1` |

Use integer division for the parent. A node has a child only when that computed index is at most `size`.

> With zero-based indexing, the formulas become parent `(i − 1) / 2`, left `2i + 1`, and right `2i + 2`.

<!-- Have students calculate the parent and children of index 11 in both conventions. Choose one convention and keep it consistent throughout an implementation. -->

---

<!-- _class: figure -->

## Heap order is not a sorted array

The root is the smallest item. Reading array positions from left to right does **not** produce sorted order.

![Only each parent-child relationship must satisfy the heap rule.](./images/heap-order.svg)

<!-- Ask whether 14 must come before 11 or 19. The answer is no. To list every item in order, repeatedly extract the minimum or use a different structure. -->

---

## Why use a heap instead of a list?

| Representation | Insert | Read min | Extract min |
|---|---:|---:|---:|
| Unsorted array or list | O(1) | O(n) | O(n) |
| Sorted array or linked list | O(n) | O(1) | O(1) |
| **Binary min-heap** | **O(log n)** | **O(1)** | **O(log n)** |

The heap avoids paying the full sorting cost on every insertion or every removal.

<!-- The linked-list row assumes the head contains the minimum. An array removal from the front can also cost O(n) because elements shift. -->

---

<!-- _class: figure -->

## Insert starts at the next open position

Append the new value at `heap[++size]`. Then compare it with its parent and swap while it is smaller.

![Insert 5 and bubble it upward.](./images/bubble-up.svg)

<!-- Point out that this first frame deliberately violates min-heap order: 5 is beneath 9. We have preserved shape but not order. -->

---

## Bubble up follows one ancestor path

Compare 5 with its parent 6. Since 5 is smaller, swap them.

Compare 5 with its new parent 9. It still belongs above its parent.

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

![After removing 4, bubble the replacement 10 down.](./images/bubble-down.svg)

<!-- Ask which value will be at the root after the first swap. Stress that the parent must be no larger than both children, so the smaller child is the safe destination. -->

---

## Continue down until the local rule holds

At the next level, compare 9 with children 6 and 3. Swap with 3.

At the next position, continue only while at least one child is smaller than the current item.

The figure highlights the moved item in gold. It follows one path from root to leaf.

<!-- Correct the spoken prompt: read the actual children from the diagram and pause before the final state. The essential rule is to stop when no child is smaller or there is no child. -->

---

## The final state is a valid min-heap again

Every untouched subtree was already a heap. Bubble-down repairs exactly the path traversed by the replacement item.

`extract_min()` returns the saved old root and costs **O(log n)**.

<!-- The diagrams use 9 as the replacement. Have students verify every parent-child pair, not just the root. -->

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

The supplied `heap.cpp` is explicitly an incomplete starter: its `BubbleDown` needs this child-based logic, and `Extract` still needs empty-heap handling and a return value.

<!-- This is an important code-review slide. The existing method compares a node to its parent, which is bubble-up logic in the wrong direction. -->

---

## Build a heap from many values: do not insert one by one

Suppose the array already contains unsorted values.

| Strategy | Work |
|---|---:|
| Call `push` n times | O(n log n) |
| **Floyd's bottom-up build-heap** | **O(n)** |

Floyd’s algorithm begins at the last parent, index `size / 2`, and bubbles each parent down while moving backward to the root.

<!-- Leaves start at floor(n/2)+1 in a one-based array, so they already satisfy heap order by themselves. No need to process them. -->

---

<!-- _class: figure -->

## Floyd's algorithm repairs subtrees from the bottom up

Start at the last parent. By the time a parent is visited, both of its child subtrees are already heaps.

![Floyd's algorithm visits parents from right to left, then repairs the root.](./images/floyd-build.svg)

<!-- Use these as a prediction pause: which parent is processed next? Explain that each bubble-down assumes its child subtrees are already heaps. -->

---

## The root is processed last

Continue toward the root; each repair may move a value several levels down.

After bubbling down the root, the whole array satisfies heap order.

<!-- The first processed index is size/2, not size/2 - 1, because this deck uses one-based indexing. Translate carefully when reading zero-based textbook code. -->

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
|---:|---:|
| 0 levels | n / 2 |
| 1 level | n / 4 |
| 2 levels | n / 8 |
| k levels | at most n / 2^(k+1) |

The total is bounded by `n/4 + 2n/8 + 3n/16 + …`, which is less than **n**.

<!-- This is the reason “each heapify can be O(log n)” does not imply the entire loop is O(n log n). The expensive calls are rare. -->

---

<!-- _class: figure -->

## Heap sort repeatedly moves the extreme item to the end

1. Build a **max-heap** from the array in O(n).
2. Swap the root (largest item) with the final active position.
3. Shrink the active heap by one and bubble down the new root.
4. Repeat until one item remains.

![Heap sort keeps an active max-heap and a sorted suffix.](./images/heap-sort.svg)

Heap sort runs in **O(n log n)** time and uses **O(1)** auxiliary array space, but it is not stable.

<!-- Distinguish the shrinking active heap from the growing sorted suffix. A min-heap can analogously produce descending order in place. -->

---

## One class, one indexing convention, clear edge cases

| Concern | A sound min-heap design |
|---|---|
| Empty heap | Reject `top` and `extract_min`, or return an optional value |
| Capacity | Use `std::vector` or grow the backing array |
| Indexing | Keep formulas consistently one-based or zero-based |
| Equal priorities | Document whether ties have a required order |
| Generic values | Store `(priority, value)` pairs or provide a comparator |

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

## Takeaways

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
