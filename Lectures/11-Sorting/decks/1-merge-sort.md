---
marp: true
theme: msu
size: 16:9
paginate: true
title: Merge sort
description: Split in half, sort the halves, and put them back together.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-generic-sorting-dark.png)

<!-- _class: title -->

### FASTER SORTING 1 OF 3

## Merge sort

Sorting is hard. Merging two sorted piles is easy.

<!-- First of three decks. This one follows Merge_Sort.pptx and uses the same array. Merge sort and quicksort share one class, and the linear sorts get the next one. make test, make count, and make timing run the code. -->

---

## We need something faster

| Items | Insertion sort | Merge sort |
| ---: | ---: | ---: |
| 50,000 | 150 ms | 1.5 ms |
| 1,000,000 | about 1 minute | 39 ms |

At 50,000 items, it's already **100 times** faster. And the gap grows.

<!-- From make timing, on an Apple laptop, rounded. The minute is an estimate: 20 times the items is 400 times the work, and 400 times 150 ms is 60 seconds. The rest was measured. -->

---

<!-- _class: dark -->

## Start with the easy part

Two piles of cards, each already sorted, face up. How do you make **one** sorted pile?

Look at the two top cards. Take the smaller one. Repeat.

> You never have to look any deeper than the top.

<!-- Do it with real cards. Ask why the smallest card left has to be one of the two on top. -->

---

<!-- _class: walk -->

## Merge two sorted halves

![Left: 1 2 4 6. Right: 3 5 7 8. Result: empty.](../images/merge-0.svg)

`i` and `j` mark the first item left in each half.

<!-- This is the last step of sorting 4 2 1 6 8 5 3 7, the array from the PowerPoint. The two halves are already sorted. -->

---

<!-- _class: walk -->

## Take the smaller one

![The 1 is in the result.](../images/merge-1.svg)

1 is smaller. Take it, and move `i`.

<!-- Ask which one goes next. -->

---

<!-- _class: walk -->

## Take the smaller one

![The result is 1 2.](../images/merge-2.svg)

2 is smaller than 3.

<!-- Ask which one goes next. -->

---

<!-- _class: walk -->

## Take the smaller one

![The result is 1 2 3.](../images/merge-3.svg)

This time the right one is smaller, so `j` moves.

<!-- Ask which one goes next. -->

---

<!-- _class: walk -->

## Take the smaller one

![The result is 1 2 3 4.](../images/merge-4.svg)

4 is smaller than 5.

<!-- Ask which one goes next. -->

---

<!-- _class: walk -->

## Take the smaller one

![The result is 1 2 3 4 5.](../images/merge-5.svg)

5 is smaller than 6.

<!-- Ask which one goes next. -->

---

<!-- _class: walk -->

## One half runs out

![The result is 1 2 3 4 5 6. The left half is finished.](../images/merge-6.svg)

The left half is empty. Do we need to compare any more?

<!-- No. What's left on the right is already sorted and bigger than everything in the result. -->

---

<!-- _class: walk -->

## Copy what is left

![The result is 1 through 8.](../images/merge-7.svg)

Copy the rest. 8 items took only **6** comparisons, and never more than n − 1.

<!-- Each comparison puts one item in the result, so merging n items is O(n). -->

---

<!-- _class: compact -->

## Merge, in code

```cpp
int i = lo, j = mid, k = lo;
while (i < mid && j < hi)
    temp[k++] = a[j] < a[i] ? a[j++] : a[i++];
while (i < mid) temp[k++] = a[i++];
while (j < hi)  temp[k++] = a[j++];
copy(temp.begin() + lo, temp.begin() + hi, a.begin() + lo);
```

The halves are `a[lo..mid)` and `a[mid..hi)`. We need a **second array**, `temp`, to merge into.

When `a[i]` and `a[j]` are **equal**, which one gets taken?

<!-- The left one, because a[j] < a[i] is false. That keeps equal items in their original order, so merge sort is stable. Change it to <= and it still sorts, but it isn't stable any more. The last two loops: only one of them ever runs. -->

---

<!-- _class: compact -->

## But who sorts the halves?

Merge sort does.

```cpp
void mergeSort(vector<int> &a, vector<int> &temp, int lo, int hi) {
    if (hi - lo < 2) return;               // 0 or 1 items: already sorted
    int mid = lo + (hi - lo) / 2;
    mergeSort(a, temp, lo, mid);
    mergeSort(a, temp, mid, hi);
    merge(a, temp, lo, mid, hi);
}
```

Trust the smaller calls. The halves come back sorted, and all we do is merge.

<!-- Same three questions as in the recursion lecture. Notice that no sorting happens on the way down. All of the work is in merge, on the way back. This is divide and conquer. -->

---

<!-- _class: walk -->

## Split

![Split into halves, quarters, and single items.](../images/merge-tree-0.svg)

Keep splitting until each piece has **one** item. One item is always sorted.

<!-- The real order is depth first: the whole left half is finished before the right half starts. Level by level is easier to see. -->

---

<!-- _class: walk -->

## Merge

![Pairs: 2 4, 1 6, 5 8, 3 7.](../images/merge-tree-1.svg)

Merge single items into sorted **pairs**.

<!-- Ask for the next row before you show it. -->

---

<!-- _class: walk -->

## Merge

![Fours: 1 2 4 6 and 3 5 7 8.](../images/merge-tree-2.svg)

Merge pairs into sorted **fours**. Each row has the same 8 items.

<!-- Ask for the next row before you show it. -->

---

<!-- _class: walk -->

## Merge

![The whole array: 1 2 3 4 5 6 7 8.](../images/merge-tree-3.svg)

One more merge, the one we just did, and it's sorted.

<!-- 3 levels of merging for 8 items, since log2 of 8 is 3. -->

---

<!-- _class: walk -->

## How much work is it?

![One piece of n, two of n/2, four of n/4, down to n pieces of 1. There are about log n levels.](../images/levels.svg)

Every level handles all **n** items. There are about **log n** levels. So it's **O(n log n)**.

<!-- As a recurrence: T(n) = 2T(n/2) + n. Expanding it: 4T(n/4) + 2n, then 8T(n/8) + 3n. After log n steps, that's n log n. For a million items, 20 levels. -->

---

## What it costs

| | Merge sort |
| --- | --- |
| Random, sorted, or reversed | **O(n log n)** every time |
| Extra memory | O(n), for `temp` |
| Stable? | **Yes** |

It's dependable: no input makes it slow. The price is the second array.

<!-- For 10,000 items: 120,501 comparisons on random input, 64,608 when it's already sorted. PowerPoint slide 14 counts the memory of a version that makes new arrays at every level. That's also O(n), since only one path of calls is alive at once. For linked lists, merging just changes links, so it needs no second array. That's in the linked list lecture. -->

---

## Where people use it

- **Linked lists:** merging just changes links.
- **Files too big for memory:** sort pieces that fit, save them, and merge the files. Merging only looks at the front of each.
- **When equal items must stay in order:** sort by name, then by date, and each date is still in name order.

<!-- The second one is called external sorting. Python's built-in sort is a relative of merge sort. It looks for pieces that are already in order and merges those. -->

---

## Your turn

1. Merge `2 6 7` and `1 3 9`. How many comparisons?
2. Show every level of merge sort on `6 3 8 1 7 2 5 4`.
3. What two sorted halves of 4 items need the **fewest** comparisons to merge? The **most**?
4. Someone changes `a[j] < a[i]` to `a[j] <= a[i]`. What breaks?

<!-- 1. 1 2 3 6 7 9, with 5 comparisons: 2-1, 2-3, 6-3, 6-9, 7-9. 2. Pairs 3 6, 1 8, 2 7, 4 5. Fours 1 3 6 8, 2 4 5 7. Then 1 to 8. 3. Fewest is 4: every item on one side is smaller than the other side. Most is 7: they alternate. 4. It still sorts, but equal items switch order, so it isn't stable. -->

---

<!-- _class: dark -->

## What to Remember

- Merging two sorted halves is **O(n)**.
- log n levels, n work on each: **O(n log n)**, always.
- It's **stable**, and needs a second array.
- The work happens **after** the recursive calls.

Next: what if we did the work **before** them?

<!-- That's quicksort. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
