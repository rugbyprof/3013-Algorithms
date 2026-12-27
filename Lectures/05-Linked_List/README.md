<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L05-Linked_List
name: L05-Linked_List
title: Linked lists
description: Singly, doubly, and circular linked lists, dummy nodes, and sorting a
  list, with step-by-step animated slides.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

![CMPS 3013: linked lists](./images/cmps-3013-header-linked-list-dark.png)

# Linked lists

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

You already know what a node is and how to insert one. This lesson turns that into list classes you can trust, adds links that go backward and lists that go around in a circle, and shows how to sort a list without moving anything.

## The slides

| Part  | Topic                                                       | Slides                                                                                                                    | What moves                                |
| :---: | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
|   1   | [Singly linked lists](#1-singly-linked-lists)               | [HTML](./decks/1-singly.html) · [PDF](./decks/1-singly.pdf) · [source](./decks/1-singly.md)                               | Removing a value, reversing a list        |
|   2   | [Doubly linked lists](#2-doubly-linked-lists)               | [HTML](./decks/2-doubly.html) · [PDF](./decks/2-doubly.pdf) · [source](./decks/2-doubly.md)                               | Inserting, removing, a recently used list |
|   3   | [Circular lists and sorting](#3-circular-lists-and-sorting) | [HTML](./decks/3-circular-sorting.html) · [PDF](./decks/3-circular-sorting.pdf) · [source](./decks/3-circular-sorting.md) | Taking turns, finding a circle, merging   |

Step through an animation with the arrow keys, forward or back. **Gold** is what's happening now. GitHub shows HTML files as code, so download those to run them, or use the PDFs.

You should already know [arrays and linked lists](../03-List_Vs_Array/) and [stack and heap memory](../02-StackMem_Vs_HeapMem/). After this lesson you should be able to:

- search, remove from, and reverse a singly linked list
- write a list class that can be copied and destroyed safely
- insert and remove in a doubly linked list, and explain what a dummy node is for
- walk a circular list, and find a circle that shouldn't be there
- merge two sorted lists, and explain how that sorts a list
- choose the right kind of list for a problem

---

## 1. Singly linked lists

Put the nodes inside a class, so nobody else can break the links:

```cpp
class SinglyList {
    struct Node {
        int data;
        Node *next;
    };
    Node *head = nullptr;      // an empty list
    // ...
};
```

### One loop does most of the work

```cpp
for (Node *p = head; p; p = p->next)
    cout << p->data << " -> ";
```

Counting, searching, adding up, and printing are all this loop with a different body. Move `p`, never `head`, or you'll lose the front of the list.

Searching is O(n). Sorting the list first doesn't help much. Binary search has to jump to the middle, and a list can't jump.

### Removing a value

To remove a node, you change the link in the node **before** it. You can't go backward, so walk with two pointers, `p` and `prev`:

![prev points to 8 and p points to 5.](./images/remove-2.svg)

![8 now points to 6. The 5 is out of the list.](./images/remove-3.svg)

```cpp
bool remove(int value) {
    Node *prev = nullptr, *p = head;
    while (p && p->data != value) {
        prev = p;
        p = p->next;
    }
    if (!p) return false;           // it isn't here
    if (prev) prev->next = p->next;
    else head = p->next;            // it was the first node
    delete p;
    return true;
}
```

The loop checks `p` before `p->data`. The other way around, it would crash when the value isn't in the list.

Test any list function on the middle, the first node, the last node, a value that isn't there, and an empty list.

### Reversing a list

You can reverse a list in one trip, with no new nodes. Turning a link around loses the way forward, so save it first.

![3 points to 8, 8 to 5, 5 to 6, 6 to null.](./images/reverse-0.svg)

![8 points to 3. 5 and 6 are still in order.](./images/reverse-2.svg)

![6 points to 5, 5 to 8, 8 to 3, 3 to null.](./images/reverse-4.svg)

```cpp
Node *prev = nullptr, *p = head;
while (p) {
    Node *after = p->next;   // 1. save the rest
    p->next = prev;          // 2. turn this link around
    prev = p;                // 3. move both along
    p = after;
}
head = prev;
```

At every step, everything behind `p` is reversed, and everything from `p` on hasn't been touched.

### Copying and cleaning up

If you don't write a copy constructor, C++ copies only the `head` pointer. Now two lists share the same nodes:

![a and b both point to the same three nodes.](./images/copy-shallow.svg)

When one of them is destroyed, it deletes the nodes, and the other is left with a dangling pointer. Passing a list to a function by value is enough to cause this. Each list needs its own nodes:

![a and b each have their own three nodes.](./images/copy-deep.svg)

If your class owns memory, write a **destructor**, a **copy constructor**, and a copy **assignment operator**. That's the **rule of three**. All three are in [singly.cpp](./examples/singly.cpp).

---

## 2. Doubly linked lists

![3, 8, 5, 6. Each node points to the next one and the one before it.](./images/doubly.svg)

Each node has a `prev` pointer and a `next` pointer.

|                               | Singly linked             | Doubly linked        |
| ----------------------------- | ------------------------- | -------------------- |
| Walk backward                 | No                        | **Yes**              |
| Remove a node you're holding  | Find the one before: O(n) | **O(1)**             |
| Remove the last node          | O(n), even with a tail    | **O(1)** with a tail |
| Pointers per node             | **1**                     | 2                    |
| Links to change for an insert | **2**                     | 4                    |

### Inserting after a node

Four pointers change. Hook up the new node first:

![5 points back to 8 and forward to 6.](./images/insert-1.svg)

Then change its neighbors:

![6 points back to 5, and 8 points forward to 5.](./images/insert-3.svg)

```cpp
n->prev = w;           // 1 and 2: the new node
n->next = w->next;
n->next->prev = n;     // 3: the neighbor on the right
w->next = n;           // 4: the neighbor on the left
```

If you change `w->next` before line 2, you lose the only way to reach the rest of the list.

### Removing a node

![3 points forward to 6, and 6 points back to 3.](./images/unlink-1.svg)

```cpp
w->prev->next = w->next;
w->next->prev = w->prev;
delete w;
```

There's no walking, because `w` already knows its neighbors. But if `w` is at one end of the list, a neighbor is missing.

### The dummy node

One extra node, which holds no data, gets rid of the ends:

![The dummy, 3, 8, and 6 form a circle. The dummy points forward to 3 and back to 6.](./images/dummy.svg)

The first item is `dummy.next` and the last is `dummy.prev`. Every node now has two neighbors, always. In an empty list, the dummy points to itself:

![Both of the dummy pointers point to the dummy.](./images/dummy-empty.svg)

Adding at the front is just inserting after the dummy. Adding at the back is inserting after the last node. Neither one needs an `if`. Sometimes it's better to change the structure than to handle a special case.

### Example: recently used apps

Your phone lists the apps you've used, most recent first. When you open one, it moves to the front. When there's no room, the oldest one drops off.

![Opening news, which is third in the list.](./images/recent-1.svg)

![news is now first.](./images/recent-2.svg)

It's the same node. Nothing was copied, created, or deleted. If you're already holding a pointer to the node, every step is O(1). Browsers and databases use the same idea to decide what to keep in memory, usually with a hash table to find the node.

In the C++ library, `std::list` is doubly linked, and its `splice` function moves nodes this way.

---

## 3. Circular lists and sorting

### Circular lists

![5, 8, 2, 9, and back to 5.](./images/circle.svg)

The last node points to the first, so there's no null and no end. Stop when you're back where you started:

```cpp
if (!start) return;          // the list might be empty
Node *p = start;
do {
    cout << p->data << " ";
    p = p->next;
} while (p != start);
```

It has to be `do ... while`, because `p` equals `start` before the first step.

Circular lists suit anything that takes turns. In **round-robin** scheduling, each job gets a short turn on the processor, and then the next one goes. A job leaves the circle when it's finished:

![A has 2 left, B has 1 left, C has 2 left. It is B's turn.](./images/turns-1.svg)

![B has left the circle. It is C's turn.](./images/turns-2.svg)

If A needs 3 turns, B needs 1, and C needs 2, they run in the order A B C A C A.

### A circle you didn't want

If a bug makes a list loop back on itself, printing it never stops. To find out, send two pointers down the list, one twice as fast as the other:

![slow is at 1 and fast is at 1. 5 points back to 3.](./images/chase-0.svg)

![slow is at 4 and fast is at 4.](./images/chase-3.svg)

If `fast` reaches null, there's no circle. If there is one, `fast` catches `slow`. Once they're both in the circle, the gap between them shrinks by one with every step, so `fast` can't jump over it. This takes O(n) time and only two pointers. It's called **Floyd's algorithm**.

### Sorting a list

A list can't jump to an index, so many sorting methods don't suit it. **Merge sort** does, because you can join two sorted lists by changing links. Merge sort on an array needs a second array, and on a list it doesn't.

To merge, keep taking the smaller of the two front nodes:

![First list: 5, 9. Second list: 4, 8. Merged: 2, 3.](./images/merge-2.svg)

![Both lists are empty. Merged: 2, 3, 4, 5, 8, 9.](./images/merge-done.svg)

When one list runs out, hook on the rest of the other with one link. To split a list in half, use slow and fast pointers again: when `fast` reaches the end, `slow` is in the middle.

Is it fast? These are rounded results from [sorting.cpp](./examples/sorting.cpp), on an Apple laptop. Yours will differ.

| Sort 1,000,000 ints                                      | Milliseconds |
| -------------------------------------------------------- | -----------: |
| Linked list, merge sort                                  |    about 110 |
| Linked list, copied to an array, sorted, and copied back |           17 |
| Array, `std::sort`                                       |           14 |

All of these are O(n log n), but hopping from node to node is slow. Merging by relinking makes more sense when the items are too big to copy cheaply, or when other code holds pointers to the nodes.

`std::sort` doesn't work on a `std::list`. Use `list.sort()`.

---

## Which list should I use?

| You need to...                         | Use                        |
| -------------------------------------- | -------------------------- |
| Add and remove at the front only       | Singly linked              |
| Also add at the back                   | Singly linked, with a tail |
| Remove from anywhere, holding the node | Doubly linked              |
| Work at both ends                      | Doubly linked              |
| Take turns                             | Circular                   |
| Avoid special cases                    | Add a dummy node           |
| Find item i, or sort a lot             | Probably an array          |

---

## Run the code

You need a C++17 compiler and `make`.

```bash
cd examples
make singly      # find, remove, reverse, and copy
make doubly      # a dummy node, and recently used apps
make circular    # round robin, and finding a circle
make sorting     # merge sort on a list, and some timings
```

---

## Practice

1. What does this return for `4 -> 9 -> 2 -> 7 -> 1 -> null`? Which list makes it crash?

   ```cpp
   int mystery(Node *p) {
       int count = 0;
       while (p->next) {
           if (p->data > p->next->data) count++;
           p = p->next;
       }
       return count;
   }
   ```

2. What does a list look like if you reverse it but forget `head = prev`?
3. A doubly linked list holds 4, 7, 1, and `w` points to 7. After `w->prev->next = w->next;` **only**, what do you see going forward? Going backward?
4. Four jobs need turns as follows: A 2, B 3, C 1, D 2. In what order do they run?
5. A list goes 1, 2, 3, 4, and then 4 points back to 2. Where do slow and fast meet, if both start at 1?
6. How many comparisons does it take to merge `1 6 7` with `2 3 9`?

<details>
<summary>Answers</summary>

1. **2** (9 > 2 and 7 > 1). It crashes on an **empty list**, because `p->next` is read before checking `p`.
2. It looks like it has one item. `head` still points to the old first node, which is now the last and points to null. The other nodes have leaked.
3. Forward: **4, 1**. Backward: **1, 7, 4**. If the two directions disagree, an update is only half finished.
4. **A B C D A B D B.** C finishes first, then A, then D, then B.
5. At **4**. slow goes 2, 3, 4. fast goes 3, 2, 4.
6. **5.** Compare 1 with 2, 6 with 2, 6 with 3, 6 with 9, and 7 with 9. Then hook on the 9.

</details>

### Try it in code

1. Add a `size` function to `SinglyList`. Then make it O(1).
2. Write `removeAll(value)`, which removes every node holding `value` in one trip.
3. Write a function that finds the middle node in one trip, without counting first.
4. In `sorting.cpp`, sort a list that's already in order. Is it faster? Why?

---

## What's in this folder

| Item                                             | What it is                                                     |
| ------------------------------------------------ | -------------------------------------------------------------- |
| [decks/](./decks/)                               | The three slide decks, with speaker notes                      |
| [examples/singly.cpp](./examples/singly.cpp)     | A singly linked list class                                     |
| [examples/doubly.cpp](./examples/doubly.cpp)     | A doubly linked list with a dummy node                         |
| [examples/circular.cpp](./examples/circular.cpp) | Round robin, and Floyd's algorithm                             |
| [examples/sorting.cpp](./examples/sorting.cpp)   | Merge sort on a list, with timings                             |
| [images/](./images/)                             | Figures, generated by [tools/figures.mjs](./tools/figures.mjs) |
| [original.md](./original.md)                     | The earlier version of these notes                             |

### Rebuilding the slides

```bash
npm ci
npm run figures     # only if you change a figure
npm run build       # writes the HTML and PDF for all three decks
```
