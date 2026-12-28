# W04 — Recursion, Binary Search & O(n²) Sorts: Answers

|                 |      |
| :-------------- | :--- |
| **Name**        |      |
| **GitHub user** |      |
| **Date**        |      |

**How to use this file**

1. Copy this file into your course repo as `Worksheets/W04/W04-Answers.md`.
2. Replace every `...` with your answer. Leave the questions and headings alone so your answers are easy to find.
3. Put code answers inside the ` ```cpp ` blocks.
4. Run `git add`, `git commit`, and `git push` by **11:59 p.m. Monday, February 15**. Work that isn't pushed isn't turned in.

---

## Part 1 — Recursion

### Question 1 — Trace

1. `mystery(13)` returns ... and makes ... calls.
2. `mystery(16)` returns ... and makes ... calls.
3. What `mystery(n)` computes, and about how many calls it makes (Big-O): ...

### Question 2 — Count the calls

| First call |  fib(0)  |  fib(1)  |  fib(2)  |  fib(3)  |  fib(4)  |  fib(5)  |  fib(6)  |
| :--------- | :------: | :------: | :------: | :------: | :------: | :------: | :------: |
| Calls made |    1     |    1     |   ...    |   ...    |   ...    |   ...    |   ...    |

1. calls(n) = ...
2. Most `fib` frames on the stack at once during `fib(6)`: ...
3. Where the work goes in `fib(30)`, and what is done over and over: ...

### Question 3 — Find the bug

1. `sumTo(4)` returns: ...
2. The first five values of `n` for `sumTo(5)`, and how the program ends: ...
3. The fixed line: ...

### Question 4 — Write It

```cpp
int maxOf(const int a[], int n) {

}
```

1. Base case: ...
2. Calls made by `maxOf(a, 1000)`: ... · Big-O: ...
3. Why it might crash on 10,000,000 items when a loop wouldn't: ...

---

## Part 2 — Binary Search

### Question 5 — Trace

**a.** `search(a, 15, 63)`

| Probe |  lo   |  hi   |  mid  | a[mid] |
| :---: | :---: | :---: | :---: | :----: |
|   1   |  ...  |  ...  |  ...  |  ...   |
|   2   |  ...  |  ...  |  ...  |  ...   |

Add or remove rows as needed. **Returns:** ...

**b.** `search(a, 15, 30)`

| Probe |  lo   |  hi   |  mid  | a[mid] |
| :---: | :---: | :---: | :---: | :----: |
|   1   |  ...  |  ...  |  ...  |  ...   |
|   2   |  ...  |  ...  |  ...  |  ...   |

Add or remove rows as needed. **Returns:** ... · **When the loop ends:** lo = ..., hi = ...

### Question 6 — How many probes?

| n             |  15   | 1,000 | 1,000,000 |
| :------------ | :---: | :---: | :-------: |
| Linear search |  ...  |  ...  |    ...    |
| Binary search |  ...  |  ...  |    ...    |

1. Formula for binary search's worst case: ...
2. Sort first for one lookup? For 100,000 lookups? Why: ...

### Question 7 — Find the bug

`hi = mid;` instead of `hi = mid - 1;`. `search(a, 3, 0)` on `a = {1, 3, 5}`:

| Probe |  lo   |  hi   |  mid  | a[mid] |
| :---: | :---: | :---: | :---: | :----: |
|   1   |  ...  |  ...  |  ...  |  ...   |
|   2   |  ...  |  ...  |  ...  |  ...   |
|   3   |  ...  |  ...  |  ...  |  ...   |
|   4   |  ...  |  ...  |  ...  |  ...   |

1. What happens, and why the loop never ends: ...
2. Does `search(a, 3, 6)` finish? Does `search(a, 3, 2)`? ...
3. Why `lo + (hi - lo) / 2` matters for lo = 1,500,000,000 and hi = 2,000,000,000: ...

### Question 8 — Recursive binary search

|  (1)  |  (2)  |  (3)  |  (4)  |  (5)  |
| :---: | :---: | :---: | :---: | :---: |
|  ...  |  ...  |  ...  |  ...  |  ...  |

1. First call: `search(a, ..., ..., key)`
2. T(n) = ..., which is O(...)
3. About how many frames deep for n = 1,000,000: ...

---

## Part 3 — Simple Recurrences

### Question 9 — Expand and match

T(1) = 1; round n/2 down. Examples: binary search (Q8), maxOf (Q4), Towers of Hanoi, recursive selection sort, merge sort.

|   #   | Recurrence           | T(8)  | Big-O | Example |
| :---: | :------------------- | :---: | :---: | :------ |
|   a   | T(n) = T(n − 1) + 1  |  ...  |  ...  | ...     |
|   b   | T(n) = T(n / 2) + 1  |  ...  |  ...  | ...     |
|   c   | T(n) = T(n − 1) + n  |  ...  |  ...  | ...     |
|   d   | T(n) = 2T(n − 1) + 1 |  ...  |  ...  | ...     |
|   e   | T(n) = 2T(n / 2) + n |  ...  |  ...  | ...     |

---

## Part 4 — The O(n²) Sorts

### Question 10 — Trace all three

Start: `[5 2 9 1 6 3]`. Write *did not run* for a pass that never runs.

**a. Bubble sort**

| Pass (i)  | Array after the pass | Swaps this pass |
| :-------- | :------------------- | :-------------: |
| 1 (i = 0) | ...                  |       ...       |
| 2 (i = 1) | ...                  |       ...       |
| 3 (i = 2) | ...                  |       ...       |
| 4 (i = 3) | ...                  |       ...       |
| 5 (i = 4) | ...                  |       ...       |

**b. Selection sort**

| Pass (i)  | Array after the pass | Swapped? (y / n) |
| :-------- | :------------------- | :--------------: |
| 1 (i = 0) | ...                  |       ...        |
| 2 (i = 1) | ...                  |       ...        |
| 3 (i = 2) | ...                  |       ...        |
| 4 (i = 3) | ...                  |       ...        |
| 5 (i = 4) | ...                  |       ...        |

**c. Insertion sort**

| Pass (i) | Array after the pass | Shifts this pass |
| :------- | :------------------- | :--------------: |
| i = 1    | ...                  |       ...        |
| i = 2    | ...                  |       ...        |
| i = 3    | ...                  |       ...        |
| i = 4    | ...                  |       ...        |
| i = 5    | ...                  |       ...        |

1. Inversions in `[5 2 9 1 6 3]`: ... · What you notice: ...

### Question 11 — Count it

n = 10. Swaps for bubble and selection; shifts for insertion.

| Sort      | Sorted: comparisons | Sorted: swaps / shifts | Reversed: comparisons | Reversed: swaps / shifts | Best Big-O | Worst Big-O |
| :-------- | :-----------------: | :--------------------: | :-------------------: | :----------------------: | :--------: | :---------: |
| Bubble    |         ...         |          ...           |          ...          |           ...            |    ...     |     ...     |
| Selection |         ...         |          ...           |          ...          |           ...            |    ...     |     ...     |
| Insertion |         ...         |          ...           |          ...          |           ...            |    ...     |     ...     |

1. The sort with the same comparisons on every input, and why it can't stop early: ...

### Question 12 — Stable or not?

Start: 3♥ 3♠ 1♦

| Sort      | Final order | Stable here? (y / n) |
| :-------- | :---------- | :------------------: |
| Bubble    | ...         |         ...          |
| Selection | ...         |         ...          |
| Insertion | ...         |         ...          |

1. The line that moved a 3 past the other 3: ...
2. What `>=` instead of `>` would do to bubble sort's stability: ...

### Question 13 — Pick the sort

1. 50,000 sorted names, 20 new ones added to the end each night: ...
2. Cheap comparisons, very expensive writes: ...
