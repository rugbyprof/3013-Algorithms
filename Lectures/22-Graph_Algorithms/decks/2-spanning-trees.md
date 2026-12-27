---
marp: true
theme: msu
size: 16:9
paginate: true
title: Minimum spanning trees
description: Connect everything, as cheaply as you can.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-graph-algorithms-dark.png)

<!-- _class: title -->

### GRAPH ALGORITHMS 2 OF 3

## Minimum spanning trees

What is the least cable that reaches every house?

<!-- Second of three decks, for Wednesday, April 14: union-find, Kruskal, Prim. The example is the A to G graph in kruskals_prims.ppt, which came from Wikipedia. The PowerPoint's first graph, a to i, has the same weights as the worksheets, so this deck doesn't use it. -->

---

## The problem

You're running cable to 7 houses. You know what each possible cable costs. Connect them all for the **least total**.

- You never need a **cycle**. Take one cable out of it, and everything is still connected.
- So the answer is a **tree**: 7 vertices and **6 edges**.

A tree that reaches every vertex is a **spanning tree**. The cheapest one is a **minimum spanning tree**, or MST.

<!-- From the last lecture: a tree with n vertices has n - 1 edges. The graph has to be connected and undirected. -->

---

<!-- _class: walk -->

## Two spanning trees

![The one at the left has a total of 56, and the one at the right has 39.](../images/spanning.svg)

Same graph, 6 edges each. How do you find the best one without trying them all?

<!-- This small graph already has more than a hundred spanning trees. A complete graph with 10 vertices has 100 million. That's Cayley's formula: n to the n - 2. -->

---

<!-- _class: dark -->

## Being greedy works here

Split the vertices into two sides, any way you like. That's a **cut**.

The tree has to cross the cut somewhere. So the **lightest edge** that crosses it is always a **safe** choice.

Both algorithms use this, in different ways:

- **Kruskal**: take the lightest edge anywhere that doesn't make a cycle.
- **Prim**: grow one tree, always by its lightest edge out.

<!-- The reason: suppose an MST doesn't use the lightest edge across the cut. Add it, and you get a cycle, which crosses the cut a second time. Take that heavier or equal edge out. You still have a spanning tree, and it didn't get more expensive. The PowerPoint calls this a safe edge and a light edge. Greedy doesn't always work, so this is worth proving. -->

---

<!-- _class: walk -->

## Kruskal: sort the edges

![The graph, the sorted edges, and the groups.](../images/kruskal-0.svg)

Every vertex starts in its own **group**. Go through the edges from lightest to heaviest.

<!-- AD and CE are tied, and so are some others. Any order is fine for ties. -->

---

<!-- _class: walk -->

## AD, 5

![The graph, the sorted edges, and the groups.](../images/kruskal-1.svg)

A and D are in different groups. **Take it**, and join them.

<!-- Ask: same group, or different? -->

---

<!-- _class: walk -->

## CE, 5

![The graph, the sorted edges, and the groups.](../images/kruskal-2.svg)

Different groups. **Take it.**

<!-- The two pieces are not connected to each other. Kruskal grows a forest. -->

---

<!-- _class: walk -->

## DF, 6

![The graph, the sorted edges, and the groups.](../images/kruskal-3.svg)

**Take it.**

<!-- Ask: same group, or different? -->

---

<!-- _class: walk -->

## AB, 7

![The graph, the sorted edges, and the groups.](../images/kruskal-4.svg)

**Take it.**

<!-- Ask: same group, or different? -->

---

<!-- _class: walk -->

## BE, 7

![The graph, the sorted edges, and the groups.](../images/kruskal-5.svg)

**Take it.** Now only G is left out.

<!-- This joins two larger groups. -->

---

<!-- _class: walk -->

## BC, 8

![The graph, the sorted edges, and the groups.](../images/kruskal-6.svg)

B and C are in the **same group** already. This would make a cycle, so **skip it**.

<!-- The cycle would be B, C, E. -->

---

<!-- _class: walk -->

## EF, 8

![The graph, the sorted edges, and the groups.](../images/kruskal-7.svg)

Same group. Skip it.

<!-- Ask: same group, or different? -->

---

<!-- _class: walk -->

## BD, 9

![The graph, the sorted edges, and the groups.](../images/kruskal-8.svg)

Same group. Skip it.

<!-- Ask: same group, or different? -->

---

<!-- _class: walk -->

## EG, 9

![The graph, the sorted edges, and the groups.](../images/kruskal-9.svg)

**Take it.** That makes 6 edges, so we can stop. The total is **39**.

<!-- We never look at FG or DE. -->

---

<!-- _class: compact -->

## How do you check the groups?

You could run a search to see if two vertices are connected. But you'd do that for **every edge**.

**Union-find** is much faster. Each vertex has a **parent**, and the one at the top is the group's name.

```cpp
int find(int v) {
    while (parent[v] != v) v = parent[v];
    return v;
}
```

Two vertices are in the same group if `find` gives the **same answer**.

<!-- To start, each vertex is its own parent. The version in graph.hpp also shortens the path as it goes, by pointing each vertex at its grandparent. -->

---

<!-- _class: walk -->

## Joining two groups

![A is the parent of D, and D is the parent of F. C is the parent of E. After joining them, C points to A.](../images/union.svg)

This is edge **BE**. The top of B's group is A, and the top of E's is C. So make **C point to A**.

<!-- You join the two tops, not B and E themselves. Put the smaller group under the larger one, so that the trees stay short. With that and the shortening, each operation takes almost constant time. -->

---

## Kruskal, in code

```cpp
sort edges by weight;
UnionFind groups(n);
for (Edge e : edges)
    if (groups.join(e.from, e.to))      // false if they're already together
        tree.push_back(e);
```

The sort takes **O(E log E)**, and everything else is quicker than that.

<!-- E is at most V squared, so log E is at most 2 log V, and O(E log E) is the same as O(E log V). -->

---

<!-- _class: walk -->

## Prim: start anywhere

![The graph, and the edges that leave the tree.](../images/prim-0.svg)

Start at **D**. Four edges leave the tree. The lightest is **AD**.

<!-- The gold edges cross the cut between the tree and everything else. -->

---

<!-- _class: walk -->

## Add AD

![The graph, and the edges that leave the tree.](../images/prim-1.svg)

A is in the tree. Now **DF** is the lightest edge out.

<!-- AB is new on the list. -->

---

<!-- _class: walk -->

## Add DF

![The graph, and the edges that leave the tree.](../images/prim-2.svg)

Now **AB**.

<!-- Ask for the lightest edge out. -->

---

<!-- _class: walk -->

## Add AB

![The graph, and the edges that leave the tree.](../images/prim-3.svg)

Now **BE**. BD is gone from the list, because both ends are in the tree.

<!-- Ask for the lightest edge out. -->

---

<!-- _class: walk -->

## Add BE

![The graph, and the edges that leave the tree.](../images/prim-4.svg)

Now **CE**.

<!-- DE and EF are off the list too. -->

---

<!-- _class: walk -->

## Add CE

![The graph, and the edges that leave the tree.](../images/prim-5.svg)

Now **EG**.

<!-- Ask for the lightest edge out. -->

---

<!-- _class: walk -->

## Add EG

![The graph, and the edges that leave the tree.](../images/prim-6.svg)

Everything is in the tree. The total is **39** again.

<!-- The same tree as Kruskal, in a different order. With ties, the two could give different trees, but the total is always the same. -->

---

<!-- _class: compact -->

## Prim, in code

```cpp
add(start);
while (!q.empty()) {                // a min-heap of edges
    Edge e = q.top();
    q.pop();
    if (inTree[e.to]) continue;     // both ends are in already
    tree.push_back(e);
    add(e.to);
}
```

`add(v)` marks v, and pushes each of its edges to a vertex that isn't in the tree. With a heap, it takes **O(E log V)**.

<!-- The PowerPoint keeps a heap of vertices instead, and lowers their keys with decrease-key. std::priority_queue can't do that, so we push extra edges and skip the old ones when they come out. The time is the same. -->

---

<!-- _class: compact -->

## Kruskal or Prim?

|                 | Kruskal                  | Prim       |
| --------------- | ------------------------ | ---------- |
| Grows           | Many pieces that join up | One tree   |
| Needs           | Sorted edges, union-find | A heap     |
| Time            | O(E log V)               | O(E log V) |
| 600,000 edges   | 27 ms                    | 55 ms      |
| 5 million edges | 201 ms                   | 652 ms     |

Kruskal is a good choice if you have a list of edges. For a very **dense** graph, there's a version of Prim with no heap that takes O(V²).

<!-- From make compare, on one Mac, with 200,000 and 5,000 vertices. Books often say that Prim is better for dense graphs. That's the version without a heap. Ours pushes every edge into the heap. Baruvka's algorithm is a third way: see the student algorithms folder. -->

---

## Your turn

Edges: PQ 4, PR 1, QR 2, QS 5, RS 8, ST 3, RT 9

1. Use Kruskal. Which edges do you take, in order? Which do you skip?
2. Use Prim from **T**. In what order do you add edges?
3. What's the total?
4. Is the path from P to T **in the tree** the cheapest path from P to T?

<!-- 1. PR 1, QR 2, ST 3, then skip PQ 4, then QS 5. That's 4 edges, so stop. 2. ST 3, QS 5, QR 2, PR 1. 3. 11. 4. No. In the tree it's P, R, Q, S, T, which costs 11. P, R, T costs 10. An MST makes the total small, not each path. That's the next deck. -->

---

<!-- _class: dark -->

## What to Remember

- A spanning tree has **V − 1** edges and no cycles.
- **Kruskal**: lightest edge first, and skip it if it makes a cycle.
- **Prim**: grow one tree by its lightest edge out.
- **Union-find** answers "same group?" very quickly.

Next: the cheapest way from **one place to another**.

<!-- Worksheet: handouts/prim-kruskal-worksheet.pdf. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
