<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L03-ListVsArray
name: L03-ListVsArray
title: Arrays and linked lists
description: How each one stores data, what each operation costs, and how to choose,
  with step-by-step animated slides.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

![CMPS 3013: arrays and linked lists](./images/cmps-3013-header-list-vs-array-dark.png)

# Arrays and linked lists

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

Nearly every structure in this course is built from an array, from linked nodes, or from both. This lesson looks at how each one stores its data, what it costs to use, and how to choose between them.

## The slides

| Part | Topic | Slides | What moves |
| :---: | --- | --- | --- |
| 1 | [How they store data](#1-how-they-store-data) | [HTML](./decks/1-storage.html) · [PDF](./decks/1-storage.pdf) · [source](./decks/1-storage.md) | Walking a list |
| 2 | [What each operation costs](#2-what-each-operation-costs) | [HTML](./decks/2-operations.html) · [PDF](./decks/2-operations.pdf) · [source](./decks/2-operations.md) | Inserting and removing in both |
| 3 | [Growing and choosing](#3-growing-and-choosing) | [HTML](./decks/3-choosing.html) · [PDF](./decks/3-choosing.pdf) · [source](./decks/3-choosing.md) | Growing an array |

Step through an animation with the arrow keys, forward or back. **Gold** is what's happening now. GitHub shows HTML files as code, so download those to run them, or use the PDFs.

You should already know the difference between [stack and heap memory](../02-StackMem_Vs_HeapMem/). After this lesson you should be able to:

- work out the address of any item in an array
- explain why a linked list can't jump to item i
- insert and remove in an array and in a linked list, changing things in the right order
- explain why doubling an array makes adding to it cheap
- choose a structure for a problem, and defend your choice

---

## 1. How they store data

### Arrays

An array is **one block of memory**, with the items side by side.

![Addresses 1000, 1008, 1016, 1024, and 1032. Index 3 is at 1024.](./images/address.svg)

Every item is the same size, so the computer can calculate where any item is:

> address of a[i] = start + i × size of one item

A `double` is 8 bytes, so `a[3]` is at 1000 + 3 × 8 = **1024**. It takes one multiplication and one addition, however big the array is. That's called **random access**.

C++ doesn't check the index. `a[5]` calculates an address past the end of this array and uses whatever is there.

**A 2D array is still one block.** C++ stores one row after another. In an array with 4 columns, `g[1][2]` is item 1 × 4 + 2 = 6:

![Three rows of four. Row 1, column 2 is item 6 in memory.](./images/grid.svg)

### Linked lists

In a linked list, each item gets its own **node**. A node holds the item and the address of the next node.

```cpp
struct Node {
    double data;
    Node *next;      // the address of another Node, or nullptr
};
```

The nodes can be anywhere. Here is the same list, 5, 8, 2, 9, 4, with its nodes drawn in address order. Start at `head` and follow the addresses:

![Nodes at 1216, 2096, 3040, 4400, and 5520. Each holds the address of the next one.](./images/scattered.svg)

No formula can tell you where the fourth node is. You have to walk there, one hop at a time. That's called **sequential access**.

![p points to the node holding 9, after three hops.](./images/walk-3.svg)

The list itself is just one pointer, `head`. If you lose it, you lose the whole list.

### Three kinds

![Singly linked nodes point forward. Doubly linked nodes point both ways. In a circular list the last node points to the first.](./images/kinds.svg)

The [linked list lecture](../05-Linked_List/) covers these in detail.

### Memory

![A double takes 8 bytes in an array, 16 in a singly linked node, and 24 in a doubly linked node. A 100-byte record takes 100, 112, and 120.](./images/bytes.svg)

Gold is everything that isn't your data: pointers, and padding the compiler adds to line them up. For small items it's a lot. For big ones it hardly matters. An array wastes space in a different way, with empty slots at the end.

### Side by side

| | Array | Linked list |
| --- | --- | --- |
| Where are the items? | One block | Anywhere |
| How do I find item i? | Calculate it | Walk to it |
| Extra memory | Empty slots at the end | Pointers in every node |
| Size | Fixed when it's made | Changes one node at a time |
| Next item in memory? | Always | Only by luck |

---

## 2. What each operation costs

We'll use two terms here. The [next lecture](../04-Big_O/) defines them properly.

- **O(1), constant:** the work stays the same however many items there are.
- **O(n), linear:** twice as many items means about twice as much work.

Getting item i is O(1) in an array and O(n) in a linked list. Searching an unsorted collection is O(n) in both.

### Arrays shift

**To insert,** make room by shifting items over, **starting at the end**. If you started at index 1, you'd write over the 2 before you had saved it.

![Array: 5, 8, 2, 9, 4, empty.](./images/insert-array-0.svg)

![The 4 is copied from index 4 to index 5.](./images/insert-array-1.svg)

After 4 shifts, index 1 is free, and we write the 7:

![Array: 5, 7, 8, 2, 9, 4.](./images/insert-array-5.svg)

```cpp
for (int j = size; j > i; j--)   // start at the END
    a[j] = a[j - 1];
a[i] = value;
size++;
```

Check that there's room before you do this.

**To remove,** shift the other way, **starting at the gap**:

![Array: 5, 2, 2, 9, 4. The 2 has moved over the 8.](./images/remove-array-1.svg)

![Array: 5, 2, 9, 4, empty.](./images/remove-array-4.svg)

```cpp
for (int j = i; j < size - 1; j++)   // start at the GAP
    a[j] = a[j + 1];
size--;
```

If the order doesn't matter, copy the last item into the gap instead. That's O(1).

### Lists relink

**To insert after a node,** change two links. Nothing moves.

![7 now points to 8. So does 5.](./images/insert-list-2.svg)

![5 points to 7, and 7 points to 8.](./images/insert-list-3.svg)

```cpp
Node *n = new Node{7, nullptr};
n->next = prev->next;    // 1. hook up the new node first
prev->next = n;          // 2. then change the old link
```

If you swap the last two lines, you lose the rest of the list, and 7 points to itself:

![5 points to 7, and 7 points to itself. Nothing points to 8.](./images/insert-list-bad.svg)

If your program loops forever when it prints a list, check for this first.

**To remove the node after `prev`,** go around it, and then delete it:

![5 now points to 2. 8 still points to 2.](./images/remove-list-1.svg)

```cpp
Node *old = prev->next;    // 1. remember it
prev->next = old->next;    // 2. go around it
delete old;                // 3. now it's safe to delete
```

Take everything you need out of a node before you delete it.

**To add at the front,** point the new node at `head`, then move `head`. This is always O(1). In an array, every item has to shift.

**To add at the back,** keep a `tail` pointer, so you don't have to walk there.

### The catch: finding the spot

You'll often hear that linked lists are fast at inserting. That's only true when you're **already there**.

| Insert in the middle | Array | Linked list |
| --- | --- | --- |
| Find the spot | O(1) by index | **O(n)** to walk there |
| Make the change | **O(n)** to shift | O(1) |
| Total | O(n) | O(n) |

You're already there when:

- you're working at the front, or adding at the back with a tail pointer
- you're walking the list anyway, such as removing every item that fails a test
- you saved a pointer to the node earlier

---

## 3. Growing and choosing

### How an array grows

An array can't get bigger. When it's full, you get a bigger one and copy everything over.

![The four items are copied to a new array with eight slots.](./images/grow-2.svg)

![The old array is given back, data points to the new one, and 4 is added.](./images/grow-3.svg)

**Size** is how many items there are. **Capacity** is how many fit.

Copying n items is O(n), so the question is how often you have to do it. Here's the work done by each of ten adds, starting with room for one:

![Growing by one makes 45 copies. Doubling makes 15, in four bursts.](./images/copies.svg)

If you grow by one slot, you copy everything on nearly every add. The total is about n² / 2 copies.

If you double, the expensive adds get bigger, but they also get rarer. The copies are 1 + 2 + 4 + 8 + ..., and each term is one more than all the earlier ones together. For n adds, the total is always less than 2n. That's a constant per add, on average, so we say that adding is **amortized O(1)**.

There's no luck involved. It holds for every sequence of adds. The price is empty slots: right after it doubles, almost half the array is unused.

A `std::vector` does all of this for you. It's an **array that grows**, not a linked list. C++ has two linked lists: `std::list` (doubly linked) and `std::forward_list` (singly linked). If you know how many items are coming, call `reserve` first and skip the copying.

### Which one is faster?

These are rounded results in milliseconds from [race.cpp](./examples/race.cpp), on an Apple laptop. Yours will differ.

| | `vector` | `list` |
| --- | ---: | ---: |
| Add 1,000,000 at the back | **0.9** | 14 |
| Add 50,000 at the front | 62 | **0.7** |
| Read 1,000 random positions out of 50,000 | **under 0.01** | 27 |
| Insert 10,000 in sorted order | **5** | 83 |

The last one surprises people. Both versions walk from the start to find the spot, and then the array has to shift. The array still wins easily. Its items are side by side, so they're already in the cache, and the CPU can shift many of them at once. The list has to wait for each node before it knows where the next one is.

Big O tells you how the work **grows**. It doesn't tell you what one step costs.

### How to choose

| If you mostly... | Use |
| --- | --- |
| Look things up by position | Array |
| Add and remove at the back | Array |
| Go through everything in order | Array |
| Add and remove at the front | List, or a circular array |
| Change things at spots you've saved | List |
| Can't allow a slow add now and then | List |

If you're not sure, start with `vector`, and measure.

---

## Questions people ask

<details>
<summary>Can an array hold different types of data?</summary>

Not directly. Every item has to be the same size, or the address formula wouldn't work. You can store pointers to a base class, or use `std::variant`.
</details>

<details>
<summary>Can you link nodes of different types?</summary>

Yes, if they share a base class and the links are pointers to it. Otherwise a node wouldn't know what kind of node comes next.
</details>

<details>
<summary>Do nodes have to be on the heap?</summary>

No. You can link local variables, or take nodes from an array. They have to last as long as the list does, though, so they're nearly always made with `new`.
</details>

<details>
<summary>Could we make a 2D linked list?</summary>

Yes. Give each node a `right` pointer and a `down` pointer. It's useful for a **sparse matrix**, a huge grid that's almost all zeros, because you only store the cells that aren't zero.
</details>

---

## Run the code

You need a C++17 compiler and `make`.

```bash
cd examples
make layout    # where the items go in memory, and how big a node is
make steps     # insert and remove, one step at a time
make race      # time an array against a linked list
```

---

## Practice

1. An array of 4-byte `float`s starts at address 2400. Where is item 6?
2. In a 2D array with 10 columns, which item in memory is `g[3][4]`?
3. An array holds `4 1 7 3 6`. How many shifts does it take to insert at index 3? To remove the item at index 0?
4. The list is `head -> 3 -> 6 -> 1 -> null`. Write it after each line. What goes wrong on the last one?

   ```cpp
   Node *p = head->next;
   p->next = new Node{4, p->next};
   head = new Node{9, head};
   p = p->next;
   p->next = nullptr;
   ```

5. An array has a capacity of 8 and holds 8 items. It doubles when it's full. If you add 9 more, how many items get copied in all?
6. Would you use an array or a linked list for the pixels in an image? For the last 100 web pages you visited?

<details>
<summary>Answers</summary>

1. 2400 + 6 × 4 = **2424**
2. 3 × 10 + 4 = item **34**
3. **2** shifts to insert (the 6 and the 3), and **4** to remove
4. No change, but `p` points to 6. Then `3 6 4 1`, then `9 3 6 4 1`. Then no change, but `p` points to 4. Then `9 3 6 4`. The node holding 1 has **leaked**, because nothing points to it any more.
5. **24.** The first add copies 8 and makes the capacity 16. The ninth add copies 16.
6. An array for the pixels: you need them by position, and pointers would take more space than the pixels. For the web pages, a circular array of 100 works well, since the size is fixed. So does a list with a tail pointer.

</details>

### Try it in code

1. Add a `reserve` call to the first test in `race.cpp`. How much does it help?
2. Change `race.cpp` to store a struct with 100 `int`s instead of one `int`. Does the list win any more of the tests?
3. In `steps.cpp`, write a function that removes every even number from a linked list in one pass.

---

## What's in this folder

| Item | What it is |
| --- | --- |
| [decks/](./decks/) | The three slide decks, with speaker notes |
| [examples/layout.cpp](./examples/layout.cpp) | Prints addresses and node sizes |
| [examples/steps.cpp](./examples/steps.cpp) | The inserts and removes from the slides |
| [examples/race.cpp](./examples/race.cpp) | `vector` against `list` |
| [images/](./images/) | Figures, generated by [tools/figures.mjs](./tools/figures.mjs) |
| [original.md](./original.md) | The earlier version of these notes |

### Rebuilding the slides

```bash
npm ci
npm run figures     # only if you change a figure
npm run build       # writes the HTML and PDF for all three decks
```
