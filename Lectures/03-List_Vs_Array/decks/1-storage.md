---
marp: true
theme: msu
size: 16:9
paginate: true
title: How they store data
description: What an array and a linked list look like in memory, and what that costs.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-list-vs-array-dark.png)

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### ARRAYS AND LISTS 1 OF 3

## How they store data

Same items, same order. So what is the difference?

<!-- First of three decks. This one covers how the data is laid out, the second covers what each operation costs, and the third covers growing an array and choosing between them. Decks 1 and 2 go with the first class. Gold always means what's happening now. -->

---

## Almost everything is built from these two

| Structure          | Usually built on                        |
| ------------------ | --------------------------------------- |
| Stack, queue       | Either one                              |
| Binary heap        | An array                                |
| Hash table         | An array, often with linked lists in it |
| Binary search tree | Linked nodes                            |
| Graph              | Either one                              |

> Learn what these two are good at, and the rest of the course gets easier.

<!-- This is the whole course on one slide. Each new structure is an array, linked nodes, or a mixture. When we ask why something is fast or slow, the answer usually starts here. -->

---

<!-- _class: walk -->

## An array is one block of memory

![The first two addresses are 1000 and 1008. The rest are question marks.](../images/address-ask.svg)

```cpp
double a[5] = {5, 8, 2, 9, 4};
```

The items are side by side, with **no gaps**. A `double` is 8 bytes, so the addresses go up by 8.

If you know where the array starts, can you work out where `a[3]` is?

<!-- The addresses are made up to keep the arithmetic easy. Let them work it out before you go on. The numbers above the boxes are addresses and the numbers below are indexes. -->

---

<!-- _class: walk -->

## The computer calculates the address

![Addresses 1000, 1008, 1016, 1024, and 1032. Index 3 is at 1024.](../images/address.svg)

**address of a[i] = start + i × size of one item**

a[3] is at 1000 + 3 × 8 = **1024**

One multiplication and one addition, whether the array has 5 items or 5 million. That's **random access**.

<!-- This is why every item has to be the same size. Ask what the formula gives for a[0], and what it would look like if the first index were 1. Then ask what a[5] gives. It calculates 1040 without complaint, and that memory isn't ours. C++ doesn't check. -->

---

<!-- _class: walk -->

## A 2D array is still one block

![Three rows of four. Row 1, column 2 is item 6 in memory.](../images/grid.svg)

`g[1][2]` in an array with 4 columns is item **1 × 4 + 2 = 6**.

<!-- C++ stores one full row and then the next, which is called row-major order. The compiler needs the number of columns for this formula, and that's why you have to give it when you pass a 2D array to a function. Going across rows is also faster than going down columns, because the items are next to each other. -->

---

<!-- _class: walk -->

## A linked list goes wherever there is room

![Nodes at 1216, 2096, 3040, 4400, and 5520. Each holds the address of the next one.](../images/scattered.svg)

Each item gets its own **node**, made with `new`. Each node holds an item and the **address of the next node**.

Start at `head` and read the list out loud.

<!-- The nodes are drawn in address order, not list order. The answer is 5, 8, 2, 9, 4: from 3040 to 2096, 5520, 1216, and 4400. Give everyone time to follow it. There's no pattern in the addresses, so no formula can find the fourth node. -->

---

## The node in C++

```cpp
struct Node {
    double data;
    Node *next;      // the address of another Node, or nullptr
};

Node *head = nullptr;                // an empty list
head = new Node{5, nullptr};         // one item
head->next = new Node{8, nullptr};   // two items
```

The list itself is just **one pointer**. Everything else is reached from there.

> Lose `head`, and you lose the whole list.

<!-- A struct can't contain another Node, because it would have to contain another one, and so on forever. It can contain a pointer, which is always 8 bytes. As in the stack and heap lecture, head is usually a local variable on the stack, and the nodes are on the heap. -->

---

<!-- _class: walk -->

## Walk to index 3

![p points to the node holding 5.](../images/walk-0.svg)

`p` starts at `head`. **0 hops.**

<!-- We want index 3, the 9. The list has no formula, so we have to walk: Node *p = head, then p = p->next three times. -->

---

<!-- _class: walk -->

## Walk to index 3

![p points to the node holding 8.](../images/walk-1.svg)

Follow one link. **1 hop.**

<!-- p = p->next. Ask which addresses we know at this point. Only the ones we've already visited, plus the next one. -->

---

<!-- _class: walk -->

## Walk to index 3

![p points to the node holding 2.](../images/walk-2.svg)

**2 hops.** We still can't skip ahead.

<!-- Each hop reads memory to find out where to go next, so the CPU can't start the next hop until this one is done. -->

---

<!-- _class: walk -->

## Walk to index 3

![p points to the node holding 9.](../images/walk-3.svg)

**3 hops**, and we're there. Item i takes **i hops**. That's **sequential access**.

<!-- Compare with the array: one calculation. For the last item in a list of n, it's n - 1 hops. Ask what happens if we follow next from the 4. p becomes null, and using p->data then is a crash. -->

---

<!-- _class: walk -->

## Three kinds of linked list

![Singly linked nodes point forward. Doubly linked nodes point both ways. In a circular list the last node points to the first.](../images/kinds.svg)

- **Doubly linked:** you can go backward, and remove a node knowing only that node.
- **Circular:** there's no end, which suits anything that takes turns.

<!-- Just a first look. The linked list lecture covers how to build each one. A circular list can be doubly linked too. Ask how you'd know when to stop walking a circular list: when you're back where you started, since there's no null. -->

---

<!-- _class: walk -->

## Pointers take up space

![A double takes 8 bytes in an array, 16 in a singly linked node, and 24 in a doubly linked node. A 100-byte record takes 100, 112, and 120.](../images/bytes.svg)

Gold is everything that **isn't your data**. For small items it's a lot. For big ones it hardly matters.

<!-- Measured with sizeof in make layout. The 100-byte record needs 4 bytes of padding so the pointer lands on a multiple of 8, which is why the singly linked node is 112 and not 108. The heap also adds its own bookkeeping or rounding to every node. The worksheet asks about ints, which are smaller than doubles, so have them think about which way the ratio goes. -->

---

<!-- _class: compact -->

## Side by side

|                       | Array                  | Linked list            |
| --------------------- | ---------------------- | ---------------------- |
| Where are the items?  | One block              | Anywhere               |
| How do I find item i? | Calculate it           | Walk to it             |
| Extra memory          | Empty slots at the end | Pointers in every node |
| Size                  | Fixed when it's made   | One node at a time     |
| Next item in memory?  | Always                 | Only by luck           |

> An array knows **where** everything is. A list only knows **what's next**.

<!-- An array made with new can have a size chosen while the program runs, but it still can't change size after that. A vector looks like it does, and the third deck shows how. The last row is about the cache, from the stack and heap lecture. -->

---

## Check yourself

1. An array of 4-byte `float`s starts at address 2400. Where is item 6?
2. In a 2D array with 10 columns, which item in memory is `g[3][4]`?
3. Can an array hold different types of data?
4. Do nodes have to be on the heap?

<!-- 1. 2400 + 6 x 4 = 2424. 2. 3 x 10 + 4 = 34. 3. Not directly, because every item has to be the same size. You can store pointers to a base class, or std::variant. 4. No. You can link local variables, or take nodes from an array, but they have to outlive every function that uses the list, so they're nearly always made with new. -->

---

<!-- _class: dark -->

## What to Remember

- An array is one block. `a[i]` is **one calculation**.
- A list is separate nodes. Item i is **i hops** away.
- Pointers cost memory, and it matters most for **small items**.

Next: what happens when we **insert and remove**?

<!-- If time is short, the 2D array slide is the easiest to skip. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
