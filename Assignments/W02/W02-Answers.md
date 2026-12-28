# W02 — Array-Based Lists & Big-O: Answers

|                 |      |
| :-------------- | :--- |
| **Name**        |      |
| **GitHub user** |      |
| **Date**        |      |

**How to use this file**

1. Copy this file into your course repo as `Worksheets/W02/W02-Answers.md`.
2. Replace every `...` with your answer. Leave the questions and headings alone so your answers are easy to find.
3. Put code answers inside the ` ```cpp ` blocks.
4. Run `git add`, `git commit`, and `git push` by **11:59 p.m. Monday, February 1**. Work that isn't pushed isn't turned in.

---

## Part 1 — ArrayStack as a List

### Question 1 — Trace

Show every slot of the array, using `_` for an empty one.

|   #   | Call          | Array (every slot) |   n   | Capacity | Shifted | Copied |
| :---: | :------------ | :----------------- | :---: | :------: | :-----: | :----: |
|   1   | `add(0, 'A')` | [A]                |   1   |    1     |    0    |   0    |
|   2   | `add(1, 'B')` | ...                |  ...  |   ...    |   ...   |  ...   |
|   3   | `add(0, 'C')` | ...                |  ...  |   ...    |   ...   |  ...   |
|   4   | `add(2, 'D')` | ...                |  ...  |   ...    |   ...   |  ...   |
|   5   | `remove(1)`   | ...                |  ...  |   ...    |   ...   |  ...   |
|   6   | `add(1, 'E')` | ...                |  ...  |   ...    |   ...   |  ...   |

**Value returned by `remove(1)`:** ...

### Question 2 — The cost of a push

| Push #        |   1   |   2   |   3   |   4   |   5   |   6   |   7   |   8   |   9   |
| :------------ | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Cost          |   1   |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |
| Running total |   1   |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |

1. Which pushes are expensive, and the pattern in their numbers: ...
2. Is the total after 9 pushes less than 3 × 9, and what that says about the average cost: ...

---

## Part 2 — ArrayDeque

### Question 3 — Fill in the blank

`a.length = 8`, `j = 6`, `n = 4`.

|   #   | Blank(s)                                      | Answer    |
| :---: | :-------------------------------------------- | :-------- |
|   1   | index of item 0 · index of item 3             | ... · ... |
|   2   | index `addLast(x)` writes to                  | ...       |
|   3   | new `j` after `addFirst(x)`                   | ...       |
|   4   | index `removeFirst()` reads · new `j`         | ... · ... |

### Question 4 — Trace the deque

`a.length = 6`, starting empty with `j = 0`. Use `_` for an empty slot.

|   #   | Call            |   0   |   1   |   2   |   3   |   4   |   5   |   j   |   n   | Returns |
| :---: | :-------------- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :-----: |
|   1   | `addLast(A)`    |   A   |   _   |   _   |   _   |   _   |   _   |   0   |   1   |         |
|   2   | `addLast(B)`    |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |   ...   |
|   3   | `addFirst(C)`   |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |   ...   |
|   4   | `addFirst(D)`   |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |   ...   |
|   5   | `removeLast()`  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |   ...   |
|   6   | `addLast(E)`    |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |   ...   |
|   7   | `removeFirst()` |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |   ...   |

**Items from front to back after the last call:** ...

### Question 5 — Shift the smaller side

`n = 100`.

| Call         | Items shifted |
| :----------- | :------------ |
| `add(10, x)` | ...           |
| `add(50, x)` | ...           |
| `add(90, x)` | ...           |
| `add(0, x)`  | ...           |

1. Worst-case Big-O of `add(i, x)`, and which `i` causes it: ...
2. Why an `ArrayDeque` is a better queue than an `ArrayStack`: ...

---

## Part 3 — Big-O, Ω, and Θ

### Question 6 — Fill in the blank

|   #   | Blank(s)                                  | Answer          |
| :---: | :---------------------------------------- | :-------------- |
|   1   | O: f(n) ... c · g(n)                      | ...             |
|   2   | Ω: f(n) ... c · g(n)                      | ...             |
|   3   | Θ means both ... and ...                  | ... · ...       |
|   4   | O, Ω, and Θ give ... bounds               | ... · ... · ... |

### Question 7 — Prove it

Show that f(n) = 4n² + 10n + 3 is O(n²):

- c = ... and n₀ = ...
- Why f(n) ≤ c · n² for every n ≥ n₀: ...
- A value of n where c = 5, n₀ = 1 fails: ...
- Smallest n₀ that works with c = 5: ...

### Question 8 — True or false

|   #   | Statement               | T / F |
| :---: | :---------------------- | :---: |
|   a   | n² is O(n³)             |  ...  |
|   b   | n³ is O(n²)             |  ...  |
|   c   | 5n + 3 is Θ(n)          |  ...  |
|   d   | n log n is Ω(n)         |  ...  |
|   e   | 2ⁿ is O(n¹⁰)            |  ...  |
|   f   | 100 is O(1)             |  ...  |
|   g   | log₂ n is Θ(log₁₀ n)    |  ...  |
|   h   | n is Ω(n²)              |  ...  |

### Question 9 — Rank them

From slowest-growing (1) to fastest-growing (8): `n log n`, `2ⁿ`, `log n`, `n²`, `1000`, `n`, `√n`, `n!`

1. ...
2. ...
3. ...
4. ...
5. ...
6. ...
7. ...
8. ...

---

## Part 4 — Counting Operations

### Question 10 — Count it

See the worksheet for fragments a–e.

|   #   | `x++` runs (n = 8) | Big-O |
| :---: | :----------------: | :---: |
|   a   |        ...         |  ...  |
|   b   |        ...         |  ...  |
|   c   |        ...         |  ...  |
|   d   |        ...         |  ...  |
|   e   |        ...         |  ...  |

---

## Part 5 — Brute Force as a Baseline

### Question 11 — Two-sum

1. Pairs checked in the worst case when n = 1,000: ...
2. Worst-case Big-O: ...
3. A faster way if `a` is sorted, and its Big-O: ...

### Question 12 — Why it matters

At about 10⁹ simple steps per second:

| Steps                | n = 1,000 | n = 1,000,000 |
| :------------------- | :-------- | :------------ |
| n² / 2 (brute force) | ...       | ...           |
| n log₂ n             | ...       | ...           |

### Question 13 — Short answer

Two reasons to write the brute-force version first:

1. ...
2. ...
