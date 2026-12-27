<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L11-Sorting
name: L11-Sorting
title: Merge sort, quicksort, and linear sorting
description: Divide and conquer sorts, the limit on comparison sorts, and how counting
  and radix sort get around it.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# Merge sort, quicksort, and linear sorting

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

Bubble, selection, and insertion sort take O(n²) time. This lesson covers two sorts that do far better by dividing the problem, proves that no sort that compares items can beat them by much, and then beats them anyway, by not comparing.

## The slides

| Part | Topic | Slides | What moves |
| :---: | --- | --- | --- |
| 1 | [Merge sort](#1-merge-sort) | [HTML](./decks/1-merge-sort.html) · [PDF](./decks/1-merge-sort.pdf) · [source](./decks/1-merge-sort.md) | Merging two halves, and the whole sort |
| 2 | [Quicksort](#2-quicksort) | [HTML](./decks/2-quicksort.html) · [PDF](./decks/2-quicksort.pdf) · [source](./decks/2-quicksort.md) | A partition, one trade at a time |
| 3 | [Sorting without comparing](#3-sorting-without-comparing) | [HTML](./decks/3-linear-sorting.html) · [PDF](./decks/3-linear-sorting.pdf) · [source](./decks/3-linear-sorting.md) | Counting sort and radix sort |

Step through an animation with the arrow keys, forward or back. **Gold** is what's happening now. GitHub shows HTML files as code, so download those to run them, or use the PDFs.

You should already know the [O(n²) sorts](../10-Bubble_Selection_Insertion_Sorts/) and [recursion](../08-Recursion/). After this lesson you should be able to:

- trace merge sort, quicksort, counting sort, and radix sort
- explain where the n and the log n come from in O(n log n)
- say what makes quicksort slow, and how to avoid it
- explain why comparison sorts can't do better than about n log n
- decide which sort fits the data you have

---

## 1. Merge sort

If you have two piles of cards that are already sorted, making one sorted pile is easy. Look at the two top cards, take the smaller one, and repeat.

![The result is 1 2 3. Next, compare 4 and 5.](./images/merge-3.svg)

When one half runs out, copy the rest of the other. Merging n items never takes more than n − 1 comparisons, so it's O(n).

```cpp
int i = lo, j = mid, k = lo;                   // the halves are a[lo..mid) and a[mid..hi)
while (i < mid && j < hi)
    temp[k++] = a[j] < a[i] ? a[j++] : a[i++];
while (i < mid) temp[k++] = a[i++];
while (j < hi)  temp[k++] = a[j++];
copy(temp.begin() + lo, temp.begin() + hi, a.begin() + lo);
```

Who sorts the halves? Merge sort does:

```cpp
void mergeSort(vector<int> &a, vector<int> &temp, int lo, int hi) {
    if (hi - lo < 2) return;                   // 0 or 1 items: already sorted
    int mid = lo + (hi - lo) / 2;
    mergeSort(a, temp, lo, mid);
    mergeSort(a, temp, mid, hi);
    merge(a, temp, lo, mid, hi);
}
```

![Split into single items, then merge into pairs, fours, and one sorted array.](./images/merge-tree-3.svg)

### What it costs

Every level handles all n items, and there are about log n levels:

![One piece of n, two of n/2, four of n/4, down to n pieces of 1. There are about log n levels.](./images/levels.svg)

As a recurrence, that's T(n) = 2T(n/2) + n, which is **O(n log n)**. It doesn't matter what order the items start in.

- It's **stable**: equal items stay in their original order, because a tie takes the left one.
- It needs a **second array**. On a [linked list](../05-Linked_List/) it doesn't, because merging just changes links.
- It works for files that are too big for memory, since merging only looks at the front of each piece.

---

## 2. Quicksort

Merge sort does its work after the recursive calls. Quicksort does it before. Pick an item, the **pivot**. Move everything smaller to its left and everything larger to its right. This is called a **partition**. Now the pivot is exactly where it belongs, and never has to move again.

### Partitioning

The pivot starts at one end. Look from the **other** end for an item on the wrong side, and trade places with it. Then switch ends, and repeat until `lo` and `hi` meet.

![4 has traded with the pivot, 5, which is now at the right end.](./images/partition-1.svg)

![4 2 3 1 5 9 7 8. The pivot is at index 4, and is finished.](./images/partition-4.svg)

```cpp
int partition(vector<int> &a, int lo, int hi) {     // the pivot starts at a[lo]
    while (lo < hi) {
        while (lo < hi && a[lo] < a[hi]) hi--;      // pivot is at lo
        if (lo < hi) swap(a[lo++], a[hi]);
        while (lo < hi && a[lo] < a[hi]) lo++;      // pivot is at hi
        if (lo < hi) swap(a[lo], a[hi--]);
    }
    return lo;
}

void quickSort(vector<int> &a, int lo, int hi) {
    if (lo >= hi) return;
    int p = partition(a, lo, hi);
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}
```

Each item is compared with the pivot once, so a partition is O(n). It doesn't need a second array.

### Good splits and bad ones

If the pivot lands near the middle, there are about log n levels, and it's O(n log n). Even if every split were 90% and 10%, it would still be O(n log n).

If everything lands on one side, the next piece is only one item shorter, and the total is n + (n − 1) + ... + 1, which is **O(n²)**. When the first item is always the pivot, that happens on input that's **already sorted**:

![Every pivot is the smallest item left, so each row is only one item shorter.](./images/quick-bad.svg)

The fix is to pick the pivot **at random**. Then no particular input is bad. Comparisons for 10,000 items:

| Input | Merge sort | First as pivot | Random pivot |
| --- | ---: | ---: | ---: |
| Random | 120,501 | 150,175 | 153,313 |
| Sorted | 64,608 | 49,995,000 | 150,068 |
| Reversed | 69,008 | 49,995,000 | 158,796 |

### Lots of equal items

A random pivot doesn't help when the items are all the same. What matters is whether the inner loops **stop** at an item equal to the pivot (`<`) or walk past it (`<=`):

| 10,000 items | Stop at equals | Walk past equals |
| --- | ---: | ---: |
| 10 different values | 119,234 | 3,814,276 |
| All the same | 113,631 | 49,995,000 |

Stopping makes trades that look useless, but it splits the equal items evenly.

### In practice

Quicksort isn't stable, but it needs no second array. `std::sort` is usually built from it, with insertion sort for small pieces and a switch to heap sort if the splits go badly, so its worst case is O(n log n).

---

## 3. Sorting without comparing

### The limit

There are 6 ways to order three items. Two yes or no questions can only tell 4 apart, so some orders take three:

![Six possible orders, reached with two or three questions.](./images/decision.svg)

In the same way, n items have n! orders, and q questions can tell apart at most 2<sup>q</sup>. So any sort that works by comparing needs at least log₂(n!) comparisons in the worst case, which is about **n log n**. For a million items, that's 18,488,885. Merge sort used 18,673,743 on one shuffled array.

To go faster, stop comparing. You have to know something about the data.

### Counting sort

If the values are whole numbers from 0 to k − 1, count how many there are of each. Then add up the counts, so that you know how many items are smaller than each value. That tells you where each one goes.

![The starting slots are 0 1 3 3 6.](./images/count-1.svg)

![The second 4 goes in slot 7, right after the first one.](./images/count-5.svg)

```cpp
vector<int> next(k + 1);
for (int x : a) next[x + 1]++;                       // how many of each?
for (int v = 0; v < k; v++) next[v + 1] += next[v];  // how many are smaller?

vector<int> out(a.size());
for (int x : a) out[next[x]++] = x;                  // put each one in its place
```

That's **O(n + k)**, and it's stable. It's a poor choice when k is huge.

### Radix sort

Sort by one digit at a time, starting with the **last** one, and use a stable sort such as counting sort for each digit:

![Sorted by ones, then tens, then hundreds.](./images/radix-3.svg)

When two digits are different, that pass puts the numbers in the right order. When they're the same, a stable sort leaves them in the order the earlier passes gave them. If the sort for each digit isn't stable, radix sort doesn't work.

With d digits, it's **O(d × (n + k))**. The digits don't have to be decimal. For a 32-bit int, 8 bits at a time takes only 4 passes.

### Bucket sort

For n numbers spread evenly from 0 to 1, make n buckets, put each number in its bucket, and sort each bucket with insertion sort. Most buckets hold only one or two, so it's O(n) on average. If everything lands in one bucket, it's O(n²).

![Each number between 0 and 1 goes in the bucket for its range.](./images/buckets.svg)

### Which one?

| Sort | Average | Worst | Second array? | Stable? |
| --- | --- | --- | --- | --- |
| Insertion | O(n²) | O(n²) | No | Yes |
| Merge | O(n log n) | O(n log n) | Yes | Yes |
| Quick, random pivot | O(n log n) | O(n²) | No | No |
| Counting | O(n + k) | O(n + k) | Yes | Yes |
| Radix | O(d(n + k)) | O(d(n + k)) | Yes | Yes |

| You have | Use |
| --- | --- |
| Almost anything | `std::sort` |
| Equal items that must stay in order | `std::stable_sort`, or merge sort |
| A linked list | Merge sort |
| Whole numbers in a small range | Counting sort |
| A huge number of ints | Radix sort |
| A few items, or nearly sorted | Insertion sort |

Rounded times from [timing.cpp](./examples/timing.cpp) for 1,000,000 random ints, on an Apple laptop. Yours will differ.

| | Milliseconds |
| --- | ---: |
| Our quicksort | 51 |
| Our merge sort | 39 |
| `std::sort` | 15 |
| Our radix sort | 3 |

---

## Run the code

You need a C++17 compiler and `make`.

```bash
cd examples
make test       # check every sort on thousands of small arrays
make count      # count comparisons on easy and hard inputs
make timing     # time them on a million numbers
```

---

## Practice

1. Merge `2 6 7` and `1 3 9`. How many comparisons does it take?
2. Show every level of merge sort on `6 3 8 1 7 2 5 4`.
3. What two sorted halves of 4 items take the fewest comparisons to merge? The most?
4. In `merge`, what breaks if you change `a[j] < a[i]` to `a[j] <= a[i]`?
5. Partition `6 9 2 7 1 8` with 6 as the pivot. Show each trade.
6. An array was just partitioned, and now it's `3 1 2 5 9 7`. Which item was the pivot?
7. Use quicksort, with the first item as the pivot, on `2a 1 2b`. The two 2s are equal. What do you notice?
8. Counting sort `2 0 3 2 1 0 2`. What are the counts, and the starting slots?
9. Radix sort `329 57 416 325 9 450`. Show each pass.
10. In the worst case, what's the fewest comparisons that could be enough to sort 5 items?
11. How would you sort a million people by birthday, using only the month and day?

<details>
<summary>Answers</summary>

1. `1 2 3 6 7 9`, with **5** comparisons.
2. Pairs: `3 6`, `1 8`, `2 7`, `4 5`. Fours: `1 3 6 8`, `2 4 5 7`. Then `1 2 3 4 5 6 7 8`.
3. Fewest: **4**, when everything on one side is smaller than everything on the other. Most: **7**, for example when they alternate.
4. It still sorts, but equal items change places, so it isn't stable.
5. `1 9 2 7 6 8`, then `1 6 2 7 9 8`, then `1 2 6 7 9 8`. The 6 ends at index 2.
6. **5.** It's the only item with everything before it smaller and everything after it larger.
7. You get `1 2b 2a`. The 2s changed places, so quicksort isn't stable.
8. Counts: `2 1 3 1`. Starting slots: `0 2 3 6`.
9. Ones: `450 325 416 57 329 9`. Tens: `9 416 325 329 450 57`. Hundreds: `9 57 325 329 416 450`.
10. **7.** There are 5! = 120 orders. Six questions can tell apart only 64, and seven can tell apart 128.
11. Counting sort, since there are only 366 birthdays. Or radix sort: by day first, then by month.

</details>

### Try it in code

1. Change `mergeSort` in [sorts.hpp](./examples/sorts.hpp) to use insertion sort when a piece has fewer than 16 items. Is it faster?
2. Change `quickSort` to use the median of the first, middle, and last items as the pivot. Run `make count` again.
3. Write a radix sort for strings that all have the same length.

---

## What's in this folder

| Item | What it is |
| --- | --- |
| [decks/](./decks/) | The three slide decks, with speaker notes |
| [examples/sorts.hpp](./examples/sorts.hpp) | All of the sorts |
| [examples/test.cpp](./examples/test.cpp) | Checks that they sort, and that the stable ones are stable |
| [examples/count.cpp](./examples/count.cpp) | Counts comparisons |
| [examples/timing.cpp](./examples/timing.cpp) | Times them |
| [images/](./images/) | Figures, generated by [tools/figures.mjs](./tools/figures.mjs) |
| [Merge_Sort.pptx](./Merge_Sort.pptx), [Quick_Sort.ppt](./Quick_Sort.ppt), [Linear_Sorting.ppt](./Linear_Sorting.ppt) | The earlier PowerPoint slides |
| [original.md](./original.md) | The earlier version of this page |

### Rebuilding the slides

```bash
npm ci
npm run figures     # only if you change a figure
npm run build       # writes the HTML and PDF for all three decks
```
