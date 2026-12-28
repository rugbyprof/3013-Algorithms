# W09 — Hash Tables & Graphs: Answers

|                 |      |
| :-------------- | :--- |
| **Name**        |      |
| **GitHub user** |      |
| **Date**        |      |

**How to use this file**

1. Copy this file into your course repo as `Worksheets/W09/W09-Answers.md`.
2. Replace every `...` with your answer. Leave the questions and headings alone so your answers are easy to find.
3. Put code answers inside the ` ```cpp ` blocks.
4. In a table of slots, clear the `...` from any slot that stays empty.
5. Run `git add`, `git commit`, and `git push` by **11:59 p.m. Monday, April 12**. Work that isn't pushed isn't turned in.

---

## Part 1 — Hash Tables

Questions 1 to 5 use the keys `14 26 36 5 21 47 32`, in that order, and 11 slots.

### Question 1 — Chaining

| Key | 14 | 26 | 36 | 5 | 21 | 47 | 32 |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| k mod 11 | ... | ... | ... | ... | ... | ... | ... |

| Slot | List, first to last |
| :-- | :-: |
| 0 | ... |
| 1 | ... |
| 2 | ... |
| 3 | ... |
| 4 | ... |
| 5 | ... |
| 6 | ... |
| 7 | ... |
| 8 | ... |
| 9 | ... |
| 10 | ... |

1. Load factor: ... · Compares to find 47: ... · To find out that 25 isn't there: ...
2. Why a slot that isn't empty doesn't mean that 25 is in the table: ...
3. `-20 % 11` is ... · What would go wrong: ... · An expression that always gives a slot from 0 to 10: ...

### Question 2 — Linear probing

| Slot | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Key | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... |

| Insert | 14 | 26 | 36 | 5 | 21 | 47 | 32 | Total |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Slots checked | ... | ... | ... | ... | ... | ... | ... | ... |

1. Slots checked to find 47: ... · For 25: ... · For 43: ...
2. How a search knows that it can stop: ...
3. What it's called: ... · The chance that a new key ends up in slot 8: ...

### Question 3 — Remove

1. Keys that can't be found anymore, and why: ...
2. Slots checked to find 5, with the marker: ...
3. Slot for 58: ... · How far you still have to look, and why: ...

### Question 4 — Time to grow

1. The key that makes it grow: ...

| Key | 14 | 26 | 36 | 5 | 21 | 47 | 32 |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| k mod 23 | ... | ... | ... | ... | ... | ... | ... |

1. Keys that need more than one check: ... · Load factor: ...
2. Why you can't copy each key to the same slot number: ...
3. Why an insert is still O(1) on average: ...

### Question 5 — Double hashing

| Slot | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Key | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... | ... |

1. Keys that had to jump, and their steps: ...
2. Slots checked in all: ... · Compared with linear probing: ...
3. Why not k mod 5, and the key that could be a problem: ...
4. Slots it tries: ... · A size that avoids this: ...

### Question 6 — Good or bad?

| Key | Hash function | Good? | If not, what goes wrong? |
| :-- | :-: | :-: | :-: |
| a student's ID number | `return 7;` | ... | ... |
| a word | `return word.size() % m;` | ... | ... |
| a file name | `return time(0) % m;` | ... | ... |
| an order number | `return order % m;`, m prime | ... | ... |

1. AB: ... · BA: ... · Adding the letters: ...
2. Slot for AB: ... · Slot for BA: ... · Different hash numbers don't always mean: ...

### Question 7 — The size of the table

| Size | 16 | 17 | 18 |
| :-- | :-: | :-: | :-: |
| Slots used | ... | ... | ... |

1. The size you'd choose, and why the other two do so badly: ...

### Question 8 — Find the bugs

1. Searching for 32, and the fix: ...
2. `contains(36)` after 36 is removed, and the fix: ...
3. No empty slots, and the fix: ...

### Question 9 — Write It: the first repeat

```cpp
int firstRepeat(const vector<int> &v) {

}
```

1. Yours: ... · Two nested loops: ...

### Question 10 — Which one would you use?

| Job | Your choice | Why? |
| :-- | :-: | :-: |
| Price by barcode | ... | ... |
| Appointments from 1:00 to 3:00 | ... | ... |
| Finish a street name | ... | ... |
| Count the words in a book | ... | ... |

1. Worst case: ... · When it happens: ...
2. `set`: ... · `unordered_set`: ...

---

## Part 2 — Graphs

### Question 11 — The right words

Questions 11 to 14 use the edges AB, AC, BC, BD, CE, DE, and FG.

| Vertex | A | B | C | D | E | F | G | Sum |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Degree | ... | ... | ... | ... | ... | ... | ... | ... |

1. Order: ... · Size: ... · N(C) = ... · Connected components: ...
2. Why the sum is twice the number of edges: ...
3. Nine people, three handshakes each: ...
4. Is it a tree? Two reasons: ...
5. Games: ... · What the graph is called: ...
6. Why it isn't bipartite: ... · An edge to take away: ...

### Question 12 — Two ways to store it

|  | A | B | C | D | E | F | G |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| **A** | ... | ... | ... | ... | ... | ... | ... |
| **B** | ... | ... | ... | ... | ... | ... | ... |
| **C** | ... | ... | ... | ... | ... | ... | ... |
| **D** | ... | ... | ... | ... | ... | ... | ... |
| **E** | ... | ... | ... | ... | ... | ... | ... |
| **F** | ... | ... | ... | ... | ... | ... | ... |
| **G** | ... | ... | ... | ... | ... | ... | ... |

| Vertex | Neighbors |
| :-- | :-: |
| A | ... |
| B | ... |
| C | ... |
| D | ... |
| E | ... |
| F | ... |
| G | ... |

1. 1s in the matrix: ... · Entries in all of the lists: ...
2. Why the two halves match, and when they wouldn't: ...

### Question 13 — What does each one cost?

|  | Adjacency matrix | Adjacency lists |
| :-- | :-: | :-: |
| Memory | ... | ... |
| Is there an edge from u to v? | ... | ... |
| Go through all of the neighbors of v | ... | ... |

1. Entries in the matrix: ... · In the lists: ...
2. 400 cities, and why: ...
3. Sparse or dense, and which one you'd use: ...

### Question 14 — Walk, trail, path, or cycle?

| Vertices, in order | Name |
| :-- | :-: |
| A, B, D, E, C | ... |
| A, B, D, E, C, B | ... |
| A, D, E, C | ... |
| D, B, C, B, A | ... |
| B, D, E, C, B | ... |
| C, B, D | ... |

### Question 15 — Directed and weighted

The edges are P→Q (4), P→R (1), R→Q (2), Q→S (5), R→S (8), and S→T (3).

| Vertex | P | Q | R | S | T | Sum |
| :-- | :-: | :-: | :-: | :-: | :-: | :-: |
| In-degree | ... | ... | ... | ... | ... | ... |
| Out-degree | ... | ... | ... | ... | ... | ... |

1. Every path from P to T, with its length and cost: ...
2. Is the path with the fewest edges the cheapest? ...
3. Is it a DAG? ... · The order you took the vertices away: ...
4. With T→R added, is it a DAG? ... · Strongly connected? ... · Why or why not: ...

### Question 16 — Remember where you've been

| Call | Printed |
| :-- | :-: |
| `visit(A)` | ... |
| `visit(D)` | ... |
| `visit(G)` | ... |

1. The first six letters without the `if`: ... · How it ends: ...
2. What goes wrong when `visited[v] = true;` comes last: ...

### Question 17 — Write It: count the pieces

```cpp
int countComponents() {

}
```

1. Big-O: ... · Why it isn't O(V × (V + E)): ...

### Question 18 — Turn it into a graph

| Problem | Vertices | Edges | D / U | W / N |
| :-- | :-: | :-: | :-: | :-: |
| Chess tournament | ... | ... | ... | ... |
| Power lines | ... | ... | ... | ... |
| COLD to WARM | ... | ... | ... | ... |
