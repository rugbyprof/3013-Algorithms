---
marp: true
theme: msu
size: 16:9
paginate: true
title: Sorting without comparing
description: Why n log n is the limit, and how to get around it.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-generic-sorting-dark.png)

<!-- _class: title -->

### FASTER SORTING 3 OF 3

## Sorting without comparing

Nobody will ever find a faster comparison sort. So stop comparing.

<!-- Third of three decks, for the second day. It follows Linear_Sorting.ppt: the lower bound, counting sort, radix sort, and bucket sort. -->

---

<!-- _class: compact -->

## The sorts so far

|           | Average    | Worst      | Second array? | Stable? |
| --------- | ---------- | ---------- | ------------- | ------- |
| Insertion | O(n²)      | O(n²)      | No            | Yes     |
| Merge     | O(n log n) | O(n log n) | **Yes**       | Yes     |
| Quick     | O(n log n) | **O(n²)**  | No            | No      |

They all learn about the data in **one** way: by asking *is this one smaller than that one?*

How few questions could you get by with?

<!-- These are all comparison sorts. So is heap sort, which comes with binary heaps. Take guesses for sorting three items. -->

---

<!-- _class: walk -->

## Every way to sort three items

![Six possible orders, reached with two or three questions.](../images/decision.svg)

3 items can be in **6** orders, so there are 6 places to end up. Two yes or no questions reach only 4. So somebody has to ask **three**.

<!-- This is called a decision tree. Every comparison sort is a tree like this one. The longest path is its worst case. -->

---

<!-- _class: compact -->

## No comparison sort can do better

- n items can be in **n!** different orders.
- With **q** yes or no questions, you can tell apart at most **2<sup>q</sup>** of them.
- So 2<sup>q</sup> ≥ n!, which means q ≥ log₂(n!), and that's about **n log n**.

|         n | No sort can promise fewer than | Merge sort used |
| --------: | -----------------------------: | --------------: |
|        10 |                             22 |              23 |
|     1,000 |                          8,530 |           8,723 |
| 1,000,000 |                     18,488,885 |      18,673,743 |

<!-- Why n log n: the largest half of the factors in n! are each at least n/2, so log(n!) is at least (n/2) log(n/2). The merge sort column is one shuffled array of each size, from make count. The bound is on the worst case, so a lucky run can use fewer. Merge sort is within about 2 percent. -->

---

<!-- _class: dark -->

## So ask a different question

Hand back 300 exams, sorted by score, 0 to 100.

You wouldn't compare exams with each other. You'd make **101 piles**.

> The limit is only for sorts that **compare**. If you know something about the data, you can do better.

<!-- That's counting sort. Ask what you'd need to know about the scores: that they're whole numbers, and that the range is small. -->

---

<!-- _class: walk -->

## Count them

![How many of each value: 1 2 0 3 2.](../images/count-0.svg)

One pass over the input: how many 0s, 1s, 2s, 3s, and 4s?

<!-- No comparisons between items. The value is used as an index. -->

---

<!-- _class: walk -->

## How many are smaller?

![The starting slots are 0 1 3 3 6.](../images/count-1.svg)

Now add them up as you go. There are **3** items smaller than 3, so the first 3 goes in slot 3.

<!-- The PowerPoint puts it this way: if there are 12 elements less than x, then x goes in the 13th position. Slots start at 0 here, so that's slot 12. -->

---

<!-- _class: walk -->

## Put each one in its place

![The first 4 goes in slot 6.](../images/count-2.svg)

The first item is 4. Its number says slot **6**. Then add 1, for the next 4.

<!-- Watch the middle row change. -->

---

<!-- _class: walk -->

## Put each one in its place

![The 1 goes in slot 1.](../images/count-3.svg)

1 goes in slot 1.

<!-- Ask which slot it goes in. -->

---

<!-- _class: walk -->

## Put each one in its place

![The first 3 goes in slot 3.](../images/count-4.svg)

3 goes in slot 3.

<!-- Ask which slot it goes in. -->

---

<!-- _class: walk -->

## Put each one in its place

![The second 4 goes in slot 7.](../images/count-5.svg)

The second 4 goes right **after** the first one. So equal items stay in order: it's **stable**.

<!-- Remember this one. Radix sort depends on it. -->

---

<!-- _class: walk -->

## Finished

![The output is 0 1 1 3 3 3 4 4.](../images/count-6.svg)

The last 3 goes in slot 5. **Done**, and nothing was ever compared.

<!-- Ask which slot it goes in. -->

---

<!-- _class: compact -->

## Counting sort, in code

```cpp
vector<int> next(k + 1);
for (int x : a) next[x + 1]++;                       // how many of each?
for (int v = 0; v < k; v++) next[v + 1] += next[v];  // how many are smaller?

vector<int> out(a.size());
for (int x : a) out[next[x]++] = x;                  // put each one in its place
```

Values are from 0 to k − 1. Two loops of n and one of k: **O(n + k)**.

Why not use it for everything?

<!-- If k is huge, so is the array. Sorting ten phone numbers would need billions of counters. Counting into next[x + 1] shifts everything by one, so that after adding up, next[x] is the number of smaller items. Why not just write out the right number of each value? For plain ints you could, but real items carry other data, like the name on the exam. -->

---

<!-- _class: dark -->

## One digit at a time

Phone numbers are too big for counting sort. But each **digit** is only 0 to 9.

So sort by one digit, then by the next, and so on.

Which digit would you start with: the **first** one, or the **last** one?

<!-- Most people say the first. That works, but then you have ten piles to keep separate, then a hundred, then a thousand. Starting with the last one needs no piles at all, and that's the clever part. -->

---

<!-- _class: walk -->

## Radix sort

![437 52 318 254 417 58 312 234.](../images/radix-0.svg)

Three digits, so **three** passes. Start with the **ones**.

<!-- Ask for the first three in the next row. -->

---

<!-- _class: walk -->

## Ones

![By ones: 052 312 254 234 437 417 318 058.](../images/radix-1.svg)

By the ones digit. 437 is still ahead of 417, as before.

<!-- Check the ties: 052 and 312, 254 and 234, 437 and 417, 318 and 058. -->

---

<!-- _class: walk -->

## Tens

![By tens: 312 417 318 234 437 052 254 058.](../images/radix-2.svg)

By the tens digit. Look at the 1s: 312, 417, 318. Their ones digits are **still in order**.

<!-- That's because the sort is stable. -->

---

<!-- _class: walk -->

## Hundreds

![By hundreds: 052 058 234 254 312 318 417 437.](../images/radix-3.svg)

By the hundreds digit, and it's sorted.

<!-- 052 and 058 tie on hundreds and on tens. The ones pass put them in order, and every pass since has kept them that way. -->

---

## Why does that work?

Take any two numbers. In each pass, there are two cases:

- Their digits **differ:** this pass puts them in the right order. A later digit counts for more, so it's right to overrule the earlier passes.
- Their digits are **the same:** a stable sort leaves them in the order they had.

> If the sort for each digit isn't **stable**, radix sort doesn't work.

<!-- This is an induction on the number of passes. After pass i, the numbers are sorted by their last i digits. Ask what would happen with selection sort for the digits. -->

---

<!-- _class: compact -->

## What it costs

**d** digits, and a counting sort for each: **O(d × (n + k))**

The computer doesn't have to use decimal digits. For a 32-bit int, take **8 bits** at a time: 256 values, and only **4 passes**.

| 1,000,000 random ints |     Time |
| --------------------- | -------: |
| Our merge sort        |    39 ms |
| `std::sort`           |    15 ms |
| Our radix sort        | **3 ms** |

<!-- From make timing, on an Apple laptop. The PowerPoint's example: a million 64-bit numbers, 16 bits at a time, takes 4 passes, and a comparison sort needs about 20 operations per number. Negative numbers need one extra trick, which is in sorts.hpp: flip the top bit, so they come first. -->

---

## So why use anything else?

- It needs keys made of **digits**. What are the digits of "sort by last name, then by GPA"?
- **Long** keys need many passes.
- It needs a **second array**.
- `std::sort` works with anything you can compare.

Could you use it on `double`?

<!-- The PowerPoint asks about floating-point numbers. Yes, with care: the bits of positive doubles sort in the same order as the numbers. Negative ones need their bits flipped. Strings can be sorted by character, and that's often done from the first character. -->

---

<!-- _class: walk -->

## Bucket sort

![Each number between 0 and 1 goes in the bucket for its range. Most buckets hold one or two.](../images/buckets.svg)

For **n** numbers spread evenly from 0 to 1, make **n** buckets. Put each number in its bucket, sort each bucket with insertion sort, and join them.

On average, that's **O(n)**. What if they all land in the **same** bucket?

<!-- Then it's just insertion sort, and O(n squared). It only works well when the numbers are spread out. The same idea comes back with hash tables in unit 3. -->

---

<!-- _class: compact -->

## Which one?

| You have                            | Use                               |
| ----------------------------------- | --------------------------------- |
| Almost anything                     | `std::sort`                       |
| Equal items that must stay in order | `std::stable_sort`, or merge sort |
| A linked list                       | Merge sort                        |
| Whole numbers in a small range      | Counting sort                     |
| A huge number of ints               | Radix sort                        |
| A few items, or nearly sorted       | Insertion sort                    |

<!-- In a job, the answer is nearly always the library. The reason to know the others is to recognize when the library isn't enough, and to understand what it's doing. -->

---

## Your turn

1. Counting sort `2 0 3 2 1 0 2`. What are the counts, and the starting slots?
2. Radix sort `329 57 416 325 9 450`. Show each pass.
3. How many comparisons would the best possible sort need for **5** items, in the worst case?
4. A million people, sorted by **birthday** (month and day). Which sort?

<!-- 1. Counts 2 1 3 1. Slots 0 2 3 6. 2. Ones: 450 325 416 057 329 009. Tens: 009 416 325 329 450 057. Hundreds: 009 057 325 329 416 450. 3. 5! is 120, and 2 to the 7 is 128, so at least 7. It can be done in 7, though not easily. 4. Counting sort, with 366 values. Or radix sort: by day first, and then by month. -->

---

<!-- _class: dark -->

## What to Remember

- Comparison sorts need about **n log n** comparisons. That's **proven**.
- Counting sort: **O(n + k)**, for small ranges.
- Radix sort: last digit first, with a **stable** sort for each digit.
- To beat the limit, you have to **know something** about the data.

<!-- This is the end of unit 1. A good review question: for each sort, what input makes it slow? -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
