# W10 — Searching Graphs & Spanning Trees: Answers

|                 |      |
| :-------------- | :--- |
| **Name**        |      |
| **GitHub user** |      |
| **Date**        |      |

**How to use this file**

1. Copy this file into your course repo as `Worksheets/W10/W10-Answers.md`.
2. Replace every `...` with your answer. Leave the questions and headings alone so your answers are easy to find.
3. Put code answers inside the ` ```cpp ` blocks.
4. Run `git add`, `git commit`, and `git push` by **11:59 p.m. Monday, April 19**. Work that isn't pushed isn't turned in.

---

## Part 1 — Searching a Graph

Questions 1 to 3 use the edges AB, AC, BD, CD, CE, DF, EF, EG, and FH. Start at A, and take neighbors in alphabetical order.

### Question 1 — Breadth-first search

| Visit | Added to the queue | Queue afterward, front first |
| :-- | :-: | :-: |
| A | B, C | B, C |
| ... | ... | ... |
| ... | ... | ... |
| ... | ... | ... |
| ... | ... | ... |
| ... | ... | ... |
| ... | ... | ... |
| ... | ... | ... |

| Vertex | A | B | C | D | E | F | G | H |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Distance | 0 | ... | ... | ... | ... | ... | ... | ... |
| Previous | – | ... | ... | ... | ... | ... | ... | ... |

1. The path BFS finds from A to H: ...
2. Another path that's just as short: ...
3. Why there can't be a shorter one: ...

### Question 2 — Depth-first search

|  | 1st | 2nd | 3rd | 4th | 5th | 6th | 7th | 8th |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Vertex | A | ... | ... | ... | ... | ... | ... | ... |
| Called from | – | ... | ... | ... | ... | ... | ... | ... |

1. Calls on the stack at the deepest point: ... · Which vertices: ...
2. Edges from A to C on the way DFS took: ... · Why not to use DFS for the shortest path: ...
3. What the marked A tells you: ...

### Question 3 — Find the bug

**Vertices that go in twice, and the number of pushes:** ...

**What you'd change:** ...

### Question 4 — Which search?

| Question | BFS, DFS, or either? | Why? |
| :-- | :-: | :-: |
| The fewest flights from Dallas to Rome | ... | ... |
| Can this maze be solved at all? | ... | ... |
| Fill in a Sudoku | ... | ... |
| Who is within two friends of me? | ... | ... |

1. Where the V and the E come from: ...
2. With an adjacency matrix: ... · Why: ...

---

## Part 2 — Topological Sort

### Question 5 — Taco night

The arrows are S→C, S→F, S→G, C→F, C→B, F→B, G→B, W→B, and B→E.

| Step | S | C | F | G | W | B | E |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Arrows coming in | ... | ... | ... | ... | ... | ... | ... |

| Take out | ... | ... | ... | ... | ... | ... | ... |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Newly ready | ... | ... | ... | ... | ... | ... | ... |

1. W, S, G, C, F, B, E: ... · S, W, F, C, G, B, E: ... · How you can tell: ...
2. Why it counts the arrows into B: ...

### Question 6 — Something's wrong

1. Steps that come out: ... · How the program knows there's a cycle: ...
2. On the cycle: ... · Only stuck behind it: ...
3. How it's different from the test in W09: ...

### Question 7 — Where else?

1. Two real uses, and what a cycle would mean for one of them: ...

### Question 8 — Write It: topoSort

```cpp
vector<int> topoSort(const vector<vector<int>> &next) {

}
```

1. Big-O: ... · The line that runs once for each edge: ...
2. With a stack in place of the queue: ...

---

## Part 3 — Minimum Spanning Trees

### Question 9 — What's a spanning tree?

1. Edges in a spanning tree: ... · In a minimum spanning tree: ...
2. Why there's never a cycle: ...

### Question 10 — Kruskal

The edges are AB 5, AC 3, BC 4, BD 6, CD 7, CE 8, DE 2, DF 10, EF 9, EG 11, and FG 1.

|  | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Edge | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... |
| Weight | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... |
| Take? | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... |

1. Total: ... · Skipped: ... · Never looked at: ...
2. An edge you skipped, and the cycle it would have made: ...

### Question 11 — Union-find

| Edge taken | A | B | C | D | E | F | G |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| (start) | A | B | C | D | E | F | G |
| ... | ... | ... | ... | ... | ... | ... | ... |
| ... | ... | ... | ... | ... | ... | ... | ... |
| ... | ... | ... | ... | ... | ... | ... | ... |
| ... | ... | ... | ... | ... | ... | ... | ... |
| ... | ... | ... | ... | ... | ... | ... | ... |
| ... | ... | ... | ... | ... | ... | ... | ... |

1. `find(G)` goes through: ... · At the top of every group: ...
2. `find(A)`: ... · `find(B)`: ... · What that means: ...
3. How tall a group of n vertices can get: ...

### Question 12 — Write It: join

```cpp
bool join(int x, int y) {

}
```

1. The first edge that goes wrong without `find`, and what happens: ...

### Question 13 — Prim

|  | 1st | 2nd | 3rd | 4th | 5th | 6th | Total |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Edge from A | ... | ... | ... | ... | ... | ... | ... |
| Edge from G | ... | ... | ... | ... | ... | ... | ... |

1. The same tree? ... · Why FG came last: ...
2. How both ends can be in the tree: ...

### Question 14 — Why being greedy works

1. Edges that cross: ... · The one that has to be in the tree, and why: ...
2. Minimum spanning trees with DF at 9: ... · What's different, and the total: ...

### Question 15 — Cheap for everyone, not for you

1. Path in the tree from A to E, and its cost: ...
2. Cheapest path in the graph, and its cost: ...
3. Why they're different: ...

### Question 16 — Kruskal or Prim?

| Situation | Choice | Why? |
| :-- | :-: | :-: |
| The edges are already sorted by weight | ... | ... |
| 5,000 vertices, and almost every pair has an edge | ... | ... |
| The graph might not be connected | ... | ... |

1. Connected components: ... · How you know: ...
2. What takes the most time: ... · Big-O: ...

### Question 17 — Pick the algorithm

| Problem | Algorithm |
| :-- | :-: |
| The order to compile files that depend on each other | ... |
| The least fence that connects 40 posts | ... |
| The smallest number of knight moves | ... |
| Does this set of roads have a loop? | ... |
| Can you take all of these courses? | ... |
| Which houses can you reach if one bridge is closed? | ... |

1. Why BFS doesn't find the fastest route: ...
