---
marp: true
theme: msu
size: 16:9
paginate: true
title: Circular lists and sorting
description: Taking turns on a circle, finding a circle that should not be there, and sorting by relinking.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![CMPS 3013 linked lists](../images/cmps-3013-header-linked-list-dark.png)


<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### LINKED LISTS 3 OF 3

# Circular lists and sorting

What if a list never ends? And can you sort one without moving anything?

<!-- Last of three decks. The sorting part is a first look at merge sort, which comes up again in week 5. If time is short, save that half for then. make circular and make sorting run the examples. -->

---

<!-- _class: walk -->

## The last node points to the first

![5, 8, 2, 9, and back to 5.](../images/circle.svg)

There's no null, so there's no end. You can start **anywhere** and visit everything.

A circular list suits anything that takes turns: players, processes sharing a CPU, a playlist on repeat.

<!-- It can be singly or doubly linked. The dummy node list from the last deck is a circular doubly linked list. -->

---

## When do you stop?

`while (p)` would run forever, because `p` is never null.

```cpp
if (!start) return;          // the list might be empty
Node *p = start;
do {
    cout << p->data << " ";
    p = p->next;
} while (p != start);        // back where we began
```

Why `do ... while`, and not just `while (p != start)`?

<!-- Because p equals start before the first step, so a while loop would stop at once and print nothing. -->

---

## Taking turns on a CPU

Three jobs share one processor. Each gets a short turn, and then the next one goes. That's **round-robin** scheduling.

| Job | Turns it needs |
| --- | -------------: |
| A   |              3 |
| B   |              1 |
| C   |              2 |

In what order do they run? When does each one finish?

<!-- Have them write the order down first. The answer is A B C A C A. B finishes first, then C, then A. -->

---

<!-- _class: walk -->

## A, then B, then C

![A has 3 left, B has 1 left, C has 2 left.](../images/turns-0.svg)

`current` points to **A**. Run it once, then `current = current->next`.

<!-- Gold is the job about to run. -->

---

<!-- _class: walk -->

## B runs out

![A has 2 left, B has 1 left, C has 2 left.](../images/turns-1.svg)

Now **B**. This is its last turn.

<!-- When B is done, it has to leave the circle. Which node do we need in order to unlink it? -->

---

<!-- _class: walk -->

## B has left the circle

![A has 2 left, C has 2 left.](../images/turns-2.svg)

B is gone, and A points straight to C. We kept a pointer to the job **before** `current`, so removing B was O(1).

<!-- This is the same removal as in a singly linked list. The circle doesn't change it. -->

---

<!-- _class: walk -->

## Around again

![A has 2 left, C has 1 left.](../images/turns-3.svg)

C had a turn, and we're back at **A**. We never had to check for an end.

<!-- With an ordinary list, we'd have to notice the null and go back to the head. -->

---

<!-- _class: walk -->

## C runs out

![A has 1 left, C has 1 left.](../images/turns-4.svg)

A had a turn. Now **C** takes its last one.

<!-- After this, only A is left. -->

---

<!-- _class: walk -->

## One left

![A has 1 left.](../images/turns-5.svg)

A is alone, and points to **itself**. When it finishes, the circle is empty.

<!-- The last node is a special case: there's nothing left to point to. In circular.cpp, look for current->next == current. The full order was A B C A C A. -->

---

## Finding the front

A circular list usually keeps a pointer to the **last** node, not the first.

That sounds backward. Why would it help?

Draw a circle of four nodes and work out how you'd add one at the **front**, and one at the **back**.

<!-- The first node is one step past the last, so one pointer reaches both ends. The worksheet asks about the cost of each operation, so let them work out the rest there. -->

---

## A circle you did not want

A bug sets one link wrong, and now your list loops back on itself. Printing it never stops.

**How could a program detect that?**

- Count the steps? You might not know how long the list should be.
- Remember every node? That works, but it takes O(n) memory.

> Send two runners around. If the track is a circle, the fast one catches the slow one.

<!-- This is Floyd's cycle-finding algorithm, also called the tortoise and the hare. Ask for ideas before you show the last line. -->

---

<!-- _class: walk -->

## Slow and fast

![slow is at 1 and fast is at 1. 5 points back to 3.](../images/chase-0.svg)

```cpp
slow = slow->next;           // one step
fast = fast->next->next;     // two steps
```

The 5 points back to the 3. Both start at the front.

<!-- The loop runs while fast and fast->next aren't null, so it's safe to take two steps. -->

---

<!-- _class: walk -->

## One step

![slow is at 2 and fast is at 3.](../images/chase-1.svg)

**One step.** `slow` is at 2, and `fast` is at 3.

<!-- If fast ever reaches null, there's no circle, and we're done. -->

---

<!-- _class: walk -->

## Two steps

![slow is at 3 and fast is at 5.](../images/chase-2.svg)

**Two steps.** `slow` is at 3, and `fast` is at 5. Now they're both in the circle.

<!-- From here on, fast gains one node on slow with every step. -->

---

<!-- _class: walk -->

## They meet

![slow is at 4 and fast is at 4.](../images/chase-3.svg)

**Three steps.** They're both at 4, so there's a circle.

**O(n)** time, and only two pointers of memory.

<!-- Why can't fast jump over slow? The gap between them shrinks by exactly one each time, so it has to reach zero. Without a circle, fast reaches the end when slow is in the middle, and that's useful on its own. We need it in a minute. -->

---

<!-- _class: dark -->

## Can you sort a linked list?

You can't jump to an index, so many sorting methods don't fit well.

But a list can do something an array can't: **join two sorted lists without copying anything**.

That's all we need for **merge sort**:

1. Split the list in half.
2. Sort each half.
3. Merge them.

<!-- We cover merge sort properly in week 5. Today the point is that it suits linked lists very well. The older notes said lists are poor for sorting and that merge sort needs extra memory for them. It's the array version that needs a second array. -->

---

<!-- _class: walk -->

## Merge two sorted lists

![First list: 2, 5, 9. Second list: 3, 4, 8. Merged: empty.](../images/merge-0.svg)

Both lists are sorted. So the smallest item has to be at the **front of one of them**.

<!-- Only two nodes to compare, however long the lists are. -->

---

<!-- _class: walk -->

## Take the smaller front node

![First list: 5, 9. Second list: 3, 4, 8. Merged: 2.](../images/merge-1.svg)

2 is smaller than 3, so **2** moves over. Only links change.

<!-- Remember that the node isn't copied. The picture moves it, but in memory it stays where it is. -->

---

<!-- _class: walk -->

## Again

![First list: 5, 9. Second list: 4, 8. Merged: 2, 3.](../images/merge-2.svg)

5 or 3? **3.**

<!-- Compare the two front nodes again. -->

---

<!-- _class: walk -->

## Again

![First list: 5, 9. Second list: 8. Merged: 2, 3, 4.](../images/merge-3.svg)

5 or 4? **4.**

<!-- Have the class call these out. -->

---

<!-- _class: walk -->

## Again

![First list: 9. Second list: 8. Merged: 2, 3, 4, 5.](../images/merge-4.svg)

5 or 8? **5.**

<!-- Two left. -->

---

<!-- _class: walk -->

## One list runs out

![First list: 9. Second list: empty. Merged: 2, 3, 4, 5, 8.](../images/merge-5.svg)

9 or 8? **8.** The second list is empty now.

<!-- So what do we do with whatever is left in the first one? -->

---

<!-- _class: walk -->

## Attach the rest

![Both lists are empty. Merged: 2, 3, 4, 5, 8, 9.](../images/merge-done.svg)

Hook on the rest with **one link**. It's already sorted.

Five comparisons for six nodes, so merging is **O(n)**. No new nodes, and no extra array.

<!-- It's never more than n - 1 comparisons, because each one places a node. -->

---

<!-- _class: compact -->

## The merge in C++

```cpp
Node *merge(Node *a, Node *b) {
    Node dummy{0, nullptr};              // so the first node isn't special
    Node *tail = &dummy;
    while (a && b) {
        Node *&smaller = b->data < a->data ? b : a;
        tail->next = smaller;
        tail = smaller;
        smaller = smaller->next;         // moves a or b along
    }
    tail->next = a ? a : b;              // whatever is left
    return dummy.next;
}
```

To split the list, use **slow and fast**. When `fast` reaches the end, `slow` is in the middle.

<!-- There's a dummy node here too, for the same reason as before. smaller is a reference to a or b, so changing it changes that pointer. On a tie it takes from a, which keeps equal items in their original order. That's called a stable sort. The full program is sorting.cpp. -->

---

## Is it fast?

| Sort 1,000,000 ints                                  | Milliseconds |
| ---------------------------------------------------- | -----------: |
| Linked list, merge sort                              |    about 110 |
| Linked list, copied to an array, sorted, copied back |       **17** |
| Array, `std::sort`                                   |       **14** |

All of these are O(n log n).

Merge sort suits a list, but it still has to **hop from node to node**. Copying to an array and back was over 6 times faster.

<!-- From make sorting on an Apple laptop, best of three, rounded. Our version and std::list's own sort take about the same time, between 100 and 145 ms depending on the run. Relinking wins when the items are too big to copy cheaply, or when other code holds pointers to the nodes. Note that std::sort doesn't work on a std::list at all, because it needs to jump around by index. Use list.sort(). -->

---

<!-- _class: compact -->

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

<!-- Remind them of the race results from the arrays and lists lecture: a vector is the right first choice most of the time. These lists matter because trees, graphs, and hash tables are all built from linked nodes. -->

---

<!-- _class: dark -->

## What to Remember

- In a circular list, stop when you're **back where you started**.
- **Slow and fast** pointers find a circle, or the middle.
- Merging relinks nodes, so it needs **no extra array**.
- Good Big O isn't the whole story. Hopping between nodes is slow.

Next: **stacks and queues**, built from what you know now.

<!-- This week's worksheet covers all three decks, plus stacks and queues. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
