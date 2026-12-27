---
marp: true
theme: msu
size: 16:9
paginate: true
title: Algorithm Journey
description: How algorithms and data structures work together
footer: CMPS 3013   /   Algorithm Journey
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, CMPS 3013, Advanced Structures and Algorithms](../images/cmps-3013-header-dark.png)

# Algorithm Journey

How algorithms and data structures work together

<!-- Start with a question. If I give you three jobs to print, do you know which one should run first? The next slide gives the data but leaves the policy open. -->

---

<!-- _class: figure -->

## Which print job comes first?

Three jobs arrive in this order. The printer is busy, so all three are still waiting.

![The first job has 8 pages, the second 3 pages and the third 5 pages.](../images/arrival.svg)

Choose a job and give **one rule** that justifies your choice.

<!-- Collect a vote before advancing. If students choose the first arrival, ask why. Could a student printing a short document reasonably prefer a different rule? -->

---

<!-- _class: figure -->

## Three rules give three different answers

The numbers are page counts. Each row shows the order in which jobs leave the collection.

![Newest first gives 5, 3, 8. Oldest first gives 8, 3, 5. Fewest pages first gives 3, 5, 8.](../images/orders.svg)

A **stack**, a **queue** and a **priority queue** each answer a different question.

<!-- Undo cancels the latest submission. A FIFO printer serves the oldest one. A shortest-job scheduler chooses the smallest page count. If new small jobs keep arriving, a large job could wait a long time. -->

---

## What does the program need to know?

| Design decision | Question | Print queue example |
|---|---|---|
| Abstract data type | What behavior do we promise? | Serve the oldest job first. |
| Data structure | How do we store the jobs? | Use an array and a front index. |
| Algorithm | What steps perform the operation? | Read the front job, then advance the index. |

A data structure organizes information. An algorithm gives the steps for working with it. Either an array or linked nodes can support this queue.

<!-- Define an algorithm as a finite procedure for solving a problem. A data structure organizes the information it works on. The distinction matters when a different representation preserves the same public behavior. Ask students to name insertion, removal, search and traversal operations. -->

---

<!-- _class: figure -->

## Which end do we remove from?

A stack uses **last in, first out** (LIFO). A queue uses **first in, first out** (FIFO).

![Stack top is 5. Queue front is 8 and rear is 5.](../images/ends.svg)

A peek reads the highlighted job. A pop removes it.

<!-- Stacks push and pop at the top. Queues add at the rear and remove from the front. Ask which element would leave second. In this example it is 3 for both structures. -->

---

<!-- _class: deckcode -->

## The same input in three C++ containers

```cpp
std::stack<int> undo;
std::queue<int> fifo;
std::priority_queue<int, std::vector<int>, std::greater<int>> shortest;

for (int pages : {8, 3, 5}) {
    undo.push(pages);
    fifo.push(pages);
    shortest.push(pages);
}
```

**Predict the results** of `undo.top()`, `fifo.front()` and `shortest.top()`.

What changes if we remove the custom comparator and use the default priority queue?

<!-- Run examples/jobs.cpp. The three answers are 5, 8 and 3. A default std::priority_queue<int> exposes the largest value, 8. To remove an item, call pop after reading it. All three containers must be nonempty before reading their next element. -->

---

<!-- _class: figure -->

## How do we reach the fourth element?

The array and linked list store the same values. Both start at position zero.

![Index 3 reaches 12 directly in an array. A linked list requires three hops from the head.](../images/storage.svg)

Array indexing costs **O(1)**. Reaching an arbitrary list position can cost **O(n)**.

<!-- Here n is the number of elements in the collection. An array computes an address from the base, the index and the element size. A singly linked list follows next pointers. Drawing adjacent nodes on a slide does not mean that the allocator placed them next to one another. -->

---

<!-- _class: figure -->

## Array insertion makes room by shifting

Insert **6** into a sorted array with one spare cell. We already know the insertion index.

![To insert 6 at index 2, shift 12 and 8 one position right.](../images/shift.svg)

Keeping the order may require moving **O(n)** elements.

<!-- Start at the right end so the first write does not destroy the 12. Deletion reverses the process by shifting the suffix left. Appending with spare capacity takes constant time. A vector can occasionally reallocate, so repeated appends have amortized constant cost. -->

---

<!-- _class: figure -->

## A linked list changes two links

We already have a pointer to the node holding **5** and a new node holding **6**.

![With a pointer to node 5, link a new node 6 to node 8, then link 5 to 6.](../images/splice.svg)

Changing the links costs **O(1)**. Finding the predecessor can cost **O(n)**.

<!-- Set fresh->next to previous->next before setting previous->next to fresh. Ask students to describe the bug if the two assignments are reversed. Removing a node after a known predecessor also takes constant time. -->

---

<!-- _class: figure -->

## Finding a value differs from indexing

Find **17** in this sorted array. A probe means reading and testing one array element.

![Search for 17 at index 7. Linear search takes eight probes. Binary search takes four.](../images/search.svg)

Linear search takes **O(n)** in the worst case. Binary search takes **O(log n)** here.

<!-- With inclusive endpoints and the lower midpoint, the tested indices are 5, 8, 6 and 7. Each comparison eliminates a range. On an unsorted array you cannot rely on that ordering. A sorted linked list still lacks constant-time midpoint access. -->

---

<!-- _class: summary -->

## What information do we already have?

| Operation | Dynamic array | Singly linked list |
|---|---|---|
| Read an arbitrary index | O(1) | O(n) |
| Find a value in unsorted data | O(n) | O(n) |
| Insert or erase at the front | O(n) | O(1) |
| Insert after a known position | O(n) for shifts | O(1) with the node |
| Append | O(1) amortized | O(1) with a tail pointer |

> A tail pointer alone cannot find the previous node in O(1).

<!-- Assume constant-cost element moves and comparisons. Costs are worst-case bounds unless marked amortized. Preserving order is required. An array can erase its last element in constant time. A singly linked list with only a head must walk to its tail to append. -->

---

<!-- _class: figure -->

## A circular queue moves the front index

The queue starts at index **3**. Its three jobs occupy indices **3, 4, 0** in that order.

![Indices 3, 4 and 0 hold 8, 3 and 5. Enqueue 2 at index 1 and remove 8 from index 3. The front advances to index 4.](../images/wrap.svg)

After both operations, the queue holds **3, 5, 2** in FIFO order.

<!-- For capacity 5, advance either index using (i + 1) % 5. The gold cell marks the current front. Adding 2 writes index 1. Removing 8 advances the front to index 4. Keep a size counter to distinguish full from empty when indices coincide. -->

---

## Which implementations keep operations cheap?

| Behavior | Array implementation | Linked implementation |
|---|---|---|
| Stack | Push and pop at the end. | Push and pop at the head. |
| Queue | Wrap front and rear indices. | Add at the tail, remove at the head. |

A **fixed-capacity** implementation can add, remove and peek in O(1) when the operation is valid. A growing array may occasionally copy its elements.

> What should a printer do when its circular queue fills up?

<!-- A linked stack or queue also has constant-time endpoint operations given the right pointers and the usual allocation model. Available memory still limits its size. Ask students to choose between rejecting new work, waiting for space and growing the buffer. -->

---

<!-- _class: figure -->

## A search tree is only as fast as its height

Find **7** in each binary search tree (BST). A full traversal visits all n nodes in O(n).

![Searching for 7 visits seven nodes in the chain and three nodes in the balanced BST.](../images/trees.svg)

Search and updates cost **O(h)** for height h. A balanced BST takes **O(log n)**, a chain **O(n)**.

<!-- Use distinct keys. Smaller keys belong to the left and larger ones to the right. The left tree was built from 1 through 7. The right insertion order was 4, 2, 6, 1, 3, 5, 7. A balanced BST keeps h logarithmic. A chain can have h equal to n. Full inorder, preorder and postorder traversals each visit all n nodes in O(n). -->

---

<!-- _class: figure -->

## A min-heap keeps the shortest job on top

A two-page job arrives. Append it at the next open position, then compare it with its parent.

![Adding 2 to the min-heap 3, 8, 5 produces 2, 3, 5, 8 after two swaps.](../images/heap.svg)

A binary heap uses a **complete tree**. Each parent is no larger than its children here.

<!-- The array underneath each tree is in level order. The root is the minimum. Siblings need no ordering. A complete shape leaves no gaps and makes an array a convenient representation. A heap does not require a particular physical storage model. -->

---

<!-- _class: summary -->

## Do we need the minimum or a specific key?

| Operation | Balanced BST | Array-based min-heap |
|---|---|---|
| Find an arbitrary key | O(log n) | O(n) |
| Read the minimum | O(log n) down the left side | O(1) at the root |
| Insert a key | O(log n) | O(log n) to sift up |
| Remove the minimum | O(log n) | O(log n) to sift down |

For a heap, move the last key to the root after removing the minimum. Swap it with the smaller child until heap order holds.

<!-- Assume the BST has no cached pointer to its smallest key. Assume the heap has capacity available and no auxiliary index. A resizing vector can add allocation costs. For a max-heap reverse the comparison and expose the largest key. Ask which structure supports a request to find exactly 12 pages. -->

---

<!-- _class: figure -->

## A matrix answers an edge question directly

Are **C** and **D** connected? Read the cell in row C and column D.

![Graph with five vertices and five undirected edges. Row C has a one at A, D and E.](../images/matrix.svg)

A matrix uses **O(V²)** space for V vertices. One edge test takes **O(1)**.

<!-- The picture is a simple undirected graph. Highlighted cells in row C identify A, D and E. Its symmetric matrix records both directions of each edge. Direct lookup assumes that the vertices already have known integer indices. -->

---

<!-- _class: figure -->

## An adjacency list stores actual neighbors

To visit all neighbors of **C**, read the three entries in its list.

![The neighbors of C are A, D and E. The five lists contain ten neighbor entries.](../images/lists.svg)

With E edges, the lists take **O(V + E)** space. Each undirected edge appears twice.

<!-- The same graph has five vertices and five edges, so there are ten neighbor entries plus five list headers. The neighbor collections can use linked nodes or dynamic arrays. The displayed order is alphabetical for the traversal exercise. -->

---

<!-- _class: figure -->

## A queue and a stack explore different paths

Start at **A** and consider neighbors alphabetically. Which vertex comes third?

![Visiting neighbors alphabetically from A gives BFS order A B C D E and recursive DFS order A B D C E.](../images/walks.svg)

BFS reaches **C** third. Recursive DFS reaches **D** third.

<!-- Breadth-first search marks vertices when enqueuing them. Depth-first search marks on entry and uses the call stack. After B, the queue still holds C ahead of D. DFS goes directly from B to D. Both need a visited set for this cyclic graph. With unit edge costs BFS gives shortest path lengths. -->

---

<!-- _class: summary -->

## Graph costs depend on the representation

Each vertex u has **d(u)** neighbors. Assume unsorted lists and fixed vertices.

| Operation | Matrix | Adjacency lists |
|---|---|---|
| Test for edge (u, v) | O(1) | O(d(u) + 1) |
| Add a known absent edge | O(1) | O(1) by adding at the head |
| Delete an undirected edge | O(1) | O(d(u) + d(v) + 1) |
| Visit every neighbor of u | O(V) | O(d(u) + 1) |
| Full BFS or DFS | O(V²) | O(V + E) |

A duplicate check can turn a constant-time list insertion into a search.

<!-- For an undirected edge, update both endpoints. The extra one includes the constant work for empty lists. Matrix storage is O(V²) and list storage O(V + E). A full traversal includes every component, restarting from unvisited vertices when necessary. -->

---

<!-- _class: dark case -->

## How would you store a campus map?

A campus map contains **1,000 locations** and **1,500 undirected paths**.

Students repeatedly ask which locations they can reach in at most three steps. Each path counts as one step.

Choose a representation and a traversal. How many matrix cells or neighbor entries would you store?

<!-- Pause for a pair discussion. Ask students to estimate storage and to identify the work done at each vertex. Invite a second answer if the task changes to testing whether pairs have direct connections. -->

---

## Use adjacency lists and a breadth-first search

| Representation | Storage for the campus map |
|---|---|
| Adjacency matrix | 1,000 × 1,000 = **1,000,000 cells** |
| Adjacency lists | **1,000 lists** containing **3,000 neighbor entries** |

Start at the chosen location. Use a queue to visit locations by distance. Record each location on its first visit and stop expanding at distance three.

> The counts describe storage entries. Actual bytes depend on how we represent each entry.

<!-- Interpret the original question as within three steps. For shortest distance exactly three, keep just the third layer. For unequal walking times use a weighted shortest-path algorithm. A matrix may be worth its space for frequent direct-edge checks. -->

---

<!-- _class: summary recap -->

## What operation should be cheap?

| If the program often needs to… | Start with… | Reason |
|---|---|---|
| Read by position | Array | Direct indexing |
| Edit after a known node | Linked list | Local link changes |
| Undo the latest action | Stack | Last in, first out |
| Serve the oldest job | Queue | First in, first out |
| Find a specific key | Balanced BST | Logarithmic search path |
| Take the shortest job | Min-heap | Minimum at the root |
| Explore a sparse network | Adjacency lists | Scan existing neighbors |

**Exit question.** What would change if print jobs could also be canceled by ID?

<!-- A queue or heap alone may require a linear search for an arbitrary ID. A second index can speed lookup, but it must stay synchronized with insertions, removals and heap swaps. Ask for one operation, one representation and one cost assumption before accepting an answer. -->

---

<!-- _class: dark -->

## What to Remember

- Choose a structure by the **operation you need to be cheap**.
- A stack takes the newest, a queue the oldest, and a priority queue the **smallest**.
- An array gives direct access by position. A linked list makes **local changes** cheap.
- A cost depends on what you **already have**, such as an index or a pointer.

Next: **stack memory and heap memory**, where these structures live.

<!-- Ask each student to name one operation and the structure that makes it cheap. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
