<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L22-Graph_Algorithms
name: L22-Graph_Algorithms
title: Graph algorithms
description: Searching a graph, putting tasks in order, connecting everything cheaply,
  and finding the shortest path.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# Graph algorithms

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

Once your data is a graph, a few algorithms answer most of the questions you'd ask. Can I get there? What has to come first? What's the cheapest way to connect everything? What's the shortest way from here to there? They have a lot in common: each one keeps a to-do list, and what matters is **which item it takes next**.

## The slides

| Part | Topic | Slides | What moves |
| :---: | --- | --- | --- |
| 1 | [Searching a graph](#1-searching-a-graph) | [HTML](./decks/1-searching.html) · [PDF](./decks/1-searching.pdf) · [source](./decks/1-searching.md) | Breadth-first search, and a topological sort |
| 2 | [Minimum spanning trees](#2-minimum-spanning-trees) | [HTML](./decks/2-spanning-trees.html) · [PDF](./decks/2-spanning-trees.pdf) · [source](./decks/2-spanning-trees.md) | Kruskal and Prim, on the same graph |
| 3 | [Shortest paths](#3-shortest-paths) | [HTML](./decks/3-shortest-paths.html) · [PDF](./decks/3-shortest-paths.pdf) · [source](./decks/3-shortest-paths.md) | Dijkstra's algorithm, with its table |

Step through an animation with the arrow keys, forward or back. **Gold** marks what's happening now. GitHub shows HTML files as code, so download those to run them, or use the PDFs.

You should already know [graphs](../21-Graphs/), [stacks and queues](../07-Stacks_Queues/), and [heaps](../13-Binary_Heap/). After this lesson you should be able to:

- trace BFS and DFS by hand, and say which one a problem needs
- put tasks in a correct order with a topological sort, or show that there isn't one
- find a minimum spanning tree with Kruskal's algorithm and with Prim's
- fill in the distance table for Dijkstra's algorithm, and read the path from it
- explain why Dijkstra's algorithm doesn't work with negative weights

---

## 1. Searching a graph

1. Keep a collection of vertices you've **seen** but haven't visited.
2. Take one out, and visit it.
3. Put in its neighbors that you haven't seen.
4. Repeat until the collection is empty.

| Take the… | With a | You get |
| --- | --- | --- |
| oldest | queue | breadth-first search (BFS) |
| newest | stack | depth-first search (DFS) |
| closest to the start | heap | Dijkstra's algorithm |

### Breadth-first search

```cpp
queue<int> q;
dist[start] = 0;                        // every other dist is "infinity"
q.push(start);
while (!q.empty()) {
    int v = q.front();
    q.pop();
    for (int u : neighbors[v])
        if (dist[u] == INFINITY_) {     // not seen yet
            dist[u] = dist[v] + 1;
            prev[u] = v;
            q.push(u);
        }
}
```

Mark a vertex when it goes **into** the queue. If you wait until it comes out, it can go in more than once.

![The graph after a breadth-first search from A. The red numbers are distances: B and D are 1, C and E are 2, and F is 3.](./images/bfs-6.svg)

Everything 1 edge away comes out before anything 2 edges away. So the first time you see a vertex, you got there with the **fewest edges**. To get the path, follow `prev` backward: F, E, B, A. Turned around, that's A, B, E, F.

### Depth-first search

Go as far as you can, then back up. With recursion, the call stack is the stack:

```cpp
void visit(int v) {
    visited[v] = true;
    for (int u : neighbors[v])
        if (!visited[u])
            visit(u);
}
```

[graph.hpp](./examples/graph.hpp) uses its own stack, so a very long path can't overflow the call stack.

![Breadth-first visits A, B, D, C, E, F. Depth-first visits A, B, C, E, D, F.](./images/bfs-dfs.svg)

Use BFS for the fewest edges. Use DFS to look for cycles, or to try choices and back up when you're stuck. To see what you can reach, either is fine. With adjacency lists, both take **O(V + E)**.

### Topological sort

Some things have to come before others. Draw an arrow from each thing to what comes after it. A **topological sort** is an order in which every arrow points forward.

![Getting dressed: pants before belt and shoes, shirt before tie, socks before shoes, and belt and tie before jacket.](./images/topo-0.svg)

1. Count the arrows into each vertex.
2. Anything with 0 is ready. Put it in a queue.
3. Take one, and remove its arrows. Anything that drops to 0 is ready now.

This gives pants, shirt, socks, belt, tie, shoes, jacket. Other orders are correct too.

If the queue runs empty before every vertex has come out, there's a **cycle**, and no correct order exists. That's how a build tool finds a circular dependency. It takes O(V + E).

---

## 2. Minimum spanning trees

A **spanning tree** connects every vertex with no cycles, so it has V − 1 edges. A **minimum spanning tree** (MST) has the smallest total weight.

![Two spanning trees of the same graph, with totals of 56 and 39.](./images/spanning.svg)

This graph has 141 spanning trees, and you don't have to try them all. Being greedy works here. Split the vertices into two sides, any way you like. The lightest edge between the sides is always a safe choice, as long as you haven't already picked one that crosses.

### Kruskal's algorithm

Go through the edges from lightest to heaviest. Take each one, unless it would make a cycle.

![Kruskal's algorithm at the end. It took AD, CE, DF, AB, BE, and EG, and skipped BC, EF, and BD. The total is 39.](./images/kruskal-9.svg)

An edge makes a cycle if both ends are already in the same group. **Union-find** checks that very quickly. Each vertex has a parent, and the vertex at the top is the group's name. To join two groups, point one top at the other.

![A is at the top of one group, and C is at the top of the other. To join them, C points to A.](./images/union.svg)

```cpp
sort edges by weight;
UnionFind groups(n);
for (Edge e : edges)
    if (groups.join(e.from, e.to))      // false if they're already together
        tree.push_back(e);
```

### Prim's algorithm

Start anywhere. Over and over, add the lightest edge that goes **out of the tree**. A min-heap finds it.

![Prim's algorithm from D, after adding AD and DF. The gold edges leave the tree, and AB, with weight 7, is the lightest.](./images/prim-2.svg)

From D, the edges come in the order AD, DF, AB, BE, CE, EG. The total is 39 again. If some weights are tied, the two algorithms may give different trees, but the total is always the same.

### Which one should you use?

| | Kruskal | Prim |
| --- | --- | --- |
| Grows | Many pieces that join up | One tree |
| Needs | Sorted edges, union-find | A heap |
| Time | O(E log V) | O(E log V) |
| 200,000 vertices, 600,000 edges | 27 ms | 55 ms |
| 5,000 vertices, 5 million edges | 201 ms | 652 ms |

The times are from one Mac, so yours will be different. For a very dense graph, there's also a version of Prim's algorithm with no heap, which takes O(V²). For a third way to find an MST, see [Borůvka's algorithm](../24-StudentAlgorithms/05-Baruvkas.md).

---

## 3. Shortest paths

BFS counts edges. If the edges have weights, you want the smallest **total**. Dijkstra's idea:

> Always go next to the **closest** vertex you haven't finished. Nothing can make it any closer.

For each vertex, keep the shortest **distance** found so far, and the **previous** vertex on that path. Then repeat:

1. Take the closest vertex v that isn't done. It's done now.
2. For each edge from v to u, check whether distance[v] + weight is less than distance[u]. If it is, update u's distance and previous.

![After taking 6: the distance to 3 dropped from 33 to 32, and its previous vertex is now 6.](./images/dij-3.svg)

Distances can improve several times. Here, 5 goes from 44 to 35 to 34. When every vertex is done, follow **previous** backward from t:

![The shortest path from s to t is s, 6, 3, 5, t, with a total of 50.](./images/dij-9.svg)

```cpp
priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> q;
dist[start] = 0;
q.push({0, start});
while (!q.empty()) {
    int v = q.top().second;
    q.pop();
    if (done[v]) continue;              // an old, longer entry
    done[v] = true;
    for (Edge e : graph[v])
        if (dist[v] + e.weight < dist[e.to]) {
            dist[e.to] = dist[v] + e.weight;
            prev[e.to] = v;
            q.push({dist[e.to], e.to});
        }
}
```

`std::priority_queue` can't change an entry that's already in it. So we push the vertex again, and skip the old entry when it comes out.

| Find the closest by | Time | 20,000 vertices, 60,000 edges |
| --- | --- | ---: |
| Looking through all of them | O(V²) | 890 ms |
| A heap | O((V + E) log V) | 2.6 ms |

### No negative weights

![A to B is 5, A to C is 2, B to C is negative 4, and C to D is 10.](./images/negative.svg)

Dijkstra's algorithm takes C first, at 2, and treats that as final. But going through B costs only 1. So it says D is at 12, when it should be 11. For negative weights, use the Bellman-Ford algorithm, which is slower, at O(VE). If there's a cycle with a negative total, there's no shortest path at all.

### It looks a lot like Prim

Prim's algorithm takes the lightest **edge** out of the tree. Dijkstra's takes the vertex closest to the **start**. The code is almost the same, but the answers aren't. An MST has the smallest total, but the path between two vertices in it might not be the shortest.

### A\*

If you want only one destination, you can stop as soon as you **take** it. You can do better if you can guess how far is left. A\* takes the vertex with the smallest **distance + guess**.

![Both find a path of 25 steps around a wall. Dijkstra visits 358 squares, and A* visits 110.](./images/astar.svg)

If the guess is **never too high**, A\* can still find the shortest path. On a grid, use the steps across plus the steps down. On a map, use the straight-line distance. With a guess of 0, it's just Dijkstra's algorithm.

> Our code visits each vertex only once, so it needs a little more: the guess can't drop by more than an edge's weight along that edge. Both of those guesses are fine.

### Which algorithm?

| You want | Use | Time |
| --- | --- | --- |
| The fewest edges | BFS | O(V + E) |
| The smallest total weight, from one start | Dijkstra | O((V + E) log V) |
| The same, to one place, with a good guess | A\* | Depends on the guess |
| Shortest paths, and some weights are negative | Bellman-Ford | O(VE) |
| To connect everything cheaply | Kruskal or Prim | O(E log V) |
| An order that respects the arrows | Topological sort | O(V + E) |

---

## Run the code

You need a C++17 compiler and `make`.

```bash
cd examples
make demo       # every example from the slides
make test       # 3,000 random graphs, checked against slower methods
make compare    # time and vertices visited, on bigger graphs
```

---

## Practice

**Graph 1**, no arrows: 1–2, 1–3, 2–4, 3–4, 3–6, 4–5, 5–6. Take neighbors in number order.

1. Start at 1. In what order does BFS visit the vertices? What about DFS?
2. What path does BFS find from 1 to 5?

**Graph 2**, with arrows: A→C, B→C, B→D, C→E, D→E, E→F.

3. Find a topological order.
4. Add F→B. What does the algorithm do now?

**Graph 3**, no arrows, with weights: PQ 4, PR 1, QR 2, QS 5, RS 8, ST 3, RT 9.

5. Use Kruskal's algorithm. Which edges does it take, in order? Which does it skip? What's the total?
6. Use Prim's algorithm from T. In what order does it add edges?
7. Use Dijkstra's algorithm from P. In what order are the vertices done? What are the final distances and previous vertices?
8. Is the shortest path from P to T in the minimum spanning tree?
9. Add 10 to every weight. Does the minimum spanning tree change? Do the shortest paths from P change?
10. Every edge in your graph has weight 1. Do you need Dijkstra's algorithm?

<details>
<summary>Answers</summary>

1. BFS: 1, 2, 3, 4, 6, 5. DFS: 1, 2, 4, 3, 6, 5.
2. 1, 2, 4, 5, with three edges. There are two others just as short.
3. A, B, C, D, E, F. There are others, such as B, D, A, C, E, F.
4. Only A comes out. B waits for F now, and everything else waits for B, directly or not. So there's a cycle.
5. It takes PR 1, QR 2, ST 3, and QS 5, and skips PQ 4. The total is **11**.
6. ST 3, QS 5, QR 2, PR 1.
7. P, R, Q, S, T.

   | | P | Q | R | S | T |
   | --- | ---: | ---: | ---: | ---: | ---: |
   | Distance | 0 | 3 | 1 | 8 | 10 |
   | Previous | – | R | P | Q | R |

8. No. The shortest path is P, R, T, for 10. In the tree, the way there is P, R, Q, S, T, for 11.
9. The tree doesn't change, because the edges are still in the same order. The paths can change: the best way to Q was P, R, Q, and now it's P, Q, for 14. A path with more edges gets more expensive.
10. No. BFS gives the same distances, and it's simpler and faster.

</details>

There are also worksheets to do on paper: [BFS and DFS](./Dfs_Bfs.pdf), [Prim and Kruskal](./Prims_Kruskels_Worksheet.pdf), and [Dijkstra](./Dijkstras_Worksheet.pdf).

### Try it in code

1. Use `bfs` to count how many separate pieces a graph has.
2. Solve a word ladder: change COLD to WARM one letter at a time, where every step is a word in the [trie lecture's dictionary](../18-Tries/dictionary.txt). What are the vertices, and what are the edges?
3. In `compare.cpp`, multiply the A\* guess by 2. How many vertices does it visit now? Is the path still the shortest?
4. Write Bellman-Ford: go through every edge, V − 1 times, and improve distances. Try it on the graph with a negative weight.

---

## What's in this folder

| Item | What it is |
| --- | --- |
| [decks/](./decks/) | The three slide decks, with speaker notes |
| [examples/graph.hpp](./examples/graph.hpp) | All of the algorithms, and union-find |
| [examples/demo.cpp](./examples/demo.cpp) | Runs the examples from the slides |
| [examples/test.cpp](./examples/test.cpp) | Checks the answers on 3,000 random graphs |
| [examples/compare.cpp](./examples/compare.cpp) | Times them on bigger graphs |
| [images/](./images/) | Figures, generated by [tools/figures.mjs](./tools/figures.mjs) |
| [Dfs_Bfs.pdf](./Dfs_Bfs.pdf) ([Word](./Dfs_Bfs.docx)) | Worksheet: BFS and DFS |
| [Prims_Kruskels_Worksheet.pdf](./Prims_Kruskels_Worksheet.pdf) ([Word](./dijkstras/Prims_Kruskels_Worksheet.docx)) | Worksheet: Prim and Kruskal |
| [Dijkstras_Worksheet.pdf](./Dijkstras_Worksheet.pdf) ([Word](./dijkstras/Dijkstras_Worksheet.docx)) | Worksheet: Dijkstra |
| [Graphs.ppt](./Graphs.ppt) | Earlier slides: graph terms |
| [kruskals_prims.ppt](./kruskals_prims.ppt) | Earlier slides: minimum spanning trees |
| [demo-dijkstra_2025.pptx](./demo-dijkstra_2025.pptx), [demo-dijkstra_2021.ppt](./demo-dijkstra_2021.ppt) | Earlier slides: Dijkstra's algorithm, step by step |
| [dijkstras.md](./dijkstras.md) | An outline for slides that introduce Dijkstra's algorithm |
| [dijkstras/](./dijkstras/) | More slides and practice graphs |
| [original.md](./original.md) | The earlier version of this page |

### Rebuilding the slides

```bash
npm ci
npm run figures     # only if you change a figure
npm run build       # writes the HTML and PDF for all three decks
```
