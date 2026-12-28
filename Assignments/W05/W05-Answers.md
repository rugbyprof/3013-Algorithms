# W05 — Merge Sort, Quicksort & Linear Sorts: Answers

|                 |      |
| :-------------- | :--- |
| **Name**        |      |
| **GitHub user** |      |
| **Date**        |      |

**How to use this file**

1. Copy this file into your course repo as `Worksheets/W05/W05-Answers.md`.
2. Replace every `...` with your answer. Leave the questions and headings alone so your answers are easy to find.
3. Put code answers inside the ` ```cpp ` blocks.
4. Run `git add`, `git commit`, and `git push` by **11:59 p.m. Monday, February 22**. Work that isn't pushed isn't turned in.

---

## Part 1 — Merge Sort

### Question 1 — One merge

Merge `[3 8 12 20]` and `[5 9 10 15]`. Put **bold** on any item copied without a comparison.

|    k    |  0  |  1  |  2  |  3  |  4  |  5  |  6  |  7  |
| :-----: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| temp[k] | ... | ... | ... | ... | ... | ... | ... | ... |

1. Comparisons: ...
2. Two halves of 4: most ... · fewest ... · two halves that need the fewest: ...
3. Why one of the last two loops does nothing: ...

### Question 2 — Trace the levels

Start: `[6 2 9 4 8 1 7 3]`

| After merging into...       | Array | Comparisons |
| :-------------------------- | :---- | :---------: |
| pairs (four merges)         | ...   |     ...     |
| fours (two merges)          | ...   |     ...     |
| one piece of 8 (one merge)  | ...   |     ...     |

1. Total comparisons: ... · Total for `[1 2 3 4 5 6 7 8]`: ...
2. The merge right after `[2 6]` and `[4 9]`, and why: ...

### Question 3 — How much work?

| n         | Levels (log₂ n) | Merge sort: n log₂ n | Selection sort: comparisons |
| :-------- | :-------------: | :------------------: | :-------------------------: |
| 16        |       ...       |         ...          |             ...             |
| 1,024     |       ...       |         ...          |             ...             |
| 1,048,576 |       ...       |         ...          |    about 550,000,000,000    |

1. About how many times more comparisons selection sort makes for 1,048,576 items: ...
2. In T(n) = 2T(n/2) + n: the 2 is ... · the n/2 is ... · the + n is ...
3. What merge sort needs that W04's sorts don't, in Big-O: ...

### Question 4 — One character

Start: 3♥ 1♦ 3♠ 1♣

| Version        | After merging pairs | Final order | Stable? (y / n) |
| :------------- | :------------------ | :---------- | :-------------: |
| `a[j] < a[i]`  | ...                 | ...         |       ...       |
| `a[j] <= a[i]` | ...                 | ...         |       ...       |

1. Which half an equal item should come from, and why: ...
2. Data where losing stability would be a real problem: ...

### Question 5 — Write It

```cpp
vector<int> mergeSorted(const vector<int> &a, const vector<int> &b) {

}
```

1. Returned for `{1, 4, 4, 9}` and `{2, 4, 10, 11}`: ...
2. What would break with an empty vector and `||` instead of `&&`: ...

---

## Part 2 — Quicksort

### Question 6 — Trace one partition

`partition(a, 0, 7)`. Put **bold** on the 6 in each row. Add or remove rows as needed.

| Swap  | Array after the swap |  lo   |  hi   |
| :---: | :------------------- | :---: | :---: |
| start | **6** 3 9 1 8 4 7 2  |   0   |   7   |
|   1   | ...                  |  ...  |  ...  |
|   2   | ...                  |  ...  |  ...  |
|   3   | ...                  |  ...  |  ...  |

1. Returns ... · Left of the pivot: ... · Right of the pivot: ...
2. Comparisons: ... · Why it's always n − 1: ...

### Question 7 — Finish the sort

Add or remove rows as needed.

| Call (lo, hi) | Pivot | Pivot ends at | Whole array afterward |
| :------------ | :---: | :-----------: | :-------------------- |
| (0, 7)        |   6   |      ...      | ...                   |
| ...           |  ...  |      ...      | ...                   |
| ...           |  ...  |      ...      | ...                   |

1. The only possible pivot in `[2 1 4 3 5 9 7 8]`, and how you know: ...

### Question 8 — Good splits and bad ones

`quickSort` on `[1 2 3 4 5 6 7 8]`:

1. Calls to `partition`: ... · Total comparisons: ...
2. Even splits: T(n) = ..., O(...) · All on one side: T(n) = ..., O(...)
3. Why it might crash on 1,000,000 sorted items: ...
4. What a random pivot fixes: ...

### Question 9 — Find the bug

`quickSort(a, p, hi)` instead of `quickSort(a, p + 1, hi)`:

- What `partition` returns for `{1, 2}`, and the call that comes next: ...
- Why `{2, 1}` survives: ...

---

## Part 3 — Sorting Without Comparing

### Question 10 — Counting sort

`[3 1 4 1 0 3 3 1]`, k = 5

| Value         |  0  |  1  |  2  |  3  |  4  |
| :------------ | :-: | :-: | :-: | :-: | :-: |
| How many?     | ... | ... | ... | ... | ... |
| Starting slot | ... | ... | ... | ... | ... |

1. Slot for the first 3: ... · for the second 3: ... · What that says about stability: ...
2. Why 2 and 3 have the same starting slot: ...
3. Why it's a bad choice for 1,000 values between 0 and 2,000,000,000: ...

### Question 11 — Radix sort

| Pass     | List                             |
| :------- | :------------------------------- |
| start    | 362 45 718 325 62 148 415 730    |
| ones     | ...                              |
| tens     | ...                              |
| hundreds | ...                              |

1. What put 415 ahead of 718, and what kept it there: ...
2. What went wrong with hundreds, tens, ones: ...

---

## Part 4 — The Limit, and Choosing a Sort

### Question 12 — Why n log n?

| n   | n!  | Smallest q (comparisons needed) |
| :-: | :-: | :-----------------------------: |
|  3  |  6  |                3                |
|  4  | ... |               ...               |
|  6  | ... |               ...               |

1. How you know the 4-comparison claim is wrong: ...
2. Why counting sort doesn't break the rule: ...

### Question 13 — Side by side

| Sort                        | Average | Worst | Second array? (y / n) | Stable? (y / n) |
| :-------------------------- | :-----: | :---: | :-------------------: | :-------------: |
| Insertion (W04)             |   ...   |  ...  |          ...          |       ...       |
| Merge                       |   ...   |  ...  |          ...          |       ...       |
| Quick (first item as pivot) |   ...   |  ...  |          ...          |       ...       |
| Counting                    |   ...   |  ...  |          ...          |       ...       |

### Question 14 — Pick the sort

1. Class list sorted by name, now by grade: ...
2. A million decimals, almost no spare memory: ...
3. Two million 9-digit ID numbers: ...
4. A linked list with 100,000 nodes: ...
5. A 10-entry high-score table with one new score at the end: ...
