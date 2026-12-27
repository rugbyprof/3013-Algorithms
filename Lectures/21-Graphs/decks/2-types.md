---
marp: true
theme: msu
size: 16:9
paginate: true
title: Types of graphs
description: Direction, weight, cycles, and other properties that decide which algorithms will work.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-graphs-dark.png)

<!-- _class: title -->

### GRAPHS 2 OF 5

## Types of graphs

Which kind of graph do you have?

<!-- Knowing the type matters because algorithms make assumptions. Topological sort needs a DAG. Dijkstra's algorithm needs weights that aren't negative. -->

---

<!-- _class: compact -->

## One graph can have several types

| Question                   | One answer | The other    |
| -------------------------- | ---------- | ------------ |
| Do edges have a direction? | directed   | undirected   |
| Do edges have numbers?     | weighted   | unweighted   |
| Is it all in one piece?    | connected  | disconnected |
| Can you go in a circle?    | cyclic     | acyclic      |
| How many edges are there?  | dense      | sparse       |

<!-- These are separate questions. A road map can be directed, weighted, connected, cyclic, and sparse all at once. -->

---

<!-- _class: walk -->

## Undirected and directed

![Undirected and directed](../images/direction.svg)

On the left you can go from B to A. On the right you can't.

<!-- Friendship goes both ways. Following someone doesn't. -->

---

<!-- _class: walk -->

## Weighted and unweighted

![A weighted graph](../images/weighted.svg)

Each edge has a number: a distance, a price, a time, or whatever the problem needs.

<!-- An unweighted graph only says whether two vertices are connected. You can treat it as a graph in which every weight is 1. -->

---

<!-- _class: walk -->

## Connected and disconnected

![Removing edges until the graph falls apart, step 1 of 3](../images/connected-1.svg)

You can get from any vertex to any other, so the graph is **connected**.

<!-- Before each step, ask whether the graph will still be connected. -->

---

<!-- _class: walk -->

## Connected and disconnected

![Removing edges until the graph falls apart, step 2 of 3](../images/connected-2.svg)

Remove BE. There is still a way around, through C.

---

<!-- _class: walk -->

## Connected and disconnected

![Removing edges until the graph falls apart, step 3 of 3](../images/connected-3.svg)

Remove EF. Nothing else reaches F, so the graph is now **disconnected**.

<!-- EF is called a bridge: an edge that disconnects the graph when you remove it. A disconnected graph is still one graph. -->

---

<!-- _class: walk -->

## Cyclic and acyclic

![One edge creates a cycle, step 1 of 6](../images/cyclic-1.svg)

There is no way to leave a vertex and come back without reusing an edge. This graph is **acyclic**.

<!-- Have students look for the cycle before you trace it. -->

---

<!-- _class: walk -->

## Cyclic and acyclic

![One edge creates a cycle, step 2 of 6](../images/cyclic-2.svg)

Add one edge, DE.

---

<!-- _class: walk -->

## Cyclic and acyclic

![One edge creates a cycle, step 3 of 6](../images/cyclic-3.svg)

Go from A to B.

---

<!-- _class: walk -->

## Cyclic and acyclic

![One edge creates a cycle, step 4 of 6](../images/cyclic-4.svg)

Go from B to E.

---

<!-- _class: walk -->

## Cyclic and acyclic

![One edge creates a cycle, step 5 of 6](../images/cyclic-5.svg)

Go from E to D.

---

<!-- _class: walk -->

## Cyclic and acyclic

![One edge creates a cycle, step 6 of 6](../images/cyclic-6.svg)

From D we are back at A. The graph is now **cyclic**.

<!-- A cycle needs at least three edges in a simple undirected graph. Going A to B and back to A doesn't count, because it reuses an edge. -->

---

## Directed acyclic graphs

A directed graph with no cycles is called a **DAG**.

If an arrow means "comes before," then a DAG is a plan that **can be carried out**:

- take one course before another
- build one file before another

How can we tell whether a directed graph has a cycle?

<!-- To be a cycle in a directed graph, the arrows all have to go the same way around. A→B, A→D, B→E, D→E looks like a loop, but you can't go around it. -->

---

<!-- _class: walk -->

## Is it a DAG?

![Finding out whether a directed graph has a cycle, step 1 of 8](../images/dag-1.svg)

Is there a cycle? Keep taking away a vertex that has **no arrows coming in**.

<!-- This is a preview of topological sort (Kahn's algorithm). Several orders can be correct: here, D could have come right after A. -->

---

<!-- _class: walk -->

## Is it a DAG?

![Finding out whether a directed graph has a cycle, step 2 of 8](../images/dag-2.svg)

Nothing points to **A**, so take it, along with the arrows that leave it.

---

<!-- _class: walk -->

## Is it a DAG?

![Finding out whether a directed graph has a cycle, step 3 of 8](../images/dag-3.svg)

Nothing points to **B**, so take it, along with the arrows that leave it.

---

<!-- _class: walk -->

## Is it a DAG?

![Finding out whether a directed graph has a cycle, step 4 of 8](../images/dag-4.svg)

Nothing points to **C**, so take it, along with the arrows that leave it.

---

<!-- _class: walk -->

## Is it a DAG?

![Finding out whether a directed graph has a cycle, step 5 of 8](../images/dag-5.svg)

Nothing points to **D**, so take it, along with the arrows that leave it.

---

<!-- _class: walk -->

## Is it a DAG?

![Finding out whether a directed graph has a cycle, step 6 of 8](../images/dag-6.svg)

Nothing points to **E**, so take it, along with the arrows that leave it.

---

<!-- _class: walk -->

## Is it a DAG?

![Finding out whether a directed graph has a cycle, step 7 of 8](../images/dag-7.svg)

We took everything, so there is no cycle. This is a **DAG**, and every arrow points forward in our list.

---

<!-- _class: walk -->

## Is it a DAG?

![Finding out whether a directed graph has a cycle, step 8 of 8](../images/dag-8.svg)

Turn one arrow around, from E to B. After A and D, everything has an arrow coming in. **We're stuck on a cycle.**

<!-- In a DAG there is always at least one vertex with no arrows coming in. If there weren't, you could walk backward along arrows forever, and with a limited number of vertices you'd have to repeat one. -->

---

<!-- _class: walk -->

## Complete graphs

![Growing a complete graph, step 1 of 5](../images/complete-1.svg)

One vertex, no edges.

<!-- A complete graph has an edge between every pair of vertices. K₅ is the complete graph with 5 vertices. -->

---

<!-- _class: walk -->

## Complete graphs

![Growing a complete graph, step 2 of 5](../images/complete-2.svg)

B has to connect to every vertex already there: **1** new edge.

---

<!-- _class: walk -->

## Complete graphs

![Growing a complete graph, step 3 of 5](../images/complete-3.svg)

C has to connect to every vertex already there: **2** new edges.

---

<!-- _class: walk -->

## Complete graphs

![Growing a complete graph, step 4 of 5](../images/complete-4.svg)

D has to connect to every vertex already there: **3** new edges.

---

<!-- _class: walk -->

## Complete graphs

![Growing a complete graph, step 5 of 5](../images/complete-5.svg)

E connects to all **4**, for a total of 5 × 4 / 2 = **10**. In general, **n(n − 1) / 2**.

<!-- n(n − 1)/2 is the most edges a simple undirected graph can have. Each of the n vertices has n − 1 edges, and that counts each edge twice. It's the handshaking lemma again. -->

---

<!-- _class: walk -->

## Bipartite graphs

![Splitting a graph into two groups, step 1 of 8](../images/bipartite-1.svg)

This is our graph without CE. Can we split it so that every edge goes **between** the groups?

<!-- Examples: students and the courses they take, or workers and the jobs they can do. This method is called 2-coloring. -->

---

<!-- _class: walk -->

## Bipartite graphs

![Splitting a graph into two groups, step 2 of 8](../images/bipartite-2.svg)

Put A in group 1.

---

<!-- _class: walk -->

## Bipartite graphs

![Splitting a graph into two groups, step 3 of 8](../images/bipartite-3.svg)

A's neighbors have to go in group 2.

---

<!-- _class: walk -->

## Bipartite graphs

![Splitting a graph into two groups, step 4 of 8](../images/bipartite-4.svg)

Their neighbors have to go in group 1.

---

<!-- _class: walk -->

## Bipartite graphs

![Splitting a graph into two groups, step 5 of 8](../images/bipartite-5.svg)

F goes in group 2. Nothing went wrong, so the graph is **bipartite**.

---

<!-- _class: walk -->

## Bipartite graphs

![Splitting a graph into two groups, step 6 of 8](../images/bipartite-6.svg)

It's easier to see if we move the vertices...

---

<!-- _class: walk -->

## Bipartite graphs

![Splitting a graph into two groups, step 7 of 8](../images/bipartite-7.svg)

...into two columns. Same graph, but now every edge crosses the middle.

---

<!-- _class: walk -->

## Bipartite graphs

![Splitting a graph into two groups, step 8 of 8](../images/bipartite-8.svg)

Put CE back, and it joins two vertices in the **same** group. B, C, and E form a triangle, so no split works.

<!-- A graph is bipartite exactly when it has no cycle with an odd number of edges. -->

---

<!-- _class: walk -->

## Sparse and dense

![Sparse and dense](../images/density.svg)

Both graphs have 8 vertices.

<!-- There is no exact cutoff. Sparse usually means |E| is close to |V|. Dense means it's close to |V|². -->

---

<!-- _class: compact -->

## Why density matters

For a graph with 10,000 vertices:

| How we store it  | Space  |        30,000 edges |
| ---------------- | ------ | ------------------: |
| Adjacency matrix | V²     | 100,000,000 entries |
| Adjacency lists  | V + 2E |      70,000 entries |

Most real graphs are **sparse**, so we usually store them as lists.

> An algorithm that takes O(V²) and one that takes O(E log V) can trade places when the density changes.

<!-- An adjacency list stores each undirected edge twice, once for each end: 10,000 + 60,000 = 70,000. We'll look at both ways to store a graph when we write the algorithms. -->

---

<!-- _class: walk -->

## Simple graphs and multigraphs

![Parallel edges and self-loops, step 1 of 3](../images/multigraph-1.svg)

At most one edge between two vertices, and no vertex connected to itself: a **simple graph**.

<!-- Two different flights between the same cities would be parallel edges. A web page that links to itself is a self-loop. -->

---

<!-- _class: walk -->

## Simple graphs and multigraphs

![Parallel edges and self-loops, step 2 of 3](../images/multigraph-2.svg)

Two edges between the same vertices are **parallel edges**. That makes it a **multigraph**.

---

<!-- _class: walk -->

## Simple graphs and multigraphs

![Parallel edges and self-loops, step 3 of 3](../images/multigraph-3.svg)

A **self-loop** connects a vertex to itself. It adds **2** to the degree, one for each end.

<!-- The handshaking lemma still works, because a loop has two ends. Definitions vary: some books allow loops in a multigraph, and others call that a pseudograph. In this course, a graph is simple unless we say otherwise. -->

---

<!-- _class: dark -->

## Try these by hand

1. How many edges does a complete graph with 7 vertices have?
2. Five vertices are connected in a ring. Is the graph bipartite?
3. Is 1 → 2, 2 → 3, 1 → 3, 3 → 4, 4 → 2 a DAG?
4. A graph has 1,000 vertices and 3,000 edges. Is it sparse or dense?

<!-- 1: 7 × 6 / 2 = 21. 2: No. The ring has an odd number of edges, so the last vertex is next to both groups. 3: No. 2 → 3 → 4 → 2 is a cycle. You can take 1, and then you're stuck. 4: Sparse. It could have 499,500 edges. -->

---

<!-- _class: dark -->

## What to Remember

- Edges can have a **direction**, a **weight**, both, or neither.
- A **DAG** is directed and has no cycles, so its vertices can be put in order.
- A **bipartite** graph has two groups, and every edge goes between them.
- **Density** compares the edges you have with the most you could have, and it affects which algorithm is faster.

<!-- One graph can be several of these at once. Ask for a graph that is directed, weighted, and acyclic. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### NEXT: PATHS AND CONNECTIVITY

# Questions?

How do we get from one vertex to another?
