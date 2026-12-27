---
marp: true
theme: msu
size: 16:9
paginate: true
title: Trees and graphs
description: What trees leave out, and why code that works on a tree can fail on a graph.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-graphs-dark.png)

<!-- _class: title -->

### GRAPHS 4 OF 5

## Trees and graphs

You already know trees. What could go wrong?

<!-- Students have written recursive tree traversals. This deck shows what happens when that code meets a cycle. -->

---

## A tree is a graph

A **tree** is an undirected graph that is

- **connected**: you can get from anywhere to anywhere
- **acyclic**: there are no cycles

Everything we've said about graphs is true of trees. But most graphs are **not** trees.

<!-- Binary search trees and heaps have extra rules: a root, an order, at most two children. The graph definition has none of those. -->

---

<!-- _class: walk -->

## Exactly enough edges

![A tree has exactly enough edges, step 1 of 3](../images/tree-1.svg)

**Connected** and **acyclic**: this is a tree. It has 6 vertices and 5 edges.

<!-- Count the vertices and edges. -->

---

<!-- _class: walk -->

## Exactly enough edges

![A tree has exactly enough edges, step 2 of 3](../images/tree-2.svg)

Remove any edge, and it falls into two pieces.

---

<!-- _class: walk -->

## Exactly enough edges

![A tree has exactly enough edges, step 3 of 3](../images/tree-3.svg)

Add any edge between two of its vertices, and you get a cycle.

<!-- A tree with n vertices always has n − 1 edges. The reverse isn't true: a graph can have n − 1 edges and not be a tree, if it is disconnected and has a cycle. -->

---

<!-- _class: walk -->

## Where do parents come from?

![Hanging the same tree from different roots, step 1 of 5](../images/rooted-1.svg)

A tree in graph theory has no top. Nobody is anyone's parent.

<!-- A family tree or a BST has a root. The graph itself doesn't. -->

---

<!-- _class: walk -->

## Where do parents come from?

![Hanging the same tree from different roots, step 2 of 5](../images/rooted-2.svg)

Pick up **A** and let everything else hang from it.

---

<!-- _class: walk -->

## Where do parents come from?

![Hanging the same tree from different roots, step 3 of 5](../images/rooted-3.svg)

Now there are parents and children. B's parent is **A**.

---

<!-- _class: walk -->

## Where do parents come from?

![Hanging the same tree from different roots, step 4 of 5](../images/rooted-4.svg)

Pick up **E** instead.

---

<!-- _class: walk -->

## Where do parents come from?

![Hanging the same tree from different roots, step 5 of 5](../images/rooted-5.svg)

The edges are the same, but now B's parent is **E**, and A is its child.

<!-- Choosing a root turns neighbors into parents and children. Every vertex but the root has exactly one parent. -->

---

<!-- _class: walk -->

## How many ways to get there?

![Paths from A to F, step 1 of 4](../images/many-1.svg)

In a tree, there is exactly **one** path between any two vertices.

<!-- In a tree, there is one path between any two vertices. -->

---

<!-- _class: walk -->

## How many ways to get there?

![Paths from A to F, step 2 of 4](../images/many-2.svg)

In our full graph, the same path still works.

---

<!-- _class: walk -->

## How many ways to get there?

![Paths from A to F, step 3 of 4](../images/many-3.svg)

So does this one...

---

<!-- _class: walk -->

## How many ways to get there?

![Paths from A to F, step 4 of 4](../images/many-4.svg)

...and this one. There are **three** ways to get to F, so we could arrive there three times.

<!-- If you can arrive at a vertex three ways, you can process it three times unless you keep track. -->

---

<!-- _class: compact -->

## Trees and graphs compared

|                            | Tree                   | Graph         |
| -------------------------- | ---------------------- | ------------- |
| Edges                      | exactly n − 1          | any number    |
| Cycles                     | never                  | maybe         |
| Connected                  | always                 | maybe         |
| Paths between two vertices | exactly 1              | 0, 1, or many |
| Root and parents           | once you choose a root | no            |

> Code written for trees often depends on these facts without saying so.

<!-- Ask which row causes the trouble in the next few slides. Cycles and multiple paths are two separate problems, and there is an example of each. -->

---

## This works on a tree

~~~cpp
void visit(int v) {
    cout << name[v];
    for (int u : children[v])
        visit(u);
}
~~~

It ends because every call goes **down** a level, and eventually there are no children left.

<!-- Look for the base case. There isn't an if statement: it's the loop that runs zero times at a leaf. -->

---

<!-- _class: walk -->

## On a tree, recursion ends

![Recursion on a tree, step 1 of 6](../images/recurse-1.svg)

Call visit(A).

<!-- This is a preorder traversal. The call stack never holds more calls than the tree has levels. -->

---

<!-- _class: walk -->

## On a tree, recursion ends

![Recursion on a tree, step 2 of 6](../images/recurse-2.svg)

visit(A) calls visit(B), its first child.

---

<!-- _class: walk -->

## On a tree, recursion ends

![Recursion on a tree, step 3 of 6](../images/recurse-3.svg)

visit(B) calls visit(C).

---

<!-- _class: walk -->

## On a tree, recursion ends

![Recursion on a tree, step 4 of 6](../images/recurse-4.svg)

C has no children, so it returns. Next, visit(B) calls visit(E).

---

<!-- _class: walk -->

## On a tree, recursion ends

![Recursion on a tree, step 5 of 6](../images/recurse-5.svg)

visit(E) calls visit(F).

---

<!-- _class: walk -->

## On a tree, recursion ends

![Recursion on a tree, step 6 of 6](../images/recurse-6.svg)

F, E, and B all return. Then visit(A) calls visit(D), and **we're done**. Every vertex was visited once.

---

## Now try it on a graph

~~~cpp
void visit(int v) {
    cout << name[v];
    for (int u : neighbors[v])   // was children[v]
        visit(u);
}
~~~

A graph has **neighbors**, not children. If B is a neighbor of A, then A is a neighbor of B.

> What will visit(A) print?

<!-- Give them a minute. Neighbors are in alphabetical order, and A's neighbors are B and D. -->

---

<!-- _class: walk -->

## How recursion goes horribly wrong

![Recursion on a graph with no visited set, step 1 of 6](../images/runaway-1.svg)

Same code, but on a graph. Call visit(A).

<!-- Most students expect it to go around a cycle. It doesn't even get that far. -->

---

<!-- _class: walk -->

## How recursion goes horribly wrong

![Recursion on a graph with no visited set, step 2 of 6](../images/runaway-2.svg)

A's first neighbor is B, so call visit(B).

---

<!-- _class: walk -->

## How recursion goes horribly wrong

![Recursion on a graph with no visited set, step 3 of 6](../images/runaway-3.svg)

B's first neighbor is **A**. Call visit(A) again.

---

<!-- _class: walk -->

## How recursion goes horribly wrong

![Recursion on a graph with no visited set, step 4 of 6](../images/runaway-4.svg)

A's first neighbor is B...

---

<!-- _class: walk -->

## How recursion goes horribly wrong

![Recursion on a graph with no visited set, step 5 of 6](../images/runaway-5.svg)

...and B's first neighbor is A.

---

<!-- _class: walk -->

## How recursion goes horribly wrong

![Recursion on a graph with no visited set, step 6 of 6](../images/runaway-6.svg)

Nothing ever returns. The stack grows until the program **crashes**.

<!-- C, D, E, and F are never visited. Would it help to not go straight back where we came from? In a tree, yes. In this graph, no: it would go A, B, C, E, B, C, E, and so on. -->

---

## The fix is one array

~~~cpp
void visit(int v) {
    visited[v] = true;           // mark it first
    cout << name[v];
    for (int u : neighbors[v])
        if (!visited[u])
            visit(u);
}
~~~

> Mark the vertex **before** you look at its neighbors.

<!-- If you mark it after the loop, then B still sees A as unvisited, and we're back where we started. This is depth-first search. -->

---

<!-- _class: walk -->

## Now it works

![Recursion with a visited set, step 1 of 7](../images/visited-1.svg)

Mark A as visited, **then** look at its neighbors: B, D.

<!-- Follow the neighbors in alphabetical order. -->

---

<!-- _class: walk -->

## Now it works

![Recursion with a visited set, step 2 of 7](../images/visited-2.svg)

B isn't visited, so go there and mark it. Its neighbors are A, C, E.

---

<!-- _class: walk -->

## Now it works

![Recursion with a visited set, step 3 of 7](../images/visited-3.svg)

A is already visited, so **skip it**. C is new. Its neighbors are B, E.

---

<!-- _class: walk -->

## Now it works

![Recursion with a visited set, step 4 of 7](../images/visited-4.svg)

Skip B. E is new. Its neighbors are B, C, D, F.

---

<!-- _class: walk -->

## Now it works

![Recursion with a visited set, step 5 of 7](../images/visited-5.svg)

Skip B and C. D is new. Its neighbors are A, E.

---

<!-- _class: walk -->

## Now it works

![Recursion with a visited set, step 6 of 7](../images/visited-6.svg)

Skip A and E, and return to E. Its last neighbor, F, is new.

---

<!-- _class: walk -->

## Now it works

![Recursion with a visited set, step 7 of 7](../images/visited-7.svg)

Everything returns. We visited each vertex **once**, and the red edges form a tree.

<!-- visited.cpp in the examples folder prints this same order, ABCEDF. Each vertex is visited once and each edge is looked at twice, so the time is O(V + E). The red edges are called a spanning tree. -->

---

<!-- _class: walk -->

## No cycles? You still need it

![Visits in a graph with no cycles and no visited set, step 1 of 4](../images/diamonds-1.svg)

No cycles this time, so the recursion will end. We visit A once.

<!-- People often think visited is only for cycles. -->

---

<!-- _class: walk -->

## No cycles? You still need it

![Visits in a graph with no cycles and no visited set, step 2 of 4](../images/diamonds-2.svg)

D is called from B **and** from C. That's **2** visits.

---

<!-- _class: walk -->

## No cycles? You still need it

![Visits in a graph with no cycles and no visited set, step 3 of 4](../images/diamonds-3.svg)

Each visit to D starts everything after it over again: **4** visits to G.

---

<!-- _class: walk -->

## No cycles? You still need it

![Visits in a graph with no cycles and no visited set, step 4 of 4](../images/diamonds-4.svg)

Every diamond doubles the work: **8** visits to J. After 30 diamonds, it's over a billion.

<!-- This is the multiple path problem. 30 diamonds have 91 vertices, and the last one would be visited 2^30 = 1,073,741,824 times. With a visited array, it's 91 visits. -->

---

<!-- _class: dark -->

## Try these by hand

1. How many edges does a tree with 50 vertices have?
2. A graph has 10 vertices and 9 edges. Does it have to be a tree?
3. Run the fixed visit on our graph, starting at **F**. What does it print?
4. Without visited, how many times is the last vertex in a chain of 10 diamonds visited?

<!-- 1: 49. 2: No. It could have a cycle and be disconnected, such as a ring of 9 vertices with one more vertex by itself. 3: F E B A D C. The example program checks this. 4: 2^10 = 1,024. -->

---

<!-- _class: dark -->

## What to Remember

- A tree is a graph that's **connected** and has **no cycles**. It has n − 1 edges.
- In a tree, there's exactly **one path** between any two vertices.
- On a graph, plain recursion can go around in **circles** forever.
- Mark a vertex **visited** before you look at its neighbors, even when there are no cycles.

<!-- With no cycles, recursion does end, but it can visit the same vertex a huge number of times. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### NEXT: REAL-WORLD APPLICATIONS

# Questions?

Where will you see graphs outside of class?
