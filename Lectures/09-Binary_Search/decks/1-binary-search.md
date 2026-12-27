---
marp: true
theme: msu
size: 16:9
paginate: true
title: Binary search
description: Trace binary search with moving low, middle, and high pointers; compare it to linear search and implement it safely in C++.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-binary-search-dark.png)

<!-- _class: title -->

## Binary search

How can three indices find a key without reading every value in a sorted array?

<!-- Start with the question, then point to 9 as the first middle value. Explain that the visual sequence will keep the same target and array while the pointers move. -->

---

<!-- _class: figure -->

## Linear search checks; binary search eliminates

Linear search works on any sequence. Binary search earns its speed by requiring sorted data and jumping to the middle.

![Linear search checks one item at a time. Binary search discards half of a sorted range.](../images/linear-v-binary.svg)

<!-- The highlighted cells are not a comparison count for the same target. They show the different habits: visit in order versus make a middle comparison. -->

---

## The sorted-array requirement is the whole idea

For an ascending array, compare the target with `data[mid]`.

| Comparison            | What it proves                    | Next range       |
| --------------------- | --------------------------------- | ---------------- |
| `target == data[mid]` | Found the target                  | Stop             |
| `target < data[mid]`  | Target can only be left of `mid`  | `high = mid - 1` |
| `target > data[mid]`  | Target can only be right of `mid` | `low = mid + 1`  |

> Without sorted order, a middle comparison cannot rule out either half.

<!-- Use an unordered example to ask whether a value smaller than the middle must be on the left. It need not be. -->

---

## Our running example

Search for **23** in this sorted array.

`[1, 3, 5, 7, 9, 11, 13, 17, 23, 37]`

Start with `low = 0` and `high = 9`. The candidate range includes both endpoints.

```cpp
int mid = low + (high - low) / 2;
```

<!-- Establish zero-based indexing before the trace. The safe midpoint formula has the same result as (low + high) / 2 without risking an overflow in a wider index type. -->

---

<!-- _class: figure -->

## First comparison: inspect index 4

`mid = 0 + (9 - 0) / 2 = 4`, so `data[mid]` is 9.

![Low, middle, and high point to the first search range.](../images/search-step-1.svg)

<!-- Read the pointers from left to right. Since 23 is larger than 9, nothing at or left of index 4 can be the target. -->

---

<!-- _class: figure -->

## Second comparison: inspect index 7

The remaining range is indices 5 through 9. `mid = 5 + (9 - 5) / 2 = 7`, so `data[mid]` is 17.

![The lower half from the prior step fades away as low moves to index 5.](../images/search-step-2.svg)

<!-- Ask students to predict mid before revealing this slide. The gray cells preserve the context while showing that the search no longer considers them. -->

---

<!-- _class: figure -->

## Third comparison: inspect index 8

The remaining range is indices 8 through 9. `mid = 8 + (9 - 8) / 2 = 8`.

![Low and middle meet at the target.](../images/search-step-3.svg)

<!-- The algorithm compares 23 with 23, returns 8, and stops. Point out that high is still 9; a successful match ends the search immediately. -->

---

## A range invariant keeps the loop honest

At the start of every iteration:

> If the target occurs in the array, it occurs between `low` and `high`, inclusive.

Every failed comparison removes a half that cannot contain the target. When `low > high`, no candidate positions remain.

<!-- Connect each pointer update to the invariant. This is also a clean way to reason about off-by-one errors. -->

---

## The iterative algorithm

```cpp
int binary_search(const std::vector<int>& data, int target) {
    int low = 0;
    int high = static_cast<int>(data.size()) - 1;

    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (data[mid] == target) return mid;
        if (data[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}
```

<!-- The empty vector gives high = -1 after the cast, so the loop does not run. In production code, choose an index type and not-found convention that fit the surrounding API. -->

---

## A missing target ends when the range crosses

Search for **14** in the same array. The comparisons visit 9, 17, and 13.

| After comparing | Update     | Candidate indices |
| --------------- | ---------- | ----------------- |
| 9               | `low = 5`  | 5–9               |
| 17              | `high = 6` | 5–6               |
| 13              | `low = 7`  | none              |

Because `low = 7` and `high = 6`, the loop ends and returns `-1`.

<!-- Ask why the final update is low, not high. Fourteen is larger than 13, so it would have to be to the right. But the right side is already excluded. -->

---

## Each comparison halves the candidate range

|    Array size | At most about this many comparisons |
| ------------: | ----------------------------------: |
|            16 |                                   4 |
|         1,024 |                                  10 |
|     1,048,576 |                                  20 |
| 1,073,741,824 |                                  30 |

Binary search takes **O(log n)** comparisons in the worst case.

<!-- The exact worst-case count varies by implementation and whether the target is present. The table gives powers of two to make the doubling pattern visible. -->

---

<!-- _class: figure -->

## Arrays can jump to the middle; linked lists cannot

Binary search relies on indexed access to `data[mid]`.

![An array jumps directly to the middle. A linked list must follow links to reach it.](../images/access.svg)

<!-- Even if the list is sorted, finding a middle node requires traversal. Repeating that traversal removes binary search's logarithmic advantage. -->

---

## Sorting changes the total cost

| Situation                          | Good first choice                                            |
| ---------------------------------- | ------------------------------------------------------------ |
| One search in unsorted data        | Linear search                                                |
| Many searches in mostly fixed data | Sort once, then binary search                                |
| Frequent inserts and searches      | Consider a balanced tree or heap, depending on the operation |

Sorting unsorted data costs time. Binary search pays off when later searches can reuse that order.

<!-- Make clear that a heap helps find an extreme item but does not support ordinary binary search. A balanced BST supports ordered lookup and updates with different tradeoffs. -->

---

## Duplicates require a policy

The basic algorithm returns **an** matching index. With duplicates, that might not be the first or last copy.

| Need             | Keep searching after a match toward      |
| ---------------- | ---------------------------------------- |
| First occurrence | the left                                 |
| Last occurrence  | the right                                |
| Insertion point  | the first value not less than the target |

The boundary update changes, but the sorted-range invariant stays the same.

<!-- Ask what index the standard algorithm may return for [1, 3, 3, 3, 8]. The answer depends on the midpoint sequence. -->

---

<!-- _class: dark -->

## Trace it yourself

Search for **31** in:

`[2, 5, 8, 12, 16, 23, 31, 44, 57]`

1. What are `low`, `mid`, and `high` at the first comparison?
2. Which half disappears after each failed comparison?
3. What index should the function return?

<!-- Answers: first low 0, high 8, mid 4 with value 16. Then low becomes 5; mid becomes 6 with value 31; return 6. -->

---

<!-- _class: dark -->

## What to Remember

- Binary search needs sorted data and efficient indexed access.
- Compare the target with the middle value, then keep only one half.
- Use `low <= high` for an inclusive range and move past `mid` after a failed comparison.
- The search needs O(log n) comparisons because the candidate range halves each time.

> The power comes from what each comparison lets us discard.

<!-- Close by asking students to explain the difference between the array's values and the pointer indices. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
