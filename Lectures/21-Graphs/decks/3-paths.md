---
marp: true
theme: msu
size: 16:9
paginate: true
title: Paths and connectivity
description: How to get from one vertex to another, and what to do when you can't.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-graphs-dark.png)

<!-- _class: title -->

### GRAPHS 3 OF 5

## Paths and connectivity

Can you get there from here?

<!-- Walk, trail, and path are easy to mix up. The deck does the same trip, D to F, all three ways. -->

---

## Three ways to get from D to F

| Name | Can repeat a vertex? | Can repeat an edge? |
| --- | --- | --- |
| **Walk** | yes | yes |
| **Trail** | yes | no |
| **Path** | no | no |

Each one is stricter than the one above it. Every path is a trail, and every trail is a walk.

<!-- If you don't repeat a vertex, you can't repeat an edge. That's why there is no "no, yes" row. Definitions of path vary: see the slide after the animations. -->

---

<!-- _class: walk -->

## A walk

![A walk from D to F, step 1 of 5](../images/walk-1.svg)

A **walk** goes from vertex to vertex along edges. There are no other rules. Start at D.

<!-- Watch the list of repeats on the right. -->

---

<!-- _class: walk -->

## A walk

![A walk from D to F, step 2 of 5](../images/walk-2.svg)

Move to E.

---

<!-- _class: walk -->

## A walk

![A walk from D to F, step 3 of 5](../images/walk-3.svg)

Move to B.

---

<!-- _class: walk -->

## A walk

![A walk from D to F, step 4 of 5](../images/walk-4.svg)

Go back to E. We used **BE twice**, and a walk allows that.

---

<!-- _class: walk -->

## A walk

![A walk from D to F, step 5 of 5](../images/walk-5.svg)

Finish at F. This walk has length **4**.

---

<!-- _class: walk -->

## A trail

![A trail from D to F, step 1 of 6](../images/trail-1.svg)

A **trail** may not repeat an **edge**. Start at D again.

<!-- Same start and finish as the walk. -->

---

<!-- _class: walk -->

## A trail

![A trail from D to F, step 2 of 6](../images/trail-2.svg)

Move to E.

---

<!-- _class: walk -->

## A trail

![A trail from D to F, step 3 of 6](../images/trail-3.svg)

Move to B. We can't go straight back to E this time.

---

<!-- _class: walk -->

## A trail

![A trail from D to F, step 4 of 6](../images/trail-4.svg)

Go to C instead.

---

<!-- _class: walk -->

## A trail

![A trail from D to F, step 5 of 6](../images/trail-5.svg)

Now to E. We've **been here before**, but every edge is new, so it's still a trail.

---

<!-- _class: walk -->

## A trail

![A trail from D to F, step 6 of 6](../images/trail-6.svg)

Finish at F. This trail has length **5**.

---

<!-- _class: walk -->

## A path

![A path from D to F, step 1 of 5](../images/path-1.svg)

In a **path**, no vertex or edge may repeat. Start at D.

<!-- There are other paths from D to F. The shortest is D, E, F. -->

---

<!-- _class: walk -->

## A path

![A path from D to F, step 2 of 5](../images/path-2.svg)

Move to A.

---

<!-- _class: walk -->

## A path

![A path from D to F, step 3 of 5](../images/path-3.svg)

Move to B.

---

<!-- _class: walk -->

## A path

![A path from D to F, step 4 of 5](../images/path-4.svg)

Move to E. D is next to E too, but we can't go back there.

---

<!-- _class: walk -->

## A path

![A path from D to F, step 5 of 5](../images/path-5.svg)

Finish at F. No vertex was repeated, so no edge was either.

---

<!-- _class: compact -->

## What we mean by "path"

A **path** is a series of vertices and edges in which **none repeat**.

If it crosses a vertex more than once but never reuses an edge, we call it a **trail**.

### Other books may say

| Where | "Path" | "Simple path" |
| --- | --- | --- |
| Many graph theory books | nothing repeats | same as path |
| Many algorithms books | anything can repeat | no repeated vertices |
| Some discrete math books | anything can repeat | no repeated **edges** |

<!-- All of these are in respected textbooks, so none of them is wrong. Cormen et al. (Introduction to Algorithms) is an example of the second row, and Rosen (Discrete Mathematics and Its Applications) is an example of the third. Rosen's simple path is what we call a trail. The older Graphs.ppt also lets a path repeat vertices. Tell students to check the definition whenever they open a new book. A cycle is the one exception to "none repeat": it ends on the vertex where it started. -->

---

<!-- _class: walk -->

## A cycle

![A cycle through B, C, and E, step 1 of 4](../images/cycle-1.svg)

A **cycle** ends where it started. Start at B.

<!-- A cycle is a path, except that the last step returns to the start. -->

---

<!-- _class: walk -->

## A cycle

![A cycle through B, C, and E, step 2 of 4](../images/cycle-2.svg)

Move to C.

---

<!-- _class: walk -->

## A cycle

![A cycle through B, C, and E, step 3 of 4](../images/cycle-3.svg)

Move to E.

---

<!-- _class: walk -->

## A cycle

![A cycle through B, C, and E, step 4 of 4](../images/cycle-4.svg)

Back to **B**. The first vertex is the only one repeated, and no edge is.

<!-- This cycle has length 3. The graph also has cycles A-B-E-D-A, of length 4, and A-B-C-E-D-A, of length 5. -->

---

## Length and cost

| | What it counts | When we want it |
| --- | --- | --- |
| **Length** | the number of edges | fewest flights, fewest clicks |
| **Cost** | the sum of the weights | fewest miles, lowest price |

In an unweighted graph, they're the same.

> "Shortest path" usually means lowest **cost** in a weighted graph.

<!-- BFS finds the fewest edges. Dijkstra's algorithm finds the lowest cost. -->

---

<!-- _class: walk -->

## Shortest or cheapest?

![Path length and path cost, step 1 of 7](../images/cost-1.svg)

Go from A to F. Start with a route that has few edges.

<!-- The number of edges in a path is one less than the number of vertices. -->

---

<!-- _class: walk -->

## Shortest or cheapest?

![Path length and path cost, step 2 of 7](../images/cost-2.svg)

D to E costs 4 more.

---

<!-- _class: walk -->

## Shortest or cheapest?

![Path length and path cost, step 3 of 7](../images/cost-3.svg)

Three edges, for a cost of **12**. No route from A to F has fewer edges.

---

<!-- _class: walk -->

## Shortest or cheapest?

![Path length and path cost, step 4 of 7](../images/cost-4.svg)

Now try the long way around. Start with B.

---

<!-- _class: walk -->

## Shortest or cheapest?

![Path length and path cost, step 5 of 7](../images/cost-5.svg)

B to C costs 3.

---

<!-- _class: walk -->

## Shortest or cheapest?

![Path length and path cost, step 6 of 7](../images/cost-6.svg)

C to E costs only 1.

---

<!-- _class: walk -->

## Shortest or cheapest?

![Path length and path cost, step 7 of 7](../images/cost-7.svg)

Four edges, but a cost of only **8**. The shortest route isn't always the cheapest.

<!-- The direct edge from B to E costs 9. Going through C costs 3 + 1 = 4. -->

---

<!-- _class: walk -->

## Reachability

![What can B reach?, step 1 of 5](../images/reach-1.svg)

Where can we get to from **B**, following the arrows?

<!-- A vertex is reachable if there is a path to it. Every vertex can reach itself, by a path of length 0. -->

---

<!-- _class: walk -->

## Reachability

![What can B reach?, step 2 of 5](../images/reach-2.svg)

B → C gets us to **C**.

---

<!-- _class: walk -->

## Reachability

![What can B reach?, step 3 of 5](../images/reach-3.svg)

C → E gets us to **E**.

---

<!-- _class: walk -->

## Reachability

![What can B reach?, step 4 of 5](../images/reach-4.svg)

E → F gets us to **F**.

---

<!-- _class: walk -->

## Reachability

![What can B reach?, step 5 of 5](../images/reach-5.svg)

F has no arrows out, and E → B goes back to B. A and D are **not reachable** from B.

<!-- Reachability in a directed graph only goes one way. A can reach B, but B can't reach A. -->

---

<!-- _class: walk -->

## Connected components

![Finding connected components, step 1 of 6](../images/components-1.svg)

This is **one graph** with 8 vertices. How many separate pieces does it have?

<!-- The method: find a vertex that hasn't been reached, mark everything you can reach from it, and repeat. -->

---

<!-- _class: walk -->

## Connected components

![Finding connected components, step 2 of 6](../images/components-2.svg)

**A** hasn't been reached yet, so start there.

---

<!-- _class: walk -->

## Connected components

![Finding connected components, step 3 of 6](../images/components-3.svg)

Everything we can reach from A is in the same component.

---

<!-- _class: walk -->

## Connected components

![Finding connected components, step 4 of 6](../images/components-4.svg)

**E** hasn't been reached yet, so start there.

---

<!-- _class: walk -->

## Connected components

![Finding connected components, step 5 of 6](../images/components-5.svg)

Everything we can reach from E is in the same component.

---

<!-- _class: walk -->

## Connected components

![Finding connected components, step 6 of 6](../images/components-6.svg)

**H** has no edges, so it is a component by itself. That makes **three**.

<!-- A component is as large as it can be. {A, B} is connected, but it isn't a component, because C and D could be added. -->

---

<!-- _class: walk -->

## Weak and strong connectivity

![Weakly and strongly connected, step 1 of 4](../images/strong-1.svg)

Ignore the arrows for a moment. The graph is connected, so we call it **weakly connected**.

<!-- "Connected" isn't precise enough once edges have directions. -->

---

<!-- _class: walk -->

## Weak and strong connectivity

![Weakly and strongly connected, step 2 of 4](../images/strong-2.svg)

With the arrows back, A can reach everything.

---

<!-- _class: walk -->

## Weak and strong connectivity

![Weakly and strongly connected, step 3 of 4](../images/strong-3.svg)

But C can't reach anything. The graph is **not strongly connected**.

---

<!-- _class: walk -->

## Weak and strong connectivity

![Weakly and strongly connected, step 4 of 4](../images/strong-4.svg)

Add C → A. Now there is a route from every vertex to every other, so it is **strongly connected**.

<!-- Think of one-way streets. A city has a problem if you can drive somewhere and not be able to drive home. The pieces of a directed graph in which everyone can reach everyone are called strongly connected components. -->

---

<!-- _class: dark -->

## Try these by hand

Use the graph from this deck. For 1 to 3, is it a walk, a trail, or a path? Give the strictest answer.

1. A, B, E, B, C
2. C, E, D, A, B, E
3. A, D, E, C
4. With the weights from this deck, what is the cheapest way from B to E?
5. In the directed graph from this deck, what can D reach?

<!-- 1: a walk, because it repeats BE. 2: a trail, because E is repeated but no edge is. 3: a path. 4: B, C, E, with a cost of 4. The direct edge costs 9. 5: E, B, C, and F: everything except A (and D itself, of course). It may help to go back to the slides with each graph. -->

---

<!-- _class: dark -->

## What to Remember

- A **walk** can repeat anything, a **trail** repeats no edge, and a **path** repeats no vertex.
- **Length** counts edges, and **cost** adds up weights. The shortest isn't always the cheapest.
- A **connected component** is a piece where everyone can reach everyone.
- In a directed graph, **strongly connected** means there's a route in both directions.

<!-- Connected components are for undirected graphs. For directed graphs, the matching idea is strongly connected components. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### NEXT: TREES AND GRAPHS

# Questions?

What if there's only one way to get anywhere?
