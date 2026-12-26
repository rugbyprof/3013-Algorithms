<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L21-Graphs
name: L21-Graphs
title: Introduction to graphs
description: Graph vocabulary, types, paths, and connectivity, with step-by-step animated
  slides and real-world examples.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# Introduction to graphs

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

A graph is a set of things and the connections between them. Roads, friendships, web links, and course prerequisites are all graphs, and one set of algorithms works on all of them. This lesson covers the vocabulary and ideas you need before you study those algorithms.

## The slides

| Part | Topic | Slides | What moves |
| :---: | --- | --- | --- |
| 1 | [Graph fundamentals](#1-graph-fundamentals) | [HTML](./decks/1-fundamentals.html) · [PDF](./decks/1-fundamentals.pdf) · [source](./decks/1-fundamentals.md) | Building a graph, counting degrees |
| 2 | [Types of graphs](#2-types-of-graphs) | [HTML](./decks/2-types.html) · [PDF](./decks/2-types.pdf) · [source](./decks/2-types.md) | Making a cycle, testing for a DAG, splitting a graph in two |
| 3 | [Paths and connectivity](#3-paths-and-connectivity) | [HTML](./decks/3-paths.html) · [PDF](./decks/3-paths.pdf) · [source](./decks/3-paths.md) | Walks, trails, paths, finding components |
| 4 | [Trees and graphs](#4-trees-and-graphs) | [HTML](./decks/4-trees.html) · [PDF](./decks/4-trees.pdf) · [source](./decks/4-trees.md) | Recursion on a tree, then on a graph, then fixed |
| 5 | [Real-world applications](#5-real-world-applications) | [HTML](./decks/5-applications.html) · [PDF](./decks/5-applications.pdf) · [source](./decks/5-applications.md) | Rerouting, scheduling, solving a maze, crawling the web |

Step through an animation with the arrow keys, forward or back. **Gold** is what's happening now, and **dark red** is what's already done. GitHub shows HTML files as code, so download those to run them, or use the PDFs.

You should already know [recursion](../08-Recursion/) and [binary search trees](../15-Binary_Search_Trees/). After this lesson you should be able to:

- describe a graph using the correct terms
- decide which type of graph fits a problem
- tell a walk, a trail, and a path apart
- find the connected components of a graph
- explain why graph traversals need to track visited vertices
- turn a real problem into a graph

---

## 1. Graph fundamentals

A graph is a pair of sets, **G = (V, E)**. V holds the **vertices** (also called nodes), and E holds the **edges**, which connect pairs of vertices.

Most of the examples use this graph:

![Six vertices and seven edges: AB, AD, BC, BE, CE, DE, EF](./images/build-4.svg)

| Term | Meaning | In our graph |
| --- | --- | --- |
| **Order**, \|V\| | How many vertices | 6 |
| **Size**, \|E\| | How many edges | 7 |
| **Adjacent** | Two vertices connected by an edge | A and B |
| **Incident** | An edge and a vertex at one of its ends | AB is incident to A |
| **Neighborhood**, N(v) | All the vertices adjacent to v | N(B) = {A, C, E} |
| **Degree**, deg(v) | How many edge ends touch v | deg(B) = 3 |

Where you draw the vertices doesn't matter. Two drawings with the same V and E are the same graph.

### The handshaking lemma

> The sum of all the degrees is 2|E|.

Every edge has two ends, so it adds 1 to the degree of two vertices.

![The degrees are 2, 3, 2, 2, 4, and 1, which add up to 14](./images/handshake-8.svg)

So the sum is always even, and the number of vertices with an odd degree is always even too. It also means that looking at every neighbor of every vertex takes 2|E| steps, which is why many graph algorithms run in **O(V + E)** time.

### In-degree and out-degree

When edges have a direction, we count them separately. The **in-degree** is the number of edges coming in, and the **out-degree** is the number going out. Every edge leaves one vertex and enters another, so each total equals |E|.

![The directed version of the graph with a table of in-degrees and out-degrees](./images/inout-8.svg)

---

## 2. Types of graphs

These are separate questions, so one graph can have several of these properties. A road map can be directed, weighted, connected, cyclic, and sparse.

| Type | Meaning |
| --- | --- |
| **Undirected** | Edges go both ways, like friendships |
| **Directed** | Edges go one way, like following someone |
| **Weighted** | Each edge has a number, such as a distance or a price |
| **Unweighted** | Edges are just there or not there |
| **Connected** | You can get from any vertex to any other |
| **Disconnected** | The graph is in two or more pieces |
| **Cyclic** | You can leave a vertex and return without reusing an edge |
| **Acyclic** | There are no cycles |
| **DAG** | A directed graph with no cycles |
| **Complete**, Kₙ | Every pair of vertices has an edge |
| **Bipartite** | The vertices split into two groups, and every edge goes between them |
| **Sparse** | Few of the possible edges are there |
| **Dense** | Most of the possible edges are there |
| **Simple** | No self-loops and no parallel edges |
| **Multigraph** | Can have parallel edges |

**DAGs.** If an arrow means "comes before," a DAG is a plan that can be carried out. To check for a cycle, keep taking away a vertex that has no arrows coming in. If you can take them all, it's a DAG. If you get stuck, there is a cycle among the vertices that are left.

![Stuck on the cycle B, C, E after taking A and D](./images/dag-8.svg)

**Complete graphs.** Each of n vertices has n − 1 edges, and that counts every edge twice. So Kₙ has **n(n − 1) / 2** edges, the most a simple undirected graph can have.

**Bipartite graphs.** Put a vertex in group 1, its neighbors in group 2, their neighbors in group 1, and so on. If an edge ever joins two vertices in the same group, the graph isn't bipartite. That happens exactly when there is a cycle with an odd number of edges.

![The graph without edge CE, redrawn in two columns](./images/bipartite-7.svg)

**Sparse and dense.** There's no exact cutoff, but it affects how you store a graph. With 10,000 vertices and 30,000 edges, an adjacency matrix has 100 million entries, and adjacency lists have 70,000.

**Self-loops and parallel edges.** A self-loop connects a vertex to itself and adds 2 to its degree. Parallel edges connect the same two vertices. In this course, a graph is simple unless we say otherwise.

---

## 3. Paths and connectivity

| Name | Can repeat a vertex? | Can repeat an edge? | From D to F |
| --- | :---: | :---: | --- |
| **Walk** | yes | yes | D, E, B, E, F |
| **Trail** | yes | no | D, E, B, C, E, F |
| **Path** | no | no | D, A, B, E, F |
| **Cycle** | only the first, at the end | no | B, C, E, B (ends where it starts) |

A **path** is a series of vertices and edges in which none repeat. If it crosses a vertex more than once but never reuses an edge, it's a **trail**.

> **Other definitions:** many algorithms books let a "path" repeat vertices and edges, and call one with no repeated vertices a **simple path**. Some discrete math books use "simple path" for one with no repeated *edges*, which is our trail. These are all in respected textbooks, so check which meaning a book is using.

### Length and cost

**Length** is the number of edges. **Cost** is the sum of the weights. The path with the fewest edges isn't always the cheapest:

![The path A, B, C, E, F has 4 edges and costs 8. The path A, D, E, F has 3 edges and costs 12.](./images/cost-7.svg)

### Connectivity

- A vertex is **reachable** from another if there is a path to it.
- A **connected component** is a piece of an undirected graph in which every vertex can reach every other. It includes everything that can be reached.

To find the components, start at any vertex that hasn't been reached, mark everything reachable from it, and repeat.

![Three components: A B C D, E F G, and H by itself](./images/components-6.svg)

Directed graphs have two kinds of connectivity:

- **Weakly connected:** it would be connected if you ignored the arrows.
- **Strongly connected:** every vertex can reach every other by following the arrows.

---

## 4. Trees and graphs

A **tree** is an undirected graph that is connected and has no cycles. With n vertices, it always has n − 1 edges. Take one away and it falls apart. Add one and you make a cycle.

| | Tree | Graph |
| --- | --- | --- |
| Edges | exactly n − 1 | any number |
| Cycles | never | maybe |
| Connected | always | maybe |
| Paths between two vertices | exactly 1 | 0, 1, or many |
| Parents and children | once you choose a root | no |

### How recursion goes wrong

This works on a tree, because every call goes down a level:

```cpp
void visit(int v) {
    cout << name[v];
    for (int u : children[v])
        visit(u);
}
```

A graph has neighbors instead of children. If you change `children` to `neighbors`, A calls B, B calls A, and it never stops:

![The call stack fills with A, B, A, B](./images/runaway-6.svg)

The fix is to remember where you've been, and to mark a vertex **before** you look at its neighbors:

```cpp
void visit(int v) {
    visited[v] = true;
    cout << name[v];
    for (int u : neighbors[v])
        if (!visited[u])
            visit(u);
}
```

This is **depth-first search**. It visits each vertex once and runs in O(V + E) time.

### You need it even without cycles

In this graph there are no cycles, so the first version does stop. But every diamond doubles the work:

![Three diamonds in a row. The last vertex is visited 8 times.](./images/diamonds-4.svg)

After 30 diamonds, the last vertex is visited more than a billion times. The graph has only 91 vertices.

### Run it

[visited.cpp](./examples/visited.cpp) shows all three behaviors:

```bash
cd examples
g++ -std=c++17 visited.cpp -o visited && ./visited
```

```text
Sum of the degrees:   14
Without visited:      ABABABABABAB... (stopped after 12 calls)
With visited, from A: ABCEDF
With visited, from F: FEBADC

No cycles, but no visited set either:
  1 diamonds, 4 vertices: 5 calls
  2 diamonds, 7 vertices: 13 calls
  3 diamonds, 10 vertices: 29 calls
  10 diamonds, 31 vertices: 4093 calls
  20 diamonds, 61 vertices: 4194301 calls
```

---

## 5. Real-world applications

To turn a problem into a graph, ask what the vertices are, what the edges are, and whether the edges have a direction or a weight.

| Problem | Vertices | Edges | Directed? | Weighted? | A question to ask |
| --- | --- | --- | --- | --- | --- |
| Social network | people | friendships | no | no | Who has the most friends in common with me? |
| GPS | intersections | roads | for one-way streets | minutes or miles | What's the fastest route? |
| Computer network | computers, routers | links | usually no | speed | Is there another way around? |
| Course prerequisites | courses | "take this first" | yes | no | How many semesters do I need? |
| Airline routes | airports | flights | usually no | price or time | What's the fewest flights? |
| Dependencies | modules | "build this first" | yes | no | What order works? |
| Game map | open squares | neighboring squares | no | if terrain varies | What's the shortest route? |
| Web crawling | pages | links | yes | no | What can I reach from here? |

A game map is a graph even though nobody drew one. Here, each number is the distance from the start:

![A grid with walls. The goal is 15 steps from the start.](./images/game-8.svg)

---

## Practice

Questions 5 and 6 use [the graph from part 1](#1-graph-fundamentals).

1. V = {1, 2, 3, 4, 5} and E = {12, 13, 23, 34}. Find the order, the size, and the degree of each vertex.
2. Can a graph have the degrees 3, 3, 2, 2, 1?
3. How many edges does K₇ have?
4. Is 1 → 2, 2 → 3, 1 → 3, 3 → 4, 4 → 2 a DAG?
5. Is each of these a walk, a trail, or a path? Give the strictest answer. (a) A, B, E, B, C (b) C, E, D, A, B, E (c) A, D, E, C
6. Run the fixed `visit` starting at F, with neighbors in alphabetical order. What does it print?
7. A graph has 10 vertices and 9 edges. Does it have to be a tree?
8. You're scheduling final exams so that no student has two at once. What are the vertices and edges?

<details>
<summary>Answers</summary>

1. Order 5, size 4. The degrees are 2, 2, 3, 1, and 0, which add up to 8.
2. No. They add up to 11, and the sum has to be even.
3. 7 × 6 / 2 = 21.
4. No. 2 → 3 → 4 → 2 is a cycle.
5. (a) A walk, because it repeats BE. (b) A trail, because it repeats E but no edge. (c) A path.
6. F E B A D C
7. No. It could be a ring of 9 vertices with one more vertex by itself.
8. The vertices are courses. Two courses have an edge if any student is taking both, so courses that are adjacent need different times.

</details>

## What's next

[Graph_Algorithms](../22-Graph_Algorithms/) has material on BFS, DFS, Dijkstra's algorithm, and minimum spanning trees.

## What's in this folder

| Item | What it is |
| --- | --- |
| [decks/](./decks/) | The five slide decks, with speaker notes in the `.md` files |
| [examples/](./examples/) | C++ code |
| [images/](./images/) | Every animation frame, numbered in order |
| [tools/figures.mjs](./tools/figures.mjs) | Draws the frames by running the algorithms |
| [topics.md](./topics.md) | The outline for this lesson |

### Changing the slides

Edit text in `decks/*.md`. To change a picture, edit `tools/figures.mjs`. Slide captions are in the deck files, so update those too if an example changes.

```bash
npm ci
npm run figures     # only if you changed a picture
npm run build       # makes the HTML and PDF files
```
