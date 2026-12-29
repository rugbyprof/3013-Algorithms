---
marp: true
theme: msu
size: 16:9
paginate: true
title: Bubble, selection, and insertion sort
description: Trace three elementary sorting algorithms and compare their movement and cost.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-sorting-dark.png)

<!-- _class: title -->

## Bubble, Selection, and Insertion sort

Three quadratic sorts; three different movement strategies

<!-- Begin by asking students how they sort a hand of cards. -->

---

## One input, three strategies

We will sort **[2, 5, 1, 4, 3]** into ascending order.

![Five unsorted number cards.](../images/running-example.svg)

Every algorithm compares values. The essential difference is what moves and where the sorted region grows.

> Bubble Sort finishes the right end. Selection and Insertion Sort grow a prefix on the left.

<!-- Establish “sorted” as nondecreasing order; equal values are allowed. -->

---

<!-- _class: split -->

## Bubble Sort swaps neighbors

![Five moves right through adjacent swaps in Bubble Sort.](../images/bubble-pass.svg)

### One pass sends a maximum right

Compare adjacent values and swap an inverted pair. The value 5 crosses one neighbor at a time until it reaches its final position.

The next pass ignores that final cell and repeats on the smaller unsorted prefix.

<!-- This is the summary. The next three slides show every comparison. 5 swaps with 1, then 4, then 3. -->

---

<!-- _class: walk -->

## Bubble Sort, pass 1: 5 moves to the end

![Pass 1 of Bubble Sort, one row per comparison. Three swaps carry 5 to the last cell.](../images/bubble-walk-1.svg)

Gold marks the pair being compared. Dark cells are **final**.

<!-- Read one row at a time and have students call out swap or leave before you point at the answer. 2 and 5 are already in order, so the first comparison changes nothing. After that 5 loses every comparison and rides to the end. -->

---

<!-- _class: walk -->

## Bubble Sort, pass 2: stop one cell earlier

![Pass 2 of Bubble Sort. Two swaps in three comparisons leave the array sorted.](../images/bubble-walk-2.svg)

Index 4 is final, so this pass makes only three comparisons.

<!-- Ask why we do not compare 4 with 5. Point out that the array is now sorted, but the algorithm does not know that yet. We can see it; the code has only compared neighbors, and it swapped twice in this pass. -->

---

<!-- _class: walk -->

## Bubble Sort, pass 3: no swaps, so stop

![Pass 3 of Bubble Sort. Two comparisons and no swaps, so the algorithm stops.](../images/bubble-walk-3.svg)

A full pass with no swaps proves the array is sorted. Pass 4 never runs.

> Total: 9 comparisons and 5 swaps

<!-- This is the swapped flag at work. Without it, pass 4 would compare 1 and 2 once more, for 10 comparisons. -->

---

<!-- _class: split -->

## Selection Sort chooses one minimum

![Selection Sort scans to find one, then swaps one to the front.](../images/selection-pass.svg)

### Scan first, then swap once

Inspect the entire unsorted suffix, remember the minimum index, then swap that minimum into the next prefix position.

The scan makes the position final, but it can disturb values that the minimum jumps over.

<!-- Contrast this with Bubble Sort: Selection Sort moves 1 directly to the front, but first examines every candidate. The next four slides show every comparison. -->

---

<!-- _class: walk -->

## Selection Sort, pass 1: find the smallest

![Pass 1 of Selection Sort. The scan finds 1 at index 2, then swaps it with the 2 at index 0.](../images/selection-walk-1.svg)

Wine marks the smallest value **so far**. Gold is the value being checked.

<!-- We find 1 at index 2 but keep scanning, because something smaller could still be ahead. Nothing moves until the scan ends. Then there is exactly one swap. -->

---

<!-- _class: walk -->

## Selection Sort, pass 2: find the next smallest

![Pass 2 of Selection Sort. The scan starts at index 1, finds 2 at index 2, and swaps it with 5.](../images/selection-walk-2.svg)

Index 0 is final, so the scan starts with 5 as the smallest so far.

<!-- Same steps on a shorter range. The 2 that was pushed away in pass 1 now comes back to its final place. -->

---

<!-- _class: walk -->

## Selection Sort, pass 3: the minimum changes twice

![Pass 3 of Selection Sort. The minimum changes from 5 to 4 to 3, then 3 swaps with 5.](../images/selection-walk-3.svg)

minIndex changes twice, but there is still only **one swap**.

<!-- Contrast with Bubble Sort, which would swap each time it found an inverted pair. The array is now sorted, but Selection Sort has no way to notice. -->

---

<!-- _class: walk -->

## Selection Sort, pass 4: check even when sorted

![Pass 4 of Selection Sort. 5 is not smaller than 4, so no swap is needed.](../images/selection-walk-4.svg)

The last value has nowhere else to go, so five values need four passes.

> Total: 10 comparisons and 3 swaps

<!-- Selection Sort makes 10 comparisons for any five values, in any order: 4 + 3 + 2 + 1. -->

---

<!-- _class: split -->

## Insertion Sort opens a gap

![Insertion Sort takes one as a key, shifts five and two right, and inserts one.](../images/insertion-pass.svg)

### Grow a sorted prefix

Take the next value as a temporary **key**. Shift larger prefix values right until the key fits in the gap.

This mirrors putting the next card into a sorted hand.

<!-- Emphasize that 1 is held outside the array momentarily while 5 and then 2 shift right. The next four slides show every comparison, starting with the insertion of 5. -->

---

<!-- _class: walk -->

## Insertion Sort, insert 5: already in place

![Inserting 5 into the prefix holding 2. One comparison, no shifts.](../images/insertion-walk-1.svg)

Dark cells are **sorted so far**, but not final. The dashed cell is the gap.

<!-- One value is always a sorted prefix, so we start at index 1. The gap is a picture of the idea: in memory a[j] still holds its old value until something is written over it, which is why the code saves key first. -->

---

<!-- _class: walk -->

## Insertion Sort, insert 1: shift everything

![Inserting 1. Both 5 and 2 shift right, and 1 goes in index 0.](../images/insertion-walk-2.svg)

The gap moves left with each shift. This time it reaches index 0.

<!-- This is the case that needs j > 0. Ask what a[j - 1] would read when j is 0. -->

---

<!-- _class: walk -->

## Insertion Sort, insert 4: stop early

![Inserting 4. 5 shifts right, then 2 stops the search and 4 goes in index 2.](../images/insertion-walk-3.svg)

Once 2 is not greater than 4, nothing further left can be either.

<!-- Ask why we can stop without checking 1. The prefix is sorted, so everything left of 2 is no larger than 2. -->

---

<!-- _class: walk -->

## Insertion Sort, insert 3: finish the prefix

![Inserting 3. 5 and 4 shift right, and 3 goes in index 2. The array is sorted.](../images/insertion-walk-4.svg)

> Total: 8 comparisons and 5 shifts

<!-- The five shifts match the five inversions in the original array: (2,1), (5,1), (5,4), (5,3), (4,3). Bubble Sort made five swaps for the same reason. -->

---

<!-- _class: compact -->

## Three routes to the same answer

Starting from **[2, 5, 1, 4, 3]**:

| After       | Bubble          | Selection       | Insertion       |
| ----------- | --------------- | --------------- | --------------- |
| Pass 1      | [2, 1, 4, 3, 5] | [1, 5, 2, 4, 3] | [2, 5, 1, 4, 3] |
| Pass 2      | [1, 2, 3, 4, 5] | [1, 2, 5, 4, 3] | [1, 2, 5, 4, 3] |
| Pass 3      | No swaps, stop  | [1, 2, 3, 4, 5] | [1, 2, 4, 5, 3] |
| Pass 4      |                 | [1, 2, 3, 4, 5] | [1, 2, 3, 4, 5] |
| Comparisons | 9               | 10              | 8               |
| Movement    | 5 swaps         | 3 swaps         | 5 shifts        |

<!-- Selection and Insertion match after pass 2. That is a coincidence of this input: Selection's prefix is final, while Insertion's prefix is only sorted so far. A swap costs about three assignments and a shift costs one, so 5 swaps and 5 shifts are not the same amount of work. -->

---

<!-- _class: compact -->

## Bubble Sort: the right end becomes final

~~~cpp
for (std::size_t end = a.size(); end > 1; --end) {
    bool swapped = false;
    for (std::size_t j = 0; j + 1 < end; ++j) {
        if (a[j] > a[j + 1]) {
            std::swap(a[j], a[j + 1]);
            swapped = true;
        }
    }
    if (!swapped) return;
}
~~~

After each pass, <code>a[end - 1]</code> holds the largest value from the remaining region.

> No swaps in a full pass? Then every neighbor is in order: it's sorted.

<!-- Explain the bounds: j + 1 remains a valid index. The flag makes the best case linear. -->

---

## Selection Sort: the left prefix becomes final

~~~cpp
#include <cstddef>

for (std::size_t i = 0; i + 1 < a.size(); ++i) {
    std::size_t minIndex = i;
    for (std::size_t j = i + 1; j < a.size(); ++j)
        if (a[j] < a[minIndex]) minIndex = j;
    if (minIndex != i) std::swap(a[i], a[minIndex]);
}
~~~

Before pass <code>i</code>, <code>[0, i)</code> contains the smallest values in sorted order.

> A sorted input still requires a full suffix scan: the algorithm must verify that no smaller value exists.

<!-- Derive (n - 1) + (n - 2) + ... + 1 comparisons. -->

---

## Insertion Sort: the prefix stays sorted

~~~cpp
#include <cstddef>

for (std::size_t i = 1; i < a.size(); ++i) {
    int key = a[i];
    std::size_t j = i;
    while (j > 0 && a[j - 1] > key) {
        a[j] = a[j - 1];
        --j;
    }
    a[j] = key;
}
~~~

Before iteration <code>i</code>, <code>[0, i)</code> is sorted. Shifts create exactly one correct gap for <code>key</code>.

> <code>j > 0</code> comes first: short-circuit evaluation protects the access to <code>a[j - 1]</code>.

<!-- Connect the loop count to inversions: each earlier larger value requires one shift. -->

---

<!-- _class: compact -->

## Same worst case, different behavior

| Property        |           Bubble |     Selection |     Insertion |
| --------------- | ---------------: | ------------: | ------------: |
| Best case       | Θ(n), early exit |         Θ(n²) |          Θ(n) |
| Average / worst |    Θ(n²) / Θ(n²) | Θ(n²) / Θ(n²) | Θ(n²) / Θ(n²) |
| Extra space     |             Θ(1) |          Θ(1) |          Θ(1) |
| Stable?         |              Yes |            No |           Yes |
| Adaptive?       |              Yes |            No |           Yes |

Selection Sort pays Θ(n²) comparisons even on sorted data. Bubble and Insertion Sort can take advantage of existing order.

<!-- “Best case” assumes the optimized Bubble Sort shown earlier. -->

---

<!-- _class: figure -->

## Comparisons and movement are separate costs

![Bubble Sort compares adjacent pairs on each pass and makes many neighbor swaps. Selection Sort compares the entire remaining suffix but makes at most n − 1 swaps. Insertion Sort compares leftward until the key fits and shifts larger prefix values.](../images/work-comparison.svg)

- **Selection Sort:** many comparisons, but at most n − 1 swaps
- **Bubble Sort:** adjacent swaps can total Θ(n²)
- **Insertion Sort:** shifts once per earlier larger value

<!-- A swap typically requires several assignments. Fewer swaps alone does not prove an algorithm is faster. -->

---

## Stability preserves records with equal keys

Suppose <code>2a</code> and <code>2b</code> have equal numeric keys but different associated records.

| Algorithm      | Stable? | Why                                               |
| -------------- | ------- | ------------------------------------------------- |
| Bubble Sort    | Yes     | Strict inversions swap                            |
| Selection Sort | No      | A distant minimum swap can jump over an equal key |
| Insertion Sort | Yes     | It shifts values strictly greater than the key    |

Selection Sort turns <code>[2a, 2b, 1]</code> into <code>[1, 2b, 2a]</code> on its first swap.

<!-- Give a record example: a stable second sort retains the order established by a first sort. -->

---

<!-- _class: pair -->

## Choose for the constraint you actually have

| Situation                            | Better fit                                     | Reason                                     |
| ------------------------------------ | ---------------------------------------------- | ------------------------------------------ |
| Explain adjacent swaps and bounds    | Bubble Sort                                    | Each comparison has a visible local effect |
| Minimize swaps on a small collection | Selection Sort                                 | At most one swap per outer pass            |
| Small or nearly sorted range         | Insertion Sort                                 | Few inversions mean few shifts             |
| Large general-purpose collection     | <code>std::sort</code> or a scalable algorithm | Quadratic growth does not scale            |

> Insertion Sort often appears inside hybrid algorithms as a fast base case for small subarrays.

<!-- Do not portray these three as general-purpose production sorts. -->

---

<!-- _class: dark -->

## Trace before you run

For **[4, 2, 5, 1, 3]**:

1. After one Bubble Sort pass, which value reaches its final position?
2. Which index holds the minimum during Selection Sort’s first pass?
3. After Insertion Sort inserts 5, what prefix is sorted?
4. Which ordinary algorithm may reverse equal values?

<!-- Answers: 5; index 3; [2, 4, 5]; Selection Sort. Ask for invariant-based explanations. -->

---

<!-- _class: dark -->

## What to Remember

- **Bubble Sort** swaps neighbors, and can stop early if a pass makes no swaps.
- **Selection Sort** makes at most n − 1 swaps, but always does every comparison.
- **Insertion Sort** is quick when the data is **nearly sorted**.
- All three are **Θ(n²)** in the worst case. Only Selection Sort isn't **stable**.

Next: **merge sort and quicksort**, which split the problem in half.

<!-- This is about the versions in this lesson. Bubble Sort can stop early only because of the swapped flag. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Which movement pattern best matches a hand of cards?
