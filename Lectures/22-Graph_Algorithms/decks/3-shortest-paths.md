---
marp: true
theme: msu
size: 16:9
paginate: true
title: Shortest paths
description: Dijkstra's algorithm, and a faster one if you know where you're going.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-graph-algorithms-dark.png)

<!-- _class: title -->

### GRAPH ALGORITHMS 3 OF 3

## Shortest paths

BFS counts edges. What if some edges are longer than others?

<!-- Last of three decks, for Monday, April 26. The example is the one in both of your Dijkstra PowerPoints, from s to t. The worksheet uses a different graph. A* is at the end, if there's time. -->

---

## What BFS gets wrong

BFS finds the path with the **fewest edges**. But roads have lengths.

We want the path with the smallest **total weight**, from one start to everywhere else.

The idea, from Edsger Dijkstra in 1956:

> Always go next to the **closest** vertex you haven't finished. Nothing can make it any closer.

<!-- He thought of it at a café in Amsterdam, in about 20 minutes, without pencil and paper, and published it in 1959. It's greedy, like Prim's algorithm. -->

---

<!-- _class: dark -->

## What to keep track of

For each vertex:

- **distance**: the shortest way found **so far**. It starts at ∞, and at 0 for the start.
- **previous**: the vertex before it on that way.
- **done**: is the distance final?

Then repeat:

1. Take the closest vertex **v** that isn't done. It's done now.
2. For each edge from v to **u**: is distance[v] + weight **less than** distance[u]? If so, update u's distance and previous.

<!-- Step 2 is called relaxing the edge. The PowerPoint calls the done vertices S, and the others Q. It writes d for distance and pi for previous. -->

---

<!-- _class: walk -->

## From s to t

![The graph, and a table of distances and previous vertices.](../images/dij-0.svg)

Everything is infinitely far away, except **s**.

<!-- Each arrow goes one way only. -->

---

<!-- _class: walk -->

## Take s, at 0

![The graph, and a table of distances and previous vertices.](../images/dij-1.svg)

We can reach **2**, **6**, and **7**. Fill them in.

<!-- The pink cells changed in this step. -->

---

<!-- _class: walk -->

## Take 2, at 9

![The graph, and a table of distances and previous vertices.](../images/dij-2.svg)

9 + 24 = 33, so **3** is at 33.

<!-- Ask which vertex is the closest one: 2, 6, or 7? 9 is the smallest. -->

---

<!-- _class: walk -->

## Take 6, at 14

![The graph, and a table of distances and previous vertices.](../images/dij-3.svg)

14 + 18 = **32**, and that beats 33. So 3 comes from **6** now. And 5 is at 44.

<!-- 6 to 7 costs 5, and 14 + 5 = 19 is not better than 15. This is the first time a distance gets better. -->

---

<!-- _class: walk -->

## Take 7, at 15

![The graph, and a table of distances and previous vertices.](../images/dij-4.svg)

15 + 20 = **35** beats 44. And t is at 59.

<!-- We have a way to t now, but we are not done. t is not the closest. -->

---

<!-- _class: walk -->

## Take 3, at 32

![The graph, and a table of distances and previous vertices.](../images/dij-5.svg)

32 + 2 = **34** beats 35. 32 + 19 = **51** beats 59.

<!-- 5 has changed three times now: 44, 35, 34. -->

---

<!-- _class: walk -->

## Take 5, at 34

![The graph, and a table of distances and previous vertices.](../images/dij-6.svg)

4 is at 45. 34 + 16 = **50** beats 51.

<!-- Ask for the next closest vertex. -->

---

<!-- _class: walk -->

## Take 4, at 45

![The graph, and a table of distances and previous vertices.](../images/dij-7.svg)

45 + 6 = 51, and that is **not** better than 50. Nothing changes.

<!-- 4 to 3 is 51, and 3 is done anyway. -->

---

<!-- _class: walk -->

## Take t, at 50

![The graph, and a table of distances and previous vertices.](../images/dij-8.svg)

Everything is done.

<!-- If you only want the path to t, you can stop as soon as t is taken. Not when you first see it. -->

---

<!-- _class: walk -->

## Read the path backward

![The graph, and a table of distances and previous vertices.](../images/dij-9.svg)

t came from 5, 5 from 3, 3 from 6, and 6 from s. So: **s, 6, 3, 5, t**, for a total of 50.

<!-- 14 + 18 + 2 + 16 = 50. In both PowerPoints, the previous vertex of 3 changes back to 2 on a few slides, although the distance stays 32. It should be 6 the whole time. -->

---

<!-- _class: compact -->

## In code

```cpp
priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> q;
dist[start] = 0;
q.push({0, start});
while (!q.empty()) {
    int v = q.top().second;  q.pop();
    if (done[v]) continue;                    // an old, longer entry
    done[v] = true;
    for (Edge e : graph[v])
        if (dist[v] + e.weight < dist[e.to]) {
            dist[e.to] = dist[v] + e.weight;
            prev[e.to] = v;
            q.push({dist[e.to], e.to});
        }
}
```

<!-- greater turns the heap into a min-heap. The pair compares by distance first. When a distance gets better, we push the vertex again instead of changing the old entry, so 5 goes in three times here. The old ones come out later, and we skip them. -->

---

## How long does it take?

| Find the closest by         | Time             | 20,000 vertices, 60,000 edges |
| --------------------------- | ---------------- | ----------------------------: |
| Looking through all of them | O(V²)            |                        890 ms |
| A heap                      | O((V + E) log V) |                    **2.6 ms** |

Most real graphs are **sparse**: a road map has only 3 or 4 roads at each corner. So the heap wins easily.

With 5,000 vertices and 5 million edges, it's closer: 43 ms and 8 ms.

<!-- From make compare, on one Mac. On paper, V squared should beat the heap on a very dense graph, since E log V is larger than V squared. In practice few edges cause a push, so the heap still wins here. A Fibonacci heap gives O(E + V log V) in theory. -->

---

<!-- _class: walk -->

## Why no negative weights?

![A to B is 5, A to C is 2, B to C is negative 4, and C to D is 10.](../images/negative.svg)

Dijkstra takes C first, at **2**, and says it's final. But A, B, C costs 5 − 4 = **1**. So it says that D is at 12, when it should be 11.

<!-- The algorithm depends on this: going farther never makes a path shorter. A negative edge breaks that. For negative weights, use Bellman-Ford: try every edge V - 1 times, for O(VE). If there's a negative cycle, there's no shortest path at all, because you can go around forever. -->

---

## It looks a lot like Prim

|                  | Prim                                  | Dijkstra                            |
| ---------------- | ------------------------------------- | ----------------------------------- |
| Take next        | The lightest **edge** out of the tree | The vertex closest to the **start** |
| Compare          | weight                                | distance[v] + weight                |
| Result           | The smallest total                    | The shortest path to each vertex    |
| Negative weights | Fine                                  | Not allowed                         |

One line of code is different, and the answers are different too.

<!-- In the last deck's Your turn, the tree has a total of 11, but the path from P to T in it isn't the shortest. Remind them of that. -->

---

<!-- _class: walk -->

## A*: know where you are going

![Both find a path of 25 steps around the wall. Dijkstra visits 358 squares, and A* visits 110.](../images/astar.svg)

Dijkstra spreads in every direction. **A\*** adds a **guess** of the distance that's left, and takes the smallest **distance + guess**.

<!-- Dark blue is the wall, gray squares were visited, and gold is the path. On a grid, a good guess is the steps across plus the steps down, ignoring walls. Both paths have the same length. -->

---

<!-- _class: compact -->

## A good guess

The guess must **never be too high**. Then A\* still finds the shortest path.

- On a grid: steps across plus steps down
- On a map: the straight-line distance
- A guess of 0 is always safe, and then it's just **Dijkstra**

On a map with a million corners, going 300 to the right:

|                               | Corners visited |
| ----------------------------- | --------------: |
| Dijkstra, stopping at the end |         260,145 |
| A\*                           |      **40,199** |

<!-- From make compare. If the guess is too high, it's faster, but the path might not be the shortest. Games sometimes do that on purpose. Strictly, for a version that never visits a vertex twice, the guess also shouldn't drop by more than an edge's weight along that edge. The ones listed here are fine. -->

---

## Which algorithm?

| You want                                  | Use              |
| ----------------------------------------- | ---------------- |
| The fewest edges                          | BFS              |
| The smallest total weight, from one start | Dijkstra         |
| The same, to one place, with a good guess | A*               |
| Some weights are negative                 | Bellman-Ford     |
| To connect everything cheaply             | Kruskal or Prim  |
| An order that respects the arrows         | Topological sort |

<!-- Good review slide for the final. Give them a problem and ask which row it is: flight connections, a class schedule, a power grid, directions to the airport. -->

---

## Your turn

Edges, no arrows: PQ 4, PR 1, QR 2, QS 5, RS 8, ST 3, RT 9

1. Run Dijkstra from **P**. In what order are the vertices done?
2. Fill in the final distance and previous for each one.
3. Which distances changed after they were first set?
4. What's the shortest path from P to T? Is it in the minimum spanning tree?

<!-- 1. P, R, Q, S, T. 2. P 0. R 1, from P. Q 3, from R. S 8, from Q. T 10, from R. 3. Q went from 4 to 3, and S from 9 to 8. When S is done, T would be 8 + 3 = 11, which isn't better than 10. 4. P, R, T, for 10. RT isn't in the MST. -->

---

<!-- _class: dark -->

## What to Remember

- Take the **closest** vertex that isn't done. Then check its edges.
- Follow **previous** backward to get the path.
- A heap makes it **O((V + E) log V)**.
- **No negative weights.**
- A\* is Dijkstra with a **guess**.

Next: **compression**, where a greedy algorithm builds a tree from letters.

<!-- Worksheet: handouts/dijkstra-worksheet.pdf, with boxes for the distances and the previous vertices. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
