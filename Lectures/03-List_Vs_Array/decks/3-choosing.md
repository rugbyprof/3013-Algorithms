---
marp: true
theme: msu
size: 16:9
paginate: true
title: Growing and choosing
description: How an array grows, what it really costs, and how to pick the right structure.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---


<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-list-vs-array-dark.png)


<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### ARRAYS AND LISTS 3 OF 3

## Growing and choosing

If an array has a fixed size, how does a vector work?

<!-- Third of three decks, for the second class. It assumes they've turned in the first worksheet. It also sets up the first program, so it explains the ideas and leaves the measuring to them. -->

---

<!-- _class: walk -->

## The array is full

![Four items, no room for the 4 we want to add.](../images/grow-1.svg)

Every slot is in use. We can't just take the next bit of memory, because something else might be there.

- **Size** is how many items there are: 4.
- **Capacity** is how many fit: 4.

<!-- Memory after an array belongs to something else, or to nobody. new has no way to stretch a block. In C, realloc sometimes can, and it copies when it can't. -->

---

<!-- _class: walk -->

## Get a bigger one

![The four items are copied to a new array with eight slots.](../images/grow-2.svg)

```cpp
int *bigger = new int[capacity * 2];
for (int i = 0; i < size; i++) bigger[i] = data[i];
```

Get a bigger block, and copy everything over. That's **4 copies**.

<!-- Copying n items takes O(n). So one add can be very expensive. The question is how often that happens. -->

---

<!-- _class: walk -->

## Give back the old one

![The old array is given back, data points to the new one, and 4 is added.](../images/grow-3.svg)

```cpp
delete[] data;
data = bigger;
capacity *= 2;
data[size++] = 4;
```

The next three adds are easy. Size is 5 and capacity is 8.

<!-- Ask what goes wrong if we skip delete[]: a leak. And if we assign data before we delete: we lose the old address. Any pointer into the old array is now dangling. -->

---

## How much bigger?

Each time it fills up, we could:

- add **one** slot, and never waste any space
- **double** it, and maybe waste almost half

Start with room for 1, and add 10 items. **How many copies** does each one make?

<!-- Have them work it out on paper before the next slide. Two minutes. For grow by one, every add after the first copies everything that's already there. -->

---

<!-- _class: walk -->

## Ten adds, two rules

![Growing by one makes 45 copies. Doubling makes 15, in four bursts.](../images/copies.svg)

**Gold** is writing the new item. **Dark red** is copying old ones.

With doubling, the expensive adds get **bigger**, but they also get **rarer**.

<!-- Grow by one: 0 + 1 + 2 + ... + 9 = 45. Doubling: 1 + 2 + 4 + 8 = 15, on adds 2, 3, 5, and 9. The next doubling after these isn't until add 17. -->

---

## Why doubling works

With doubling, the copies are 1 + 2 + 4 + 8 + ...

Each term is one more than **all the earlier ones together**. So for n adds, the total is always **less than 2n**.

> n adds cost less than 3n steps in all. That's a constant **per add**, on average.

This is called **amortized O(1)**. One add can cost O(n), but a long run of them averages out.

<!-- Less than 2n copies plus n writes is less than 3n. Check it against the picture: 15 copies and 10 writes is 25, which is less than 30. A rent analogy: paying once a month is a big bill on one day, but the cost per day is small. This is not the same as average case. There's no luck involved, and it holds for every sequence of adds. -->

---

## Growing by one never catches up

The copies are 0 + 1 + 2 + ... + (n − 1), about **n² / 2**.

| Items added | Grow by one | Doubling |
| ----------: | ----------: | -------: |
|          10 |          45 |       15 |
|         100 |       4,950 |      127 |
|      10,000 |  49,995,000 |   16,383 |

Doubling pays for that speed with **empty slots**. Right after it grows, almost half the array is unused.

<!-- Starting from capacity 1. With 100 items the doubling copies are 1 + 2 + ... + 64 = 127. With 10,000 they're 1 + 2 + ... + 8192 = 16,383. In the first program they measure several growth rules and explain the results. Don't answer those questions here. -->

---

<!-- _class: compact -->

## std::vector does this for you

```cpp
vector<int> v;
v.push_back(5);         // grows when it has to
v.size();               // how many items
v.capacity();           // how many fit
v.reserve(1'000'000);   // get the room now, and skip all the copying
```

A `vector` is an **array that grows**. It isn't a linked list.

In C++, the linked lists are `std::list` (doubly linked) and `std::forward_list` (singly linked).

> If you know how many items are coming, use `reserve`.

<!-- The older version of these notes compared a linked list to a vector, and that's a common mix-up. Java's ArrayList and Python's list are growing arrays too, even though Python calls it a list. Different libraries use different growth factors. -->

---

## Which one wins?

Make a prediction for each job. **Array or list?**

1. Add 1,000,000 items at the back
2. Add 50,000 items at the front
3. Read 1,000 random positions out of 50,000
4. Insert 10,000 items, keeping them in sorted order

For the last one, both walk from the start to find the spot.

<!-- Get a show of hands for each, and make them commit. Most people get number 4 wrong. The array has to shift, and the list only changes links, so the list should win. -->

---

## The results

| Milliseconds                  |       `vector` |  `list` |
| ----------------------------- | -------------: | ------: |
| Add 1,000,000 at the back     |        **0.9** |      14 |
| Add 50,000 at the front       |             62 | **0.7** |
| Read 1,000 random positions   | **under 0.01** |      27 |
| Insert 10,000 in sorted order |          **5** |      83 |

> The list wins only at the front.

<!-- From make race on an Apple laptop, best of three, rounded. Run it on yours, because the numbers will differ. std::list is doubly linked, so walking to a random position starts at the front here. In number 1, the list calls new a million times. -->

---

## Why did the array win the last one?

Both are **O(n)** for each insert. But the steps aren't equal:

- **The list walks.** Each hop has to wait for the one before it, and the next node could be anywhere.
- **The array walks too, but side by side.** The next items are already in the cache.
- **Shifting is quick.** The CPU moves many ints at once.

> Big O tells you how the work **grows**. It doesn't tell you what one step costs.

<!-- This is worth remembering when we get to Big O: two O(n) algorithms can differ by a factor of ten or more. Bigger items would help the list, because shifting them costs more. Sorting everything at the end would beat both of them. -->

---

<!-- _class: compact -->

## What about a queue?

A queue adds at the back and removes from the **front**. In an array, does that mean shifting everything?

**No.** Leave the items where they are, and move a `front` index instead. When it reaches the end, wrap around.

|                           | Add at the back | Remove from the front |
| ------------------------- | --------------: | --------------------: |
| Array with a moving front |           O(1)* |                  O(1) |
| Linked list with a tail   |            O(1) |                  O(1) |

\* Amortized, if it grows

<!-- We saw this circular array in the Algorithm Journey lecture, and the stacks and queues lecture covers it properly. std::deque uses another approach: several fixed-size blocks and an index of where they are. The point is that a smarter layout can remove a cost that looked built in. -->

---

<!-- _class: compact -->

## How to choose

| If you mostly...                    | Use                       |
| ----------------------------------- | ------------------------- |
| Look things up by position          | Array                     |
| Add and remove at the back          | Array                     |
| Go through everything in order      | Array                     |
| Add and remove at the front         | List, or a circular array |
| Change things at spots you've saved | List                      |
| Can't allow a slow add now and then | List                      |

> Not sure? Start with `vector`, and measure.

<!-- The second to last row is about real-time work, like audio, where one add that copies a million items would be a problem. Calling new can also take an unpredictable time, so those programs often set nodes aside in advance. -->

---

## Pick one, and say why

1. A phone's contact list, shown in order and searched by name
2. The lines of a file open in a code editor
3. The pixels in an image
4. The last 100 web pages you visited, oldest dropped first

<!-- There's more than one good answer, and the reason matters more than the choice. 1. A sorted array, since it's searched much more than it's changed. 2. A list makes it cheap to add a line where the cursor is, but an array of lines is fine for a few thousand, and it makes going to a line number easy. 3. An array, for access by position and no pointers. 4. A circular array of 100, since the size is fixed, or a list with a tail. -->

---

<!-- _class: dark -->

## What to Remember

- To grow, get a bigger block and **copy**.
- Doubling makes adding **amortized O(1)**. Growing by one doesn't.
- Same Big O doesn't mean same speed. **Memory layout** matters.
- Start with an array, and use a list when you have a **reason**.

Next: **Big O**, and how to count work properly.

<!-- The first program is a stack that grows, using several different rules. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
