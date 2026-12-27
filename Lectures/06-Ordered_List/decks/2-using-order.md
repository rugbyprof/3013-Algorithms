---
marp: true
theme: msu
size: 16:9
paginate: true
title: What order gets you
description: Stopping early, comparing two lists, and what a sorted list still cannot do.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-ordered-list-dark.png)

<!-- _class: title -->

### CMPS 3013 / ORDERED LISTS 2 OF 3

## What order gets you

We paid to keep it sorted. Was it worth it?

<!-- Second of three decks. make common and make compare run the examples. -->

---

<!-- _class: compact -->

## What gets easier?

| Question                | Unordered list  | Ordered list             |
| ----------------------- | --------------- | ------------------------ |
| Who's first?            | O(n)            | **O(1)**                 |
| Who's last?             | O(n)            | **O(1)** with a tail     |
| Is Frank here?          | O(n)            | O(n), but can stop early |
| Print everyone in order | Sort first      | Just walk                |
| Everyone from D to G    | Check everybody | Stop after G             |
| Who's on both lists?    | O(n × m)        | **O(n + m)**             |

Adding someone goes from O(1) to **O(n)**. That's the price.

<!-- n and m are the lengths of the two lists. For the last row, the unordered version checks every pair, though a hash table could do better. That comes later in the course. -->

---

<!-- _class: walk -->

## Look for Frank

![p points to Abby. We are looking for Frank.](../images/find-0.svg)

Is **Frank** here? Start at the front. Abby comes before Frank, so Frank could still be ahead.

<!-- Three answers are possible at each node: found it, keep going, or gone past it. -->

---

<!-- _class: walk -->

## Look for Frank

![p points to Chuck. We are looking for Frank.](../images/find-1.svg)

Chuck. Keep going.

<!-- C comes before F. -->

---

<!-- _class: walk -->

## Look for Frank

![p points to Echo. We are looking for Frank.](../images/find-2.svg)

Echo. Keep going.

<!-- E comes before F. -->

---

<!-- _class: walk -->

## We can stop

![p points to Gerald. We are looking for Frank.](../images/find-3.svg)

Gerald comes **after** Frank. If Frank were here, we'd have found that name already.

```cpp
if (name < p->data.name) return nullptr;   // gone past it
```

**Not here**, and we never looked at Raphael.

<!-- In an unordered list, the only way to know that somebody is missing is to look at everyone. -->

---

## How much does stopping early save?

For a name that **isn't there**, it takes about **half** the steps on average.

Half of n is still **O(n)**. With a million names, that's 500,000 steps instead of a million.

An array this size, sorted, needs about **20** with binary search. Why can't we do that here?

<!-- Binary search needs the middle item right away, and in a list, getting to the middle takes n/2 hops. By then we might as well have searched as we went. Twenty comes from log base 2 of a million. We cover binary search in a few lectures. -->

---

<!-- _class: dark -->

## Who came both days?

You have two guest lists. Who's on **both**?

- Monday: Abby, Chuck, Echo, Gerald
- Friday: Chuck, Donnie, Gerald, Raphael

Comparing every pair could take 4 × 4 = **16** steps.

Both lists are **sorted**. Can you do it in one trip through each?

<!-- Give them a couple of minutes. A hint: put a finger on the first name of each list. If the names are different, which finger can safely move, and why? -->

---

<!-- _class: walk -->

## Compare the two names

![a is at Abby. b is at Chuck.](../images/common-0.svg)

Abby comes before Chuck, and everyone left on Friday comes after Chuck. So Abby **can't** be on Friday's list. **Move `a`.**

<!-- That reasoning is the whole algorithm. The smaller name can't have a match, because the other list has already gone past it. -->

---

<!-- _class: walk -->

## A match

![a is at Chuck. b is at Chuck.](../images/common-1.svg)

The same name! Chuck was here **both** days. **Move both.**

<!-- If names can repeat, you have to decide what counts as a match. Here every name is different. -->

---

<!-- _class: walk -->

## Which one moves?

![a is at Echo. b is at Donnie. On both so far: Chuck.](../images/common-2.svg)

Donnie comes first, so that name isn't on Monday's list. **Move `b`.**

<!-- Ask the class which one moves. -->

---

<!-- _class: walk -->

## Which one moves?

![a is at Echo. b is at Gerald. On both so far: Chuck.](../images/common-3.svg)

Echo comes first. **Move `a`.**

<!-- Same again. -->

---

<!-- _class: walk -->

## A match

![a is at Gerald. b is at Gerald. On both so far: Chuck.](../images/common-4.svg)

Another match. **Move both.**

<!-- a will fall off the end of Monday's list after this. -->

---

<!-- _class: walk -->

## Done

![a is at the end. b is at Raphael. On both so far: Chuck, Gerald.](../images/common-5.svg)

Monday is finished, so nobody else can match. **5 steps** and not 16.

Every step moves at least one pointer, so it's never more than **n + m**.

<!-- With two lists of 1,000 names, that's at most 2,000 steps, compared with a million pairs. Small changes give you everyone on either list, or everyone on Monday but not Friday. It's the same idea as the merge in merge sort. -->

---

<!-- _class: compact -->

## Is a list the right way to stay sorted?

20,000 random numbers, in milliseconds:

|                               |   Build | 20,000 searches |
| ----------------------------- | ------: | --------------: |
| Ordered linked list           |     340 |           1,000 |
| Sorted array, insert each one |       4 |         **0.5** |
| Array, sorted once at the end | **0.2** |         **0.5** |
| Balanced tree, `std::set`     |     1.5 |             1.6 |

> An ordered list is simple, but it's slow for a lot of data.

<!-- From make compare on an Apple laptop, best of three, rounded. The list is slow for two reasons: it can't jump to the middle, and hopping between nodes is slow on real hardware. The array has to shift items for every insert, and still wins easily. The list in this test doesn't check the tail, but random data hardly ever goes at the back anyway. -->

---

<!-- _class: walk -->

## What if we added an express lane?

![The top row holds every other name. To reach Gerald: Abby, Daphne, Echo on top, then down and across.](../images/express.svg)

To find Gerald, take the top row while you can, then drop down: **3** hops across, and not 5.

Add another lane above that, and another above that. Now you skip half of what's left each time.

<!-- This is a skip list. With enough lanes, searching takes O(log n) on average. Real skip lists choose at random how many lanes each node is in, so they don't have to be rebuilt after an insert. A balanced tree reaches the same goal in another way, and that's coming up in Unit 2. -->

---

<!-- _class: compact -->

## So when do I use one?

**A good fit:**

- The list is **short**
- Items arrive **mostly in order**
- You mainly need the **first** item, or walk through all of it

**A poor fit:**

- You **search** a lot: use a sorted array or a tree
- You add everything, **then** look: put it in an array and sort once

<!-- The first item is what a priority queue needs, and the next lecture gets to those. Hash tables that use chaining sometimes keep each short chain in order, for the same reasons. -->

---

## Your turn

Two sorted lists:

- `a`: 2, 5, 6, 9, 12
- `b`: 1, 5, 9, 10

1. How many steps does it take to find the numbers on both?
2. What would you change to get the numbers in `a` but **not** in `b`?
3. The list is Abby, Chuck, Echo, Gerald, Raphael. How many nodes do you look at to find that Bob isn't there? Zelda?

<!-- 1. Six: 2 and 1 moves b, 2 and 5 moves a, 5 and 5 moves both, 6 and 9 moves a, 9 and 9 moves both, 12 and 10 moves b, and then b is finished. 2. When a's item is smaller, output it before moving. When b runs out, output the rest of a. 3. Two for Bob, since we stop at Chuck. Five for Zelda. -->

---

<!-- _class: dark -->

## What to Remember

- Order lets you **stop early**, but searching is still O(n).
- Two sorted lists can be compared in **one trip**: O(n + m).
- For lots of data, a sorted **array** or a **tree** is much faster.
- Ordered lists suit short lists, and jobs that only need the **first** item.

Next: a program that looks right, and **isn't**.

<!-- The third deck works well as a lab or an in-class exercise. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
