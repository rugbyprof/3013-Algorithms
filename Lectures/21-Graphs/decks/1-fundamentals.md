---
marp: true
theme: msu
size: 16:9
paginate: true
title: Graph fundamentals
description: What a graph is, and the words we use to describe one.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-graphs-dark.png)

<!-- _class: title -->

### GRAPHS 1 OF 5

## Graph fundamentals

How do you describe a map, a friendship, and a maze with the same idea?

<!-- This is the first of five decks. The same six-vertex graph appears in most of them. In every animation, gold is what's happening now and dark red is what's already done. Use the arrow keys to step through the frames. -->

---

## What do these have in common?

- Cities, and the roads between them
- People, and who is friends with whom
- Web pages, and the links between them
- Courses, and which ones you have to take first

Each one is a set of **things** and the **connections** between them.

> That's all a graph is.

<!-- This isn't the graph of a function, with an x-axis and a y-axis. Ask for more examples before moving on. The last deck covers eight of them. -->

---

## The definition

A graph is a pair of sets: **G = (V, E)**

| Symbol | Name | Meaning |
| --- | --- | --- |
| V | vertices, or nodes | the things |
| E | edges | pairs of vertices that are connected |
| \|V\| | order | how many vertices |
| \|E\| | size | how many edges |

<!-- One vertex, two vertices. V can't usually be empty; E can. AB is shorthand for the edge between A and B. In an undirected graph, AB and BA are the same edge. -->

---

<!-- _class: walk -->

## Building a graph

![Building a graph, step 1 of 4](../images/build-1.svg)

Six **vertices** and no edges. This is already a graph.

<!-- The positions on the screen aren't part of the graph. Only V and E are. -->

---

<!-- _class: walk -->

## Building a graph

![Building a graph, step 2 of 4](../images/build-2.svg)

Add an **edge** between A and B. The order stays 6, and the size is now 1.

---

<!-- _class: walk -->

## Building a graph

![Building a graph, step 3 of 4](../images/build-3.svg)

Add two more. An edge always connects vertices that are already there.

---

<!-- _class: walk -->

## Building a graph

![Building a graph, step 4 of 4](../images/build-4.svg)

The finished graph has order **6** and size **7**. We'll use it in every deck.

<!-- Ask students to redraw this with the vertices somewhere else. It's still the same graph. -->

---

<!-- _class: walk -->

## Neighbors of a vertex

![The neighborhood of B, step 1 of 3](../images/neighbors-1.svg)

Start with one vertex, **B**.

<!-- Vertices are adjacent to vertices. Edges are incident to vertices. -->

---

<!-- _class: walk -->

## Neighbors of a vertex

![The neighborhood of B, step 2 of 3](../images/neighbors-2.svg)

An edge is **incident** to B if B is one of its ends. There are three.

---

<!-- _class: walk -->

## Neighbors of a vertex

![The neighborhood of B, step 3 of 3](../images/neighbors-3.svg)

The vertices at the other ends are **adjacent** to B. Together they are its **neighborhood**.

<!-- Now have them find N(E): B, C, D, F. Is D adjacent to B? No. -->

---

## Degree

The **degree** of a vertex is the number of edge ends that touch it.

| Vertex | A | B | C | D | E | F |
| --- | --- | --- | --- | --- | --- | --- |
| Degree | 2 | 3 | 2 | 2 | 4 | 1 |

What do the degrees add up to? Is it a coincidence that we have 7 edges?

<!-- 14. We say "edge ends" and not "edges" because a self-loop counts twice. Without loops, degree is the same as the number of incident edges. The next animation builds the graph again and keeps count. -->

---

<!-- _class: walk -->

## The handshaking lemma

![Counting degrees one edge at a time, step 1 of 8](../images/handshake-1.svg)

The number under each vertex is its **degree**. With no edges, they are all 0.

<!-- Ask students to predict the sum before each step. -->

---

<!-- _class: walk -->

## The handshaking lemma

![Counting degrees one edge at a time, step 2 of 8](../images/handshake-2.svg)

Add AB. Both A and B go up by 1, so the sum goes up by **2**.

---

<!-- _class: walk -->

## The handshaking lemma

![Counting degrees one edge at a time, step 3 of 8](../images/handshake-3.svg)

Add AD. Both A and D go up by 1, so the sum goes up by **2**.

---

<!-- _class: walk -->

## The handshaking lemma

![Counting degrees one edge at a time, step 4 of 8](../images/handshake-4.svg)

Add BC. Both B and C go up by 1, so the sum goes up by **2**.

---

<!-- _class: walk -->

## The handshaking lemma

![Counting degrees one edge at a time, step 5 of 8](../images/handshake-5.svg)

Add BE. Both B and E go up by 1, so the sum goes up by **2**.

---

<!-- _class: walk -->

## The handshaking lemma

![Counting degrees one edge at a time, step 6 of 8](../images/handshake-6.svg)

Add CE. Both C and E go up by 1, so the sum goes up by **2**.

---

<!-- _class: walk -->

## The handshaking lemma

![Counting degrees one edge at a time, step 7 of 8](../images/handshake-7.svg)

Add DE. Both D and E go up by 1, so the sum goes up by **2**.

---

<!-- _class: walk -->

## The handshaking lemma

![Counting degrees one edge at a time, step 8 of 8](../images/handshake-8.svg)

After 7 edges the degrees add up to **14**, exactly twice the number of edges.

<!-- If people shake hands, count each person's handshakes. The total is twice the number of handshakes, because each one involves two people. -->

---

## What the lemma tells us

> The sum of the degrees is 2|E|.

- The sum is always **even**.
- The number of vertices with an **odd** degree is also even.
- Looking at every neighbor of every vertex takes 2|E| steps. That's why so many graph algorithms are **O(V + E)**.

<!-- Can five people each shake hands with exactly three others? No: 5 × 3 = 15 is odd. The last point matters later, when we analyze BFS and DFS with an adjacency list. -->

---

<!-- _class: walk -->

## In-degree and out-degree

![Counting in-degree and out-degree, step 1 of 8](../images/inout-1.svg)

Now every edge has a direction. We'll count them one at a time.

<!-- We gave each of our seven edges a direction. Edges in a directed graph are sometimes called arcs. -->

---

<!-- _class: walk -->

## In-degree and out-degree

![Counting in-degree and out-degree, step 2 of 8](../images/inout-2.svg)

A → B adds 1 to the **out-degree** of A and 1 to the **in-degree** of B.

---

<!-- _class: walk -->

## In-degree and out-degree

![Counting in-degree and out-degree, step 3 of 8](../images/inout-3.svg)

A → D adds 1 to the **out-degree** of A and 1 to the **in-degree** of D.

---

<!-- _class: walk -->

## In-degree and out-degree

![Counting in-degree and out-degree, step 4 of 8](../images/inout-4.svg)

B → C adds 1 to the **out-degree** of B and 1 to the **in-degree** of C.

---

<!-- _class: walk -->

## In-degree and out-degree

![Counting in-degree and out-degree, step 5 of 8](../images/inout-5.svg)

C → E adds 1 to the **out-degree** of C and 1 to the **in-degree** of E.

---

<!-- _class: walk -->

## In-degree and out-degree

![Counting in-degree and out-degree, step 6 of 8](../images/inout-6.svg)

D → E adds 1 to the **out-degree** of D and 1 to the **in-degree** of E.

---

<!-- _class: walk -->

## In-degree and out-degree

![Counting in-degree and out-degree, step 7 of 8](../images/inout-7.svg)

E → B adds 1 to the **out-degree** of E and 1 to the **in-degree** of B.

---

<!-- _class: walk -->

## In-degree and out-degree

![Counting in-degree and out-degree, step 8 of 8](../images/inout-8.svg)

E → F is the last one. Every edge leaves one vertex and enters one, so both totals equal **|E| = 7**.

<!-- A has in-degree 0, so nothing leads to it. F has out-degree 0, so once you get there you can't leave. -->

---

<!-- _class: dark -->

## Try these by hand

1. V = {1, 2, 3, 4, 5} and E = {12, 13, 23, 34}. What are the order and the size?
2. What is the neighborhood of 3?
3. List the degrees. Do they add up to 2|E|?
4. Can a graph have the degrees 3, 3, 2, 2, 1?

<!-- 1: order 5, size 4. 2: {1, 2, 4}. 3: 2, 2, 3, 1, 0, which add up to 8. Vertex 5 is easy to miss. 4: No. The sum is 11, which is odd. -->

---

<!-- _class: dark -->

## What to Remember

- A graph is a set of **vertices** and a set of **edges**.
- **Order** is the number of vertices, and **size** is the number of edges.
- The degrees add up to **2|E|**, so the sum is always even.
- In a directed graph, the in-degrees and the out-degrees each add up to **|E|**.

<!-- Quick check: can a graph have exactly one vertex with an odd degree? No, because the sum has to be even. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### NEXT: TYPES OF GRAPHS

# Questions?

What makes one graph different from another?
