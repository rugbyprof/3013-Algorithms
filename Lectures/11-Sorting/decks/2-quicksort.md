---
marp: true
theme: msu
size: 16:9
paginate: true
title: Quicksort
description: Put one item where it belongs, and split the rest around it.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-generic-sorting-dark.png)

<!-- _class: title -->

### FASTER SORTING 2 OF 3

## Quicksort

On a bad day, it is as slow as bubble sort. People use it anyway.

<!-- Second of three decks. It follows Quick_Sort.ppt and uses the same way to partition, the one in the Hungarian folk dance video. Show the video if you have time. The dancers do exactly what the slides do. -->

---

<!-- _class: compact -->

## Do the work first

|            | Before the recursive calls | After them |
| ---------- | -------------------------- | ---------- |
| Merge sort | Nothing, just split        | **Merge**  |
| Quicksort  | **Partition**              | Nothing    |

**Partition:** pick an item, the **pivot**. Move everything smaller to its left, and everything larger to its right.

Now the pivot is exactly where it belongs, and it **never moves again**.

<!-- Ask why it never moves again. Everything before it is smaller and everything after it is larger, however those get arranged. -->

---

<!-- _class: walk -->

## The pivot is 5

![5 2 8 1 9 3 7 4. The pivot, 5, is at index 0.](../images/partition-0.svg)

The pivot is the first item, **5**. Look from the **other** end for something that's on the wrong side.

<!-- In the dance, the pivot wears the hat. Everybody gets compared with that one dancer. -->

---

<!-- _class: walk -->

## Trade, and switch sides

![4 2 8 1 9 3 7 5. The pivot is at index 7.](../images/partition-1.svg)

4 trades places with the pivot. Now the pivot is at the right end, so look from the **left**.

<!-- 4 is where it should be, so lo moves past it. -->

---

<!-- _class: walk -->

## Trade, and switch sides

![4 2 5 1 9 3 7 8. The pivot is at index 2.](../images/partition-2.svg)

2 was fine. 8 is too big to be on the left, so it trades.

<!-- The gray ones are finished: they're on the correct side. -->

---

<!-- _class: walk -->

## Trade, and switch sides

![The 3 has traded with the pivot, which is now at index 5.](../images/partition-3.svg)

7 was fine. 3 is too small to be on the right, so it trades.

<!-- Ask who's next to trade. -->

---

<!-- _class: walk -->

## They meet

![4 2 3 1 5 9 7 8. The pivot is at index 4.](../images/partition-4.svg)

1 was fine, 9 traded, and `lo` meets `hi`. **5 is finished.**

<!-- Seven comparisons for eight items: each of the others is compared with the pivot once. -->

---

<!-- _class: compact -->

## Partition, in code

```cpp
int partition(vector<int> &a, int lo, int hi) {     // pivot starts at a[lo]
    while (lo < hi) {
        while (lo < hi && a[lo] < a[hi]) hi--;      // pivot is at lo
        if (lo < hi) swap(a[lo++], a[hi]);
        while (lo < hi && a[lo] < a[hi]) lo++;      // pivot is at hi
        if (lo < hi) swap(a[lo], a[hi--]);
    }
    return lo;                                      // where the pivot ended up
}
```

One trip through the array: **O(n)**, and no second array.

<!-- The two inner loops look the same except for which end moves. In the first, a[lo] is the pivot, and in the second, a[hi] is. There are many ways to partition. Books often show Lomuto's or Hoare's. They all do the same job. -->

---

<!-- _class: compact -->

## The whole sort

```cpp
void quickSort(vector<int> &a, int lo, int hi) {
    if (lo >= hi) return;
    int p = partition(a, lo, hi);
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}
```

Why don't the calls include `p`?

After the two calls, there's nothing left to do. Everything on the left is smaller than everything on the right.

<!-- p is already in its final place. If you include it, the recursion might never end: when the pivot is the largest, (lo, p) is the whole range again. -->

---

<!-- _class: walk -->

## Level by level

![Each row shows the pieces after they are partitioned. The gold pivots are finished.](../images/quick-tree.svg)

Each row partitions every piece that's left. **Gold** pivots are finished, and drop out.

<!-- Five rows for eight items. A perfect split every time would take four. Follow the 4 2 3 1 piece and check one of the partitions by hand. -->

---

## A good split and a bad one

**Down the middle, every time:** log n levels, n work on each.

T(n) = 2T(n/2) + n, the same as merge sort: **O(n log n)**

**All on one side, every time:** the next piece is only **one** item shorter.

T(n) = T(n − 1) + n, which adds up to n + (n − 1) + ... + 1: **O(n²)**

What input would do that, if the pivot is always the **first** item?

<!-- Let them think. Most people guess reversed, which is right, but so is sorted. That's the surprise on the next slide. -->

---

<!-- _class: walk -->

## Already sorted!

![Every pivot is the smallest item left, so each row is only one item shorter.](../images/quick-bad.svg)

The first item is the smallest, so nothing goes to its left. 7 items take 7 levels.

<!-- Data that's already sorted, or nearly, is very common. With plain recursion it's also n calls deep, so a big sorted array can overflow the stack. -->

---

<!-- _class: compact -->

## Pick the pivot at random

```cpp
swap(a[lo], a[randomIndex(lo, hi)]);     // then partition as before
```

Comparisons for 10,000 items:

| Input    | Merge sort | First as pivot | Random pivot |
| -------- | ---------: | -------------: | -----------: |
| Random   |    120,501 |        150,175 |      153,313 |
| Sorted   |     64,608 | **49,995,000** |      150,068 |
| Reversed |     69,008 | **49,995,000** |      158,796 |

Bad luck is still possible, but now no particular **input** is bad.

<!-- From make count. 49,995,000 is exactly n(n-1)/2. An unlucky run would need bad random choices over and over, which practically never happens for large n. Another common choice is the median of the first, middle, and last items. -->

---

## Good splits are not rare

What if every split is as lopsided as **90% and 10%**?

The bigger piece shrinks to 9/10 each time. For a million items, that's about **130** levels, not 20. But it's still O(log n) levels, so it's still **O(n log n)**.

It only goes wrong when a piece shrinks by a **fixed number** of items, and not by a fraction.

<!-- log base 10/9 of 1,000,000 is about 131. This is why the average case is good: a split doesn't have to be near the middle. -->

---

<!-- _class: compact -->

## What if lots of items are the same?

Sort 10,000 items that are **all 7s**. Compare these:

```cpp
while (lo < hi && a[lo] <  a[hi]) hi--;      // stop at an equal item
while (lo < hi && a[lo] <= a[hi]) hi--;      // walk past it
```

| 10,000 items        | Stop at equals | Walk past equals |
| ------------------- | -------------: | ---------------: |
| 10 different values |        119,234 |        3,814,276 |
| All the same        |        113,631 |   **49,995,000** |

Stopping makes trades that look useless. But it splits the equal items **evenly**.

<!-- The table changes both of the inner loops, and the pivot is random. A random pivot doesn't help here, because every choice is the same. The PowerPoint says to assume distinct items, and this is why. Another fix is to make three groups: smaller, equal, and larger. -->

---

<!-- _class: compact -->

## Is quicksort quick?

A million random ints:

|                |      Time |
| -------------- | --------: |
| Our merge sort |     39 ms |
| Our quicksort  |     51 ms |
| `std::sort`    | **15 ms** |

Ours isn't faster than merge sort on this computer. But it needs **no second array**, and it's the base for `std::sort`, which adds:

- insertion sort for small pieces
- a switch to **heap sort** if the splits go badly

<!-- The usual claim is that quicksort beats merge sort. It depends on the computer and the code, so measure. Merge sort made fewer comparisons, too. The standard requires std::sort to be O(n log n) even in the worst case, which plain quicksort can't promise. Heap sort comes in week 7. -->

---

## Your turn

1. Partition `6 9 2 7 1 8` with 6 as the pivot. Show each trade.
2. In `3 1 2 5 9 7`, which items could have been the pivot of the partition that was just done?
3. Is quicksort stable? Try it on `2a 1 2b`.
4. Which would you use: a million numbers, with almost no memory to spare?

<!-- 1. 1 9 2 7 6 8, then 1 6 2 7 9 8, then 1 2 6 7 9 8. 6 ends at index 2. 2. 5, since everything before it is smaller and everything after is larger. No other item qualifies: 3 has 1 and 2 after it, and 9 has 7 after it. 3. No. The pivot is 2a. 2b is equal, so they trade, and 2a ends up last: 2b 1 2a. The rest sorts to 1 2b 2a. Some inputs, like 2a 2b 1, happen to come out in order, so one good example doesn't prove a sort is stable. 4. Quicksort, or heap sort later on. -->

---

<!-- _class: dark -->

## What to Remember

- Partition puts the **pivot** where it belongs, in O(n).
- Average **O(n log n)**, worst **O(n²)**.
- Pick the pivot at **random**, and **stop** at equal items.
- No second array, but **not stable**.

Next: can anything beat n log n?

<!-- This is a good place to end the first day. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
