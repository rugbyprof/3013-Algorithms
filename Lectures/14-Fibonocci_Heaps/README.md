<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L14-Fibonnoci_Heaps
name: L14-Fibonnoci_Heaps
title: Fibonacci heaps
description: A lazy priority queue, traced step by step, with amortized analysis and
  a race against the binary heap.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# Fibonacci heaps

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

[Presentation](./slides.html) · [PDF](./slides.pdf) · [Slide source with speaker notes](./slides.md) · [C++ code](./examples/)

A binary heap tidies up after every operation. A Fibonacci heap puts the work off. It drops new items in a pile, and cleans up only when it has to find a new minimum. That laziness makes insert, merge, and decreaseKey take O(1) amortized time, and it makes for one of the most interesting proofs in data structures.

You should already know how a [binary heap](../13-Binary_Heap/) works. After this lesson you should be able to:

- describe the structure of a Fibonacci heap and the two rules it follows
- trace insert, merge, extractMin, and decreaseKey by hand
- explain amortized cost, and use a potential function to find it
- say where the Fibonacci numbers come from and why they matter
- decide when a Fibonacci heap is, and isn't, a good choice

## Contents

1. [Why another heap?](#why-another-heap)
2. [Structure](#structure)
3. [Insert](#insert) and [merge](#merge)
4. [extractMin](#extractmin)
5. [decreaseKey](#decreasekey)
6. [Amortized cost](#amortized-cost)
7. [Why "Fibonacci"?](#why-fibonacci)
8. [Is it faster in practice?](#is-it-faster-in-practice)
9. [Run the code](#run-the-code)
10. [Practice](#practice)
11. [What's in this folder](#whats-in-this-folder)

---

## Why another heap?

Dijkstra's shortest path algorithm uses a priority queue in two ways. For a graph with V vertices and E edges:

- it calls **extractMin** V times, once for each vertex
- it calls **decreaseKey** up to E times, whenever it finds a shorter path to a vertex that is still waiting

A graph can have far more edges than vertices, so decreaseKey can dominate. In a binary heap it costs O(log V), for a total of O((V + E) log V). If decreaseKey were O(1), the total would be **O(E + V log V)**.

Michael Fredman and Robert Tarjan developed the Fibonacci heap in 1984 to do exactly that, and published it in 1987.

| Operation | Unsorted linked list | Binary heap | Binomial heap | Fibonacci heap (amortized) |
| --- | ---: | ---: | ---: | ---: |
| insert | O(1) | O(log n) | O(log n) | **O(1)** |
| find min | O(n) | O(1) | O(log n) | **O(1)** |
| extractMin | O(n) | O(log n) | O(log n) | O(log n) |
| merge | O(1) | O(n) | O(log n) | **O(1)** |
| decreaseKey | O(1) | O(log n) | O(log n) | **O(1)** |
| remove | O(1) | O(log n) | O(log n) | O(log n) |

decreaseKey and remove assume you already have a pointer to the node. No heap is good at *searching* for a key.

Could everything be O(1)? No. If insert and extractMin both were, you could sort n items by comparing them in O(n) time, and that has been proven impossible.

---

## Structure

A Fibonacci heap is a **list of trees**.

![Three trees with roots 5, 7, and 30. Node 18 is marked.](./images/decrease-1b.svg)

1. **Heap order:** in every tree, a parent is never larger than its children.
2. **Marking:** a node that isn't a root may lose at most one child. After it loses one, it is *marked* (18 in the picture). If it loses another, it is cut from its parent. [More on this below.](#decreasekey)

There is no rule about shape. A node can have any number of children, and the trees don't have to be balanced.

We keep a pointer to the **smallest root**. The smallest key in each tree is at its root, so the smallest root is the smallest key in the heap.

### Pointers

![Node 7 points to one child. The children point to their parent and to each other in a circle.](./images/pointers.svg)

Siblings are linked in a **circular, doubly linked list**, and the parent points to only one of them. The roots are linked the same way. This lets us add a node, remove a node, or join two lists by changing a few pointers, however long the lists are.

```cpp
template <typename T>
struct FibNode {
    T key;
    int degree = 0;            // how many children
    bool marked = false;
    FibNode *parent = nullptr;
    FibNode *child = nullptr;  // any one child; the rest are its siblings
    FibNode *left = this;      // a node by itself is a circle of one
    FibNode *right = this;
};
```

The **degree** of a node is its number of children. A node by itself points to *itself*, never to null.

---

## Insert

Make a one-node tree and add it to the root list. If the key is smaller than the minimum, move the min pointer.

![Three single-node trees: 7, 23, 21](./images/insert-1.svg)

Inserting 3:

![3 is now the minimum, followed by 7, 23, 21](./images/insert-2.svg)

In these pictures the list always starts at the minimum. New trees go at the end, which is just to the left of the minimum in the circle.

After inserting 23, 7, 21, 3, 17, 24, 18, 52, 38, and 30, we have ten trees:

![Ten single-node trees with 3 as the minimum](./images/insert-3.svg)

Each insert took O(1) time. We also haven't organized anything. This is only a linked list with a pointer to its smallest item.

## Merge

To combine two heaps, join their root lists and keep the smaller of the two minimums. Joining two circles takes four pointer changes, so this is O(1).

![Two heaps above, and one combined root list below](./images/merge.svg)

Merging two binary heaps takes O(n), because their arrays have to be copied and rebuilt.

---

## extractMin

This is where the work gets done.

1. Move the minimum's children to the root list.
2. Remove the minimum.
3. **Consolidate:** combine trees until no two roots have the same degree.

After we remove 3 from our ten trees, nine are left. We have to look at every root to find the new minimum anyway, so we use the trip to tidy up.

![Nine single-node trees](./images/extract-0.svg)

### Consolidating

Keep a table with one slot for each degree. Visit each root in turn:

- If the slot for its degree is empty, put the tree there.
- If the slot is taken, **link** the two trees: the one with the larger root becomes a child of the other. The new tree has one more child, so check the next slot.

It works like binary addition. Two trees of the same degree combine and *carry* into the next slot.

**Visit 7, then 23.** Both have degree 0, so they link, with 7 on top.

![7 now has child 23](./images/extract-1.svg)

**Visit 21, then 17.** 17 links with 21 to make a tree of degree 1. Slot 1 is already taken by 7, so they link again.

![7 now has children 23 and 17](./images/extract-2.svg)

**Visit 24, then 18.** 18 links with 24. Slot 1 is free, so it stops there.

![7 is in slot 2 and 18 is in slot 1](./images/extract-3.svg)

**Visit 52, then 38.** This sets off three links in a row: 38 with 52, then with 18, then with 7.

![One tree of eight nodes in slot 3, with 30 still waiting](./images/extract-4.svg)

**Visit 30.** Slot 0 is free. We're done, and rebuilding the root list from the table shows that the new minimum is 7.

![Two trees, 7 and 30](./images/extract-done.svg)

Nine nodes became trees of 8 and 1, just as 9 is 1001 in binary. That match with binary holds as long as nothing has been cut from a tree.

---

## decreaseKey

In a binary heap, a key that gets smaller bubbles up. In a Fibonacci heap, we **cut** it off and make it a root.

**Case 1: heap order still holds.** Change the key and stop. Decreasing 52 to 40 is fine, because its parent is 38.

**Case 2: the key is now smaller than its parent.** Cut the node, along with everything below it, and add it to the root list. Then look at the parent it left:

- If the parent is a **root**, do nothing.
- If the parent is **unmarked**, mark it. It has lost one child.
- If the parent is **marked**, this is its second loss. Cut it too, clear its mark, and look at *its* parent the same way. This is a **cascading cut**.

### First loss: mark it

Decrease 24 to 5. Now 5 is under 18, which breaks heap order.

![5 is a child of 18](./images/decrease-1a.svg)

Cut 5 and mark 18.

![5 is a root and the new minimum. 18 is marked.](./images/decrease-1b.svg)

### Second loss: cut it too

Decrease 38 to 10. Again the parent is 18, and this time it's already marked.

![10 is a child of 18, which is marked](./images/decrease-2a.svg)

Cut 10, and its child 40 goes with it.

![10 is a root. 18 is still under 7 and marked.](./images/decrease-2b.svg)

18 has now lost two children, so cut it as well and clear its mark. Its parent, 7, is a root, so the cascade stops.

![18 is a root and is not marked](./images/decrease-2c.svg)

Nothing was wrong with 18's key. It was cut only because it had lost too many children. [The reason](#why-fibonacci) is what gives the structure its name.

```cpp
void cascadingCut(Node *node) {
    while (node->parent) {        // roots can lose any number of children
        if (!node->marked) {
            node->marked = true;
            return;
        }
        Node *parent = node->parent;
        cut(node);                // also clears the mark
        node = parent;
    }
}
```

### Removing any node

Cut the node so that it's a root, treat it as the minimum, and call extractMin. Textbooks often describe this as decreasing the key to −∞ and then extracting it.

---

## Amortized cost

A single extractMin can take O(n) time, as it did for us after ten inserts. So how can we say it costs O(log n)?

**Amortized cost** is the average cost per operation over the worst possible *sequence* of operations. You have seen it already. When a `vector` is full, `push_back` copies everything into a larger array, which takes O(n). But that happens so rarely that any n calls together take O(n), so each one is O(1) amortized.

This isn't the same as average case. Average case depends on what the input is likely to be. An amortized bound holds for *every* sequence, with no luck involved. It just doesn't promise that each individual call will be fast.

### Potential

Think of cheap operations as saving up money that expensive ones will spend. The balance is called the **potential**, and for a Fibonacci heap it measures the mess:

```text
potential = number of trees + 2 × number of marked nodes

amortized cost = actual work + change in potential
```

It starts at 0 and is never negative, so the total amortized cost is always at least the total actual work.

| Step in our example | Trees | Marked | Potential |
| --- | ---: | ---: | ---: |
| Ten inserts | 10 | 0 | 10 |
| extractMin | 2 | 0 | 2 |
| Decrease 52 to 40 | 2 | 0 | 2 |
| Decrease 24 to 5 | 3 | 1 | 5 |
| Decrease 38 to 10 | 5 | 0 | 5 |
| extractMin | 1 | 0 | 1 |

### Each operation

Let D be the largest degree in the heap.

| Operation | Actual work | Change in potential | Amortized |
| --- | --- | --- | --- |
| insert | O(1) | +1 | O(1) |
| merge | O(1) | 0 | O(1) |
| extractMin | O(D + trees) | at most D + 1 − trees | O(D) |
| decreaseKey with c cuts | O(c) | at most 4 − c | O(1) |

**extractMin.** We visit up to D children and all the other roots. Afterward every root has a different degree, so there are at most D + 1 trees. The drop in potential pays for all the roots we visited.

**decreaseKey.** Each cut adds a tree, for +c. Every cut after the first clears a mark, and at the end we may add one mark. So the number of marks changes by at most −(c − 1) + 1 = 2 − c, and the potential changes by at most c + 2(2 − c) = 4 − c. That −c pays for the cuts.

That's why marked nodes count **double**. When a marked node is cut, one unit pays for the cut and the other pays for the tree it adds.

### Seeing it happen

This is the number of roots each extractMin visits after 1,000 inserts:

| Call | Roots visited |
| --- | ---: |
| 1 | 999 |
| 2 | 15 |
| 3 | 15 |
| 4 | 14 |
| Average over all 1,000 | 12.2 |

---

## Why "Fibonacci"?

We've shown that extractMin is O(D). We still have to show that D is small, and that's what marking is for.

**How few nodes can a tree have if its root has degree d?**

Look at a node's children in the order they were linked. When the *i*-th child was linked, its parent already had at least *i* − 1 children. Trees link only when their degrees match, so that child had at least *i* − 1 children of its own. Since then it can have lost **at most one**, or it would have been cut. So it still has at least *i* − 2.

The smallest trees that follow this rule are:

![Smallest trees: degree 0 has 1 node, degree 1 has 2, degree 2 has 3, degree 3 has 5, degree 4 has 8](./images/smallest-trees.svg)

The sizes are 1, 2, 3, 5, 8, and so on: the Fibonacci numbers. You can see the pattern in the drawing. The degree 4 tree is the degree 3 tree with one more child, and that child is the degree 2 tree.

Fibonacci numbers grow exponentially, so a node with a large degree needs an enormous number of nodes below it. In a heap of one billion nodes, no node can have more than 42 children. In general D is at most about 1.44 log₂ n, which makes extractMin **O(log n)** amortized.

Without the marking rule, a node could lose all of its grandchildren and still have a large degree. Then D could be large even in a small heap, and the bound would fall apart.

---

## Is it faster in practice?

Usually not. [dijkstra.cpp](./examples/dijkstra.cpp) runs Dijkstra's algorithm on random graphs with both kinds of heap. The binary heap is `std::priority_queue`, which has no decreaseKey, so the program inserts a second copy and skips the old one later.

| Vertices | Edges | decreaseKey calls | Binary heap | Fibonacci heap |
| ---: | ---: | ---: | ---: | ---: |
| 100,000 | 500,000 | 45,678 | **13 ms** | 55 ms |
| 20,000 | 2,000,000 | 63,669 | **8 ms** | 12 ms |
| 3,000 | 9,000,000 | 19,833 | 6 ms | **5 ms** |

These are median times from one computer. Yours will differ.

- **Memory.** A binary heap is one array, so nearby items are usually in the cache already. A Fibonacci heap is made of separate nodes with four pointers each, scattered around memory.
- **decreaseKey is rarer than the worst case.** The last graph has nine million edges, but needed fewer than 20,000 calls.
- **Big-O hides constants.** O(1) with a lot of pointer work can lose to O(log n) with very little.

| Situation | Choose |
| --- | --- |
| A general priority queue | Binary heap |
| Shortest paths on most graphs | Binary heap |
| Very dense graphs, or comparisons that are expensive | Worth testing a Fibonacci heap |
| Every single operation has a deadline | Binary heap, since one extractMin here can be O(n) |
| Proving that an algorithm is efficient | Fibonacci heap |

**Pairing heaps** are a simpler relative that often does better in practice.

---

## Run the code

You need a C++17 compiler and `make`.

```bash
cd examples
make run     # the example from this lesson, step by step
make race    # Dijkstra's algorithm with both heaps
```

`make run` prints each heap on one line. Children are in parentheses, and `*` means marked:

```text
insert 10 keys          potential 10  3 7 23 21 17 24 18 52 38 30
extractMin              potential 2   7(23 17(21) 18(24 38(52))) 30
decrease 52 to 40       potential 2   7(23 17(21) 18(24 38(40))) 30
decrease 24 to 5        potential 5   5 7(23 17(21) 18*(38(40))) 30
decrease 38 to 10       potential 5   5 7(23 17(21)) 30 10(40) 18
extractMin              potential 1   7(23 17(21) 10(40 18(30)))
```

To use the heap in your own program:

```cpp
#include "fibonacci_heap.hpp"

FibonacciHeap<int> heap;
heap.insert(20);
FibNode<int> *node = heap.insert(50);  // keep this to change the key later
heap.decreaseKey(node, 10);
cout << heap.extractMin();             // 10
```

After a node leaves the heap, its pointer is no longer valid.

---

## Find the bugs

The older [main.cpp](./main.cpp) in this folder says at the top that it doesn't work. It crashes on the second insert. It makes a good debugging exercise, because most of its mistakes are ones people really make. See how many you can find, then check below. Compare it with [fibonacci_heap.hpp](./examples/fibonacci_heap.hpp).

<details>
<summary>The bugs</summary>

1. **`left` and `right` start as null.** `insert_node_` then follows `root->left->right`. A node by itself should point to itself. This is the crash.
2. **`extract_min` loops until `child` is null.** The children are in a circle, so once bug 1 is fixed, that never happens.
3. **It consolidates starting from the node it just removed.** `min_node_` still points to the old minimum.
4. **`link_` uses `node1->child` without checking it.** The first time a node gets a child, that pointer is null.
5. **The degree table is too small.** It has about log₂ n slots, but degrees can reach about 1.44 log₂ n.
6. **`consolidate_` changes the list while walking it.** `next_node` can end up under another tree, and the walk may never get back to `end_node`. After that, the roots are added to a list they are still part of.
7. **`cut_node_` doesn't update `parent->child`.** If the node being cut is the one the parent points to, the parent keeps pointing at it.
8. **`extract_min` sets the minimum twice.** `consolidate_` finds the right one, and then `min_node_ = min_node_->right` replaces it with whatever comes next. If the heap is now empty, that follows a null pointer.
9. **Nothing frees the nodes.**

</details>

## Practice

1. Insert 13 keys into an empty heap and call extractMin. How many trees are left, and how big are they?
2. Start with `7(23 17(21) 18(24 38(52))) 30` and decrease 21 to 16. Draw the result. What is the potential?
3. Call extractMin on `5 7(23 17(21)) 30 10(40) 18`.
4. How few nodes can a tree have if its root has degree 5?
5. Why don't we ever mark a root?
6. A program inserts n items and never removes any. How much time does it take in total? What is the potential at the end?

<details>
<summary>Answers</summary>

1. **Two trees, with 8 and 4 nodes.** Twelve nodes are left, and 12 is 1100 in binary.
2. `7(23 17* 18(24 38(52))) 30 16`. 16 is smaller than 17, so it's cut, and 17 is marked. There are 3 trees and 1 marked node, so the potential is 3 + 2 = **5**. The minimum is still 7.
3. `7(23 17(21) 10(40 18(30)))`. 7 goes in slot 2, 30 in slot 0, and 10 in slot 1. Then 18 links with 30, that links with 10, and that links with 7.

   ![One tree of eight nodes rooted at 7](./images/extract-again.svg)

4. **13**, the next Fibonacci number after 8.
5. A mark means "cut this node from its parent if it loses another child." A root has no parent to be cut from.
6. O(n) in total. The potential is n, because there are n trees. All of that is saved up to pay for an extractMin that never comes.

</details>

### Try it in code

1. Add `increaseKey`. Why can't it be O(1)? (Hint: remove the node and insert it again.)
2. Turn off cascading cuts and look for a sequence of operations that makes a node with many children but few nodes in its tree.
3. Count key comparisons instead of time in `dijkstra.cpp`. Does the winner change?

---

## What's in this folder

| Item | What it is |
| --- | --- |
| [slides.md](./slides.md) | The lecture, with speaker notes |
| [examples/fibonacci_heap.hpp](./examples/fibonacci_heap.hpp) | A complete, working Fibonacci heap |
| [examples/main.cpp](./examples/main.cpp) | The step-by-step example |
| [examples/dijkstra.cpp](./examples/dijkstra.cpp) | The race against a binary heap |
| [images/](./images/) | Figures, generated by [tools/diagrams.mjs](./tools/diagrams.mjs) |
| [main.cpp](./main.cpp) | The older program, kept as a debugging exercise |
| [fibonacci_heaps.ppt](./fibonacci_heaps.ppt) | The older slides, borrowed from Kevin Wayne at Princeton University. They trace a different example. |

### Rebuilding the slides

```bash
node tools/diagrams.mjs     # only if you change a figure
npm ci
npm run build               # writes slides.html and slides.pdf
```

## Further reading

- M. Fredman and R. Tarjan, "Fibonacci Heaps and Their Uses in Improved Network Optimization Algorithms," *Journal of the ACM*, 1987.
- Cormen, Leiserson, Rivest, and Stein, *Introduction to Algorithms*. The third edition has a full chapter on Fibonacci heaps.
