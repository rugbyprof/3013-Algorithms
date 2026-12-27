<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L06-Ordered_List
name: L06-Ordered_List
title: Ordered lists
description: Keeping a linked list sorted, what the order gets you, and debugging
  a program that only looks right.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# Ordered lists

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

An ordered list puts each item where it belongs as it arrives, so it never needs sorting. This lesson covers how to do that, what it costs, and what you get for it. It finishes with a real program that prints the right answer and is full of bugs.

## The slides

| Part | Topic | Slides | What moves |
| :---: | --- | --- | --- |
| 1 | [Keeping a list in order](#1-keeping-a-list-in-order) | [HTML](./decks/1-inserting.html) · [PDF](./decks/1-inserting.pdf) · [source](./decks/1-inserting.md) | Finding the spot, two ways |
| 2 | [What order gets you](#2-what-order-gets-you) | [HTML](./decks/2-using-order.html) · [PDF](./decks/2-using-order.pdf) · [source](./decks/2-using-order.md) | Stopping early, comparing two lists |
| 3 | [Find the bugs](#3-find-the-bugs) | [HTML](./decks/3-find-the-bugs.html) · [PDF](./decks/3-find-the-bugs.pdf) · [source](./decks/3-find-the-bugs.md) | |

Step through an animation with the arrow keys, forward or back. **Gold** is what's happening now. GitHub shows HTML files as code, so download those to run them, or use the PDFs.

You should already know [linked lists](../05-Linked_List/). After this lesson you should be able to:

- insert into an ordered list, wherever the new item belongs
- say what happens to items that are equal
- explain why building an ordered list can take O(n²) time, and when it doesn't
- compare two sorted lists in one trip
- decide when an ordered list is, and isn't, a good choice
- test a program so that its bugs show up

---

## 1. Keeping a list in order

One rule has to be true before and after every insert:

> Every node is less than or equal to the node after it.

A rule like this is called an **invariant**. Binary search trees and heaps have them too.

### Finding the spot

To insert Gerald, walk with `p` and `prev`, and stop at the first name that comes **after** Gerald:

![p points to Raphael. prev points to Echo. Gerald is waiting.](./images/insert-3.svg)

![Echo points to Gerald, and Gerald points to Raphael.](./images/insert-4.svg)

```cpp
void insert(const Person &person) {
    Node *prev = nullptr, *p = head;
    while (p && !(person.name < p->data.name)) {
        prev = p;
        p = p->next;
    }
    Node *n = new Node{person, p};
    if (prev) prev->next = n;
    else head = n;               // it's the new first node
}
```

A new item can land in four places. Test them all.

| Where | What's different |
| --- | --- |
| Empty list | There's nothing to walk |
| Front | `prev` is null, and `head` changes |
| Middle | Nothing |
| Back | `p` is null, and `tail` changes, if you keep one |

### Without the special case

We always change a pointer: either `head`, or some node's `next`. So keep track of **the pointer we might change**. `Node **link` is a pointer to a pointer.

![link points to the link after Chuck, which points to Echo.](./images/link-2.svg)

![The link after Chuck now points to Donnie, and Donnie points to Echo.](./images/link-3.svg)

```cpp
void insert(const Person &person) {
    Node **link = &head;
    while (*link && !(person.name < (*link)->data.name))
        link = &(*link)->next;
    *link = new Node{person, *link};
}
```

If the new item goes first, `link` is still `&head`, so the last line changes `head`. Both versions are fine. Use the one you can draw and explain.

### Equal items

![Abby, Chuck 32, Chuck 40, Echo. The new Chuck goes after the old one.](./images/equal.svg)

This code walks past equal names, so people with the same name stay in the order they arrived. That's called **stable**. You could also put the new one first, or refuse duplicates. Choose on purpose, and test it.

### What it costs

Finding the spot is O(n). Linking the node in is O(1).

Data often arrives already in order, so it pays to keep a `tail` and check the back first. Here are the comparisons needed to insert 1,000 items that way:

| The items arrive | Comparisons |
| --- | ---: |
| Already in order | 999 |
| In reverse order | 1,998 |
| In random order | 251,563 |

On average, a random item walks half of the list so far, which adds up to about n² / 4. So building an ordered list from random items is **O(n²)**.

---

## 2. What order gets you

| Question | Unordered list | Ordered list |
| --- | --- | --- |
| Who's first? | O(n) | **O(1)** |
| Who's last? | O(n) | **O(1)** with a tail |
| Is Frank here? | O(n) | O(n), but can stop early |
| Print everyone in order | Sort first | Just walk |
| Everyone from D to G | Check everybody | Stop after G |
| Who's on both lists? | O(n × m) | **O(n + m)** |

The price is that adding someone goes from O(1) to O(n).

### Stopping early

Look for Frank. When we reach Gerald, we've gone past where Frank would be, so we can stop:

![p points to Gerald. We are looking for Frank.](./images/find-3.svg)

For a name that isn't there, this takes about half the steps on average. Half of n is still O(n). Binary search would be far faster, but it needs to jump to the middle, and a list can't.

### Comparing two lists

Who was here on both days? Look at the front of each list. The smaller name can't be on the other list, because the other list has already gone past it. So move past the smaller name. If they match, move both.

![a is at Abby. b is at Chuck.](./images/common-0.svg)

![a is at the end. b is at Raphael. On both: Chuck, Gerald.](./images/common-5.svg)

This took 5 steps. Checking every pair could take 16. Each step moves at least one pointer, so it never takes more than n + m. Small changes give you everyone on either list, or everyone on one list but not the other.

### Is a list the right way to stay sorted?

These are rounded results in milliseconds from [compare.cpp](./examples/compare.cpp), for 20,000 random numbers on an Apple laptop. Yours will differ.

| | Build | 20,000 searches |
| --- | ---: | ---: |
| Ordered linked list | 340 | 1,000 |
| Sorted array, insert each one | 4 | 0.5 |
| Array, sorted once at the end | 0.2 | 0.5 |
| Balanced tree, `std::set` | 1.5 | 1.6 |

An ordered list is a good fit when it's short, when items arrive mostly in order, or when you mainly need the first item. If you search a lot, use a sorted array or a tree. If you add everything before you look at any of it, put it in an array and sort once.

### An express lane

![The top row holds every other name. To reach Gerald: Abby, Daphne, Echo on top, then down and across.](./images/express.svg)

Add a second row that skips every other node, and finding Gerald takes 3 hops across, not 5. With more rows above that, searching takes O(log n) on average. This is called a **skip list**. Balanced trees reach the same goal in a different way, and we cover those in Unit 2.

---

## 3. Find the bugs

[find_the_bugs.cpp](./examples/find_the_bugs.cpp) is the older program for this lecture. It reads [data.txt](./examples/data.txt) and prints the right answer. It also has at least five things wrong with it. See how many you can find, then check below.

Some things to try, on a copy of the file:

- a second Abby
- a count at the top that's too small
- no `data.txt` at all
- `-fsanitize=address`, and `leaks` if you have a Mac

<details>
<summary>The bugs</summary>

1. **The reading loop tests `eof()`.** `eof()` only becomes true after a read has hit the end. If the count is too small, the loop runs past the end of the array. If the file is missing, it never ends. Test the read itself: `while (in >> name >> age)`.
2. **A second copy of the first name breaks the list.** It's not less than the head and not greater than the tail, so it goes to `OrderedSert`. There, `Previous` and `Current` both start at `Head` and never move, so the head points to the new node, and the new node points back to the head. The list prints forever, and everyone else is lost.

   ![Abby 67 points to Abby 21, which points back to Abby 67. Nothing points to Chuck.](./images/loop.svg)

3. **The destructor is empty,** and `PArray` is never deleted, so all of the memory leaks.
4. **There's no copy constructor or assignment operator.** That's harmless until you fix bug 3. After that, copying a list deletes its nodes twice.
5. **`Size` never changes, and `Tail` is never initialized.** `Tail` works only because nothing reads it while the list is empty.

</details>

A program that works on one input has been tested on one input. A corrected version is in [ordered_list.hpp](./examples/ordered_list.hpp). Try fixing it yourself first.

---

## Run the code

You need a C++17 compiler and `make`.

```bash
cd examples
make ordered    # read data.txt into an ordered list, then use it
make common     # who is on both guest lists?
make compare    # count comparisons, and time some alternatives
```

To run the older program, compile it in the `examples` folder, so it can find `data.txt`:

```bash
g++ -std=c++17 -Wall find_the_bugs.cpp -o find_the_bugs && ./find_the_bugs
```

---

## Practice

1. An ordered list holds Abby, Chuck, Echo, Gerald, Raphael. How many nodes do you look at to find that Bob isn't there? Zelda?
2. How many steps does it take to find the numbers that are on both `2 5 6 9 12` and `1 5 9 10`?
3. How would you change that to get the numbers on the first list but **not** the second?
4. In the `insert` function, what changes if you write `p->data.name < person.name` as the test, in place of `!(person.name < p->data.name)`?
5. A log file has a million entries, already in order by time. Is an ordered list with a `tail` a reasonable way to load it? What if the entries are shuffled?
6. Why can't you just change someone's name inside an ordered list?

<details>
<summary>Answers</summary>

1. **2** for Bob, since we stop at Chuck. **5** for Zelda.
2. **6.** Compare 2 with 1, 2 with 5, 5 with 5, 6 with 9, 9 with 9, and 12 with 10.
3. When the first list's number is smaller, output it before you move past it. If the second list runs out, output the rest of the first.
4. It stops at the first **equal** name, so the new one goes in front of the others with the same name. The list is still sorted, but people with the same name end up in reverse order of arrival.
5. In order: yes. Every insert is O(1), about a million comparisons in all. Shuffled: no. That's about n² / 4, or 250 billion comparisons. Put the entries in an array and sort once.
6. The node might no longer be in the right place, which breaks the invariant. Remove the person, change the name, and insert them again.

</details>

### Try it in code

1. Write `removeAll(name)`, which removes everyone with that name. When can it stop?
2. Write a function that prints everyone from one name to another, such as D to G.
3. Change `common.cpp` to print everyone who came on **either** day, without repeats.

---

## What's in this folder

| Item | What it is |
| --- | --- |
| [decks/](./decks/) | The three slide decks, with speaker notes |
| [examples/ordered_list.hpp](./examples/ordered_list.hpp) | A complete ordered list |
| [examples/ordered.cpp](./examples/ordered.cpp) | Reads a file into it and tests it |
| [examples/common.cpp](./examples/common.cpp) | Compares two sorted lists |
| [examples/compare.cpp](./examples/compare.cpp) | Comparison counts and timings |
| [images/](./images/) | Figures, generated by [tools/figures.mjs](./tools/figures.mjs) |
| [find_the_bugs.cpp](./examples/find_the_bugs.cpp), [data.txt](./examples/data.txt) | The older program, kept as a debugging exercise |

### Rebuilding the slides

```bash
npm ci
npm run figures     # only if you change a figure
npm run build       # writes the HTML and PDF for all three decks
```
