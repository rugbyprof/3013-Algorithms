# W11 — Shortest Paths & Dynamic Programming: Answers

|                 |      |
| :-------------- | :--- |
| **Name**        |      |
| **GitHub user** |      |
| **Date**        |      |

**How to use this file**

1. Copy this file into your course repo as `Worksheets/W11/W11-Answers.md`.
2. Replace every `...` with your answer. Leave the questions and headings alone so your answers are easy to find.
3. Put code answers inside the ` ```cpp ` blocks.
4. For the drawing in Question 10, put a photo or an image file in the same folder and link it.
5. Run `git add`, `git commit`, and `git push` by **11:59 p.m. Monday, May 3**. Work that isn't pushed isn't turned in.

---

## Part 1 — Shortest Paths

Questions 1 to 4 use these one-way arrows: A→B 14, A→C 2, C→B 2, B→D 11, C→D 10, C→E 4, E→D 3, D→F 3, E→F 9, E→G 12, and F→G 3. Start at A.

### Question 1 — Dijkstra

| Take | Its distance | Distances that change |
| :-- | :-: | :-: |
| A | 0 | B = 14, C = 2 |
| ... | ... | ... |
| ... | ... | ... |
| ... | ... | ... |
| ... | ... | ... |
| ... | ... | ... |
| ... | ... | ... |

| When you're done | A | B | C | D | E | F | G |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Distance | 0 | ... | ... | ... | ... | ... | ... |
| Previous | – | ... | ... | ... | ... | ... | ... |

1. Shortest path from A to G: ... · Its cost: ...
2. Vertices that got a better distance: ...
3. Path with the fewest arrows: ... · Its cost: ...

### Question 2 — What's in the heap?

1. B's two entries: ... · The one that comes out first: ...
2. What happens to the other one, and the line of code: ...
3. Pushes: ... · Skipped: ...

### Question 3 — When can you stop?

1. G's first distance: ... · From: ...
2. What the classmate gets wrong: ...
3. Why a path through a vertex that isn't done can't be shorter: ...

### Question 4 — Find the bug

| The change | Right? | What happens? |
| :-- | :-: | :-: |
| It tests and saves `e.weight` alone | ... | ... |
| No `greater<>` | ... | ... |
| No `if (done[v]) continue;` | ... | ... |

1. The other algorithm: ...

### Question 5 — Dijkstra or Prim?

The edges are PQ 3, PR 4, and QR 2.

1. Prim's edges: ... · Dijkstra's edges: ...
2. Why they're different: ...

### Question 6 — Below zero

The arrows are A→B 3, A→C 5, C→B −4, and B→D 4.

1. Order: ... · Distance for D: ...
2. The real shortest path: ... · Its cost: ...
3. What it believed about B: ...
4. The path that wins after adding 4: ... · Why it isn't fair: ...

### Question 7 — What does it cost?

| To find the closest vertex | Big-O | About how many steps? |
| :-- | :-: | :-: |
| Look through all of them | ... | ... |
| Use a heap | ... | ... |

1. How many times faster: ... · Why road maps have so few edges: ...
2. What it grabs, and why it never changes its mind: ...

### Question 8 — A* (if we got to it in class)

1. Why a guess must never be too high: ...
2. If every guess is 0: ...

### Question 9 — Which algorithm?

| Problem | Algorithm |
| :-- | :-: |
| Dallas to Rome, with the fewest flights | ... |
| Dallas to Rome, for the least money | ... |
| Connect 12 buildings with the least cable | ... |

---

## Part 2 — Dynamic Programming

### Question 10 — The same thing, over and over

**Your tree for `fib(5)`:** (link your image here)

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Calls | 1 | 1 | 3 | ... | ... | ... | ... | ... |

1. How to get each number: ...
2. Times `fib(2)` is called: ...
3. Calls for `fib(50)` with `memo`: ... · Big-O: ...
4. What it costs: ...

### Question 11 — Stairs

| Stairs | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Ways | 1 | 1 | 2 | 4 | ... | ... | ... | ... |

1. ways(n) = ...

### Question 12 — Write It: stairs, both ways

```cpp
// Memoization
long long ways(int n, vector<long long> &memo) {

}

// Tabulation
long long ways(int n) {

}
```

1. The one that can overflow the call stack, and why: ...

### Question 13 — Making change

The coins are worth 1, 4, and 5 cents.

| Amount | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Fewest coins | 0 | 1 | 2 | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... |
| Last coin | – | 1 | 1 | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... |

1. The cashier's coins for 8 cents: ... · The best: ...
2. Other amounts the cashier gets wrong: ...
3. The coins for 12 cents, and what you do after the first one: ...

### Question 14 — Write It: fewestCoins

```cpp
int fewestCoins(const vector<int> &coins, int amount) {

}
```

1. Big-O: ...

### Question 15 — The arcade

| Minutes | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| No games | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| + Fishing (4, 14) | 0 | 0 | 0 | 0 | 14 | 14 | 14 | 14 |
| + Rings (5, 15) | ... | ... | ... | ... | ... | ... | ... | ... |
| + Darts (1, 8) | ... | ... | ... | ... | ... | ... | ... | ... |
| + Skee-ball (3, 11) | ... | ... | ... | ... | ... | ... | ... | ... |

1. Most tickets: ... · Games: ...
2. How you can tell Skee-ball is one, and the next box to look at: ...
3. Most tickets first: ... · Most tickets per minute first: ...
4. Sets for 4 games: ... · For 30 games: ...
5. Big-O: ...

### Question 16 — Find the bug

**How it gets 56:** ...

**The line you'd change, and what it should be:** ...

### Question 17 — Longest common subsequence

|  | L | O | N | G | E | S | T |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| **S** | ... | ... | ... | ... | ... | ... | ... |
| **T** | ... | ... | ... | ... | ... | ... | ... |
| **O** | ... | ... | ... | ... | ... | ... | ... |
| **N** | ... | ... | ... | ... | ... | ... | ... |
| **E** | ... | ... | ... | ... | ... | ... | ... |

1. Length: ... · The letters: ...
2. What `git diff` shows for the other lines: ...

---

## Part 3 — Choosing a Strategy

### Question 18 — What kind of algorithm is it?

| Algorithm | Strategy |
| :-- | :-: |
| Merge sort | ... |
| Kruskal's algorithm | ... |
| Try every set of games | ... |
| The table in Question 15 | ... |
| Dijkstra's algorithm | ... |

1. Why memoization doesn't help merge sort: ...
2. How to show that a greedy idea is wrong: ...

### Question 19 — Short answer

1. What you'd look for in a slow recursive function: ...
2. A reason to choose memoization: ... · A reason to choose tabulation: ...
