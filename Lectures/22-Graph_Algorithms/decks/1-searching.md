---
marp: true
theme: msu
size: 16:9
paginate: true
title: Searching a graph
description: A queue, a stack, and a to-do list.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-graph-algorithms-dark.png)

<!-- _class: title -->

### GRAPH ALGORITHMS 1 OF 3

## Searching a graph

How do you visit everything once, and what does the order tell you?

<!-- First of three decks. It goes with Monday, April 12: DFS, BFS, and topological sort. Students have seen the visited array and recursive DFS, in the graph lecture. The worksheet handouts/bfs-dfs-worksheet.pdf uses a different graph, so this deck doesn't give it away. -->

---

<!-- _class: compact -->

## One idea, many algorithms

1. Keep a collection of vertices you've **seen** but haven't visited.
2. Take one out, and **visit** it.
3. Put in its neighbors that you haven't seen.
4. Repeat until the collection is empty.

The only question is **which one you take out**.

| Take the… | With a | You get              |
| --------- | ------ | -------------------- |
| oldest    | queue  | breadth-first search |
| newest    | stack  | depth-first search   |
| closest   | heap   | Dijkstra's algorithm |

<!-- This is the plan for the whole lecture. Prim's algorithm fits too: take the vertex with the lightest edge to the tree. -->

---

<!-- _class: compact -->

## Breadth-first search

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

<!-- dist does two jobs: it's the distance, and it says whether we've seen the vertex. prev remembers how we got there. INFINITY_ stands for any value that means not reached. Note that we mark a vertex when it goes into the queue, not when it comes out. -->

---

<!-- _class: walk -->

## Before we start

![Before we start. The graph, the queue, and the order so far.](../images/bfs-0.svg)

Put **A** in the queue. It is 0 edges from itself.

<!-- The same graph as in the last lecture. Neighbors go in alphabetical order. -->

---

<!-- _class: walk -->

## Visit A

![Visit A. The graph, the queue, and the order so far.](../images/bfs-1.svg)

**B** and **D** go into the queue. They are 1 edge away.

<!-- Pink means seen, but not visited yet. -->

---

<!-- _class: walk -->

## Visit B

![Visit B. The graph, the queue, and the order so far.](../images/bfs-2.svg)

A is done already. **C** and **E** are new, at distance 2.

<!-- The thick edges show how each vertex was found first. -->

---

<!-- _class: walk -->

## Visit D

![Visit D. The graph, the queue, and the order so far.](../images/bfs-3.svg)

A and E have been seen. **Nothing new**.

<!-- E is a neighbor of D, but B found it first. If we only marked it when it came out, E would go into the queue twice. -->

---

<!-- _class: walk -->

## Visit C

![Visit C. The graph, the queue, and the order so far.](../images/bfs-4.svg)

B and E have been seen. Nothing new.

<!-- Ask the class what goes into the queue before you show it. -->

---

<!-- _class: walk -->

## Visit E

![Visit E. The graph, the queue, and the order so far.](../images/bfs-5.svg)

**F** is new, at distance 3.

<!-- Ask the class what goes into the queue before you show it. -->

---

<!-- _class: walk -->

## Visit F

![Visit F. The graph, the queue, and the order so far.](../images/bfs-6.svg)

The queue is empty, so we are done.

<!-- The red numbers are the fewest edges from A to each vertex. The thick edges are a tree, called the BFS tree. -->

---

## Why it finds the shortest path

Everything at distance 1 goes into the queue before anything at distance 2. Everything at 2 goes in before 3.

So the **first** time you see a vertex, you got there with the **fewest edges**.

To get the path, follow `prev` backward from the end:

> F ← E ← B ← A, so the path is **A, B, E, F**

<!-- This works because every edge counts the same. With weights, the fewest edges isn't always the cheapest, as students saw in the last lecture. That's what Dijkstra is for. -->

---

## Depth-first search

Go as far as you can, then back up. You've seen the recursive version:

```cpp
void visit(int v) {
    visited[v] = true;
    for (int u : neighbors[v])
        if (!visited[u])
            visit(u);
}
```

The call stack is the stack. You can also use your own, and then a very long path can't overflow the call stack.

<!-- The version with its own stack is dfs in graph.hpp. Two details matter there: a vertex is marked when it comes off the stack, not when it goes on, and the neighbors are pushed in reverse. Then it visits in exactly the same order as the recursive one. make test checks that. -->

---

<!-- _class: walk -->

## Side by side

![Breadth-first visits A, B, D, C, E, F. Depth-first visits A, B, C, E, D, F.](../images/bfs-dfs.svg)

The numbers show the order. BFS stays **close**. DFS goes **deep**: it gets to D last but one, although D is next to A.

<!-- Same graph, same start, same alphabetical neighbors. DFS says nothing about distance: it reaches D by a path with 4 edges. -->

---

<!-- _class: compact -->

## Which one should you use?

| Question                                   | Use    |
| ------------------------------------------ | ------ |
| Can I get from here to there?              | Either |
| How many separate pieces are there?        | Either |
| What's the path with the **fewest edges**? | BFS    |
| Is there a **cycle**?                      | DFS    |
| Try choices, and back up when stuck        | DFS    |

Both take **O(V + E)**: each vertex is visited once, and each edge is looked at once or twice.

<!-- Memory is different. BFS might hold a whole level, which can be most of the graph. DFS holds one path, or a bit more with an explicit stack. Backtracking, later in the course, is DFS on a tree of choices. O(V + E) needs an adjacency list. With a matrix it's V squared. -->

---

<!-- _class: dark -->

## Topological sort

Some things have to happen before others: classes, build steps, getting dressed.

Draw an arrow from each thing to what comes **after** it. A **topological sort** is an order where every arrow points forward.

1. Count the arrows **into** each vertex.
2. Anything with 0 is ready. Put it in a queue.
3. Take one, and remove its arrows. Anything that drops to 0 is ready now.

<!-- This is Kahn's algorithm. There can be many correct orders. The other common way is DFS: write down each vertex when its call is finished, then reverse the list. -->

---

<!-- _class: walk -->

## Getting dressed

![The graph, what is ready, and the order so far.](../images/topo-0.svg)

Pants, shirt, and socks have nothing before them, so they are **ready**.

<!-- The arrow from pants to shoes means that pants go on first. -->

---

<!-- _class: walk -->

## Pants

![The graph, what is ready, and the order so far.](../images/topo-1.svg)

Remove its two arrows. **Belt** drops to 0. Shoes still wait for socks.

<!-- Ask what becomes ready. -->

---

<!-- _class: walk -->

## Shirt

![The graph, what is ready, and the order so far.](../images/topo-2.svg)

**Tie** is ready now.

<!-- Ask what becomes ready. -->

---

<!-- _class: walk -->

## Socks

![The graph, what is ready, and the order so far.](../images/topo-3.svg)

**Shoes** is ready now.

<!-- Both of its arrows are gone. -->

---

<!-- _class: walk -->

## Belt

![The graph, what is ready, and the order so far.](../images/topo-4.svg)

Jacket still waits for the tie.

<!-- Ask what becomes ready. -->

---

<!-- _class: walk -->

## Tie

![The graph, what is ready, and the order so far.](../images/topo-5.svg)

**Jacket** drops to 0.

<!-- Ask what becomes ready. -->

---

<!-- _class: walk -->

## Shoes

![The graph, what is ready, and the order so far.](../images/topo-6.svg)

No arrows to remove.

<!-- Shoes was ready before the jacket, so it comes out of the queue first. -->

---

<!-- _class: walk -->

## Jacket

![The graph, what is ready, and the order so far.](../images/topo-7.svg)

**Pants, shirt, socks, belt, tie, shoes, jacket.** Every arrow points forward.

<!-- Ask for another correct order. Socks, shirt, tie, pants, shoes, belt, jacket works too. -->

---

## What if there's a cycle?

If A must come before B, and B before A, there's no correct order.

In the algorithm, those vertices never drop to 0. So the queue runs empty **too soon**.

> If fewer than V vertices came out, there's a **cycle**.

That's how a build tool finds "circular dependency", and how a spreadsheet finds "circular reference".

<!-- So topological sort only works on a directed graph with no cycles, a DAG. It takes O(V + E), like the others. -->

---

<!-- _class: compact -->

## Your turn

**Graph 1**, no arrows: 1–2, 1–3, 2–4, 3–4, 3–6, 4–5, 5–6. Start at 1, and take neighbors in order.

1. In what order does BFS visit? DFS?
2. What's the shortest path from 1 to 5? What does BFS say?

**Graph 2**, arrows: A→C, B→C, B→D, C→E, D→E, E→F.

3. Find a topological order.
4. Add F→B. What does the algorithm do now?

<!-- 1. BFS: 1 2 3 4 6 5. DFS: 1 2 4 3 6 5. 2. Three edges. BFS finds 1, 2, 4, 5. There are others with three edges: 1 3 4 5 and 1 3 6 5. 3. A B C D E F. Others are fine too, such as B D A C E F. 4. Only A comes out. B now waits for F, and everything else waits for B. -->

---

<!-- _class: dark -->

## What to Remember

- **Queue**: breadth-first, and the fewest edges.
- **Stack**, or recursion: depth-first.
- **Topological sort**: take what's ready. If something's left over, there's a cycle.
- All three are **O(V + E)**.

Next: the cheapest way to **connect** everything.

<!-- Worksheet: handouts/bfs-dfs-worksheet.pdf has two graphs to trace, with boxes for the stack and the queue. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
