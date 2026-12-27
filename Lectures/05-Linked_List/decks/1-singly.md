---
marp: true
theme: msu
size: 16:9
paginate: true
title: Singly linked lists
description: Building a list class that can search, remove, reverse, and be copied safely.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-linked-list-dark.png)

### ARRAYS AND LISTS 1 OF 3

## Linked Lists

You can relink three nodes on paper. Can you build a list you would trust?

<!-- First of three decks. The arrays and linked lists lecture covered nodes, walking, and inserting after a node, so this one goes straight to building a class. make singly runs every example. -->

---

<!-- _class: compact  -->

## From loose nodes to a class

```cpp
class SinglyList {
    struct Node {
        int data;
        Node *next;
    };
    Node *head = nullptr;      // an empty list

public:
    void pushFront(int value) { head = new Node{value, head}; }
    // ...
};
```

Nobody outside can touch `head` or `next`. So if the links are ever wrong, **the bug is in this class**.

<!-- Node is private because users of the list shouldn't know there are nodes. pushFront works on an empty list with no special case: head is null, so the new node's next is null. -->

---

## One loop does most of the work

```cpp
for (Node *p = head; p; p = p->next)
    cout << p->data << " -> ";
```

- Start at `head`.
- Stop when `p` is null.
- Move along one link at a time.

Counting, searching, adding up, and printing are all this loop with a different body.

> Move `p`, never `head`. If `head` moves, you've lost the front of the list.

<!-- Write it once more as a while loop if they prefer. A function that takes head by value, like the printList in the older notes, can safely move its own copy. In a class, head is the real one. -->

---

## Is it in the list?

```cpp
bool contains(int value) const {
    for (Node *p = head; p; p = p->next)
        if (p->data == value) return true;
    return false;
}
```

It may have to look at every node, so it's **O(n)**.

What if the list were **sorted**? Could we use binary search?

<!-- No. Binary search has to jump to the middle, and getting there takes n/2 hops. In a sorted list we can stop early, once we pass where the value would be, but that's still O(n). Trees fix this later in the course. -->

---

<!-- _class: dark -->

## Remove a value

To remove a node, we change the link **in the node before it**.

But we can't go backward, and by the time we find the value, we've already passed that node.

> So walk with **two pointers**: `p`, and `prev` one step behind it.

<!-- In the last lecture we were handed prev. Now we have to find it. Ask for other ideas. Looking one node ahead with p->next->data also works, but it needs its own special cases. -->

---

<!-- _class: walk  -->

## Look for 5

![p points to 3. prev is null.](../images/remove-0.svg)

Remove **5**. Start with `p` at the head and `prev` null, since nothing comes before the first node.

<!-- Is 3 the value we want? No, so move both. -->

---

<!-- _class: walk  -->

## Look for 5

![prev points to 3 and p points to 8.](../images/remove-1.svg)

```cpp
prev = p;
p = p->next;
```

Move `prev` **first**. If `p` moved first, `prev` would catch up to it.

<!-- 8 isn't it either. -->

---

<!-- _class: walk  -->

## Found it

![prev points to 8 and p points to 5.](../images/remove-2.svg)

Found it, and `prev` is right where we need it.

<!-- If the value weren't in the list, p would become null here. We have to check for that before using p->data. -->

---

<!-- _class: walk  -->

## Go around it, then delete

![8 now points to 6. The 5 is out of the list.](../images/remove-3.svg)

```cpp
prev->next = p->next;
delete p;
```

The walk was O(n). The change was O(1).

<!-- Same rule as last time: use everything you need from the node, then delete it. -->

---

<!-- _class: compact  -->

## The whole function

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

Test four cases: the **middle**, the **first**, the **last**, and **not found**.

<!-- Ask why the while condition has to check p before p->data. If p is null, the second test would crash, and && stops before it gets there. Then ask what happens with an empty list: p is null at once, and it returns false. That covers everything. -->

---

<!-- _class: dark -->

## Reverse the list

Turn `3 -> 8 -> 5 -> 6` into `6 -> 5 -> 8 -> 3`.

- No new nodes
- No copying the values
- One trip through the list

Try it on paper first. **What do you lose** when you turn the first link around?

<!-- This is a very common interview question. The answer is that turning a link around loses the way forward, so we need to save it first. Give them two or three minutes. -->

---

<!-- _class: walk  -->

## Reverse: four lines, repeated

![3 points to 8, 8 to 5, 5 to 6, 6 to null.](../images/reverse-0.svg)

```cpp
Node *after = p->next;   // 1. save the rest
p->next = prev;          // 2. turn this link around
prev = p;                // 3. move both along
p = after;
```

`prev` starts out null.

<!-- Read the four lines slowly, and then run them by hand on the next few slides. -->

---

<!-- _class: walk  -->

## One link turned

![3 points to null. 8, 5, 6 are still in order.](../images/reverse-1.svg)

3 is going to be the **last** node, so it points to null.

For a moment there are two separate lists. `prev` has one, and `p` has the other.

<!-- Without the saved pointer, everything from 8 on would be lost here. -->

---

<!-- _class: walk  -->

## Two

![8 points to 3. 5 and 6 are still in order.](../images/reverse-2.svg)

8 now points back to 3. Everything behind `p` is reversed, and everything from `p` on hasn't been touched.

<!-- This is a loop invariant, a statement that's true every time around. It's how you convince yourself that the loop is right. -->

---

<!-- _class: walk  -->

## Three

![5 points to 8, 8 to 3.](../images/reverse-3.svg)

Same four lines again.

<!-- Ask what happens next, and what p will be afterward. -->

---

<!-- _class: walk -->

## Done

![6 points to 5, 5 to 8, 8 to 3, 3 to null.](../images/reverse-4.svg)

`p` is null, so the loop ends. The last step is **`head = prev`**.

**O(n)** time, and just three extra pointers however long the list is.

<!-- Forgetting head = prev is the usual mistake. head would still point to the 3, and the list would seem to have only one item. Ask whether it works for an empty list and for one node. Yes to both. -->

---

## Cleaning up

```cpp
~SinglyList() {
    while (head) {
        Node *old = head;
        head = old->next;
        delete old;
    }
}
```

`delete head` alone would free **one node** and leak all the others.

The list made the nodes, so the list has to delete them.

<!-- The class in singly.cpp calls popFront in a loop, which does the same thing. A destructor that deletes recursively looks neat, but on a list of a million nodes it can overflow the stack, as we saw in the stack and heap lecture. -->

---

<!-- _class: walk  -->

## What does copying do?

![a and b both point to the same three nodes.](../images/copy-shallow.svg)

```cpp
SinglyList b = a;
```

If we don't write a copy constructor, C++ copies the **members**. The only member is `head`, so we get two lists sharing the same nodes.

<!-- This is a shallow copy. Ask what happens if we now call b.remove(8). It disappears from a as well. -->

---

<!-- _class: walk  -->

## Then one of them is destroyed

![The nodes have been deleted, and a still points to them.](../images/copy-gone.svg)

When `b` goes out of scope, its destructor deletes the nodes. Then `a` uses them, or deletes them **again**.

Passing a list to a function **by value** is enough to cause this.

<!-- This is the two pointers, one block bug from the stack and heap lecture. It's confusing when it happens, because the crash comes later and somewhere else. -->

---

<!-- _class: walk  -->

## Make a deep copy

![a and b each have their own three nodes.](../images/copy-deep.svg)

If your class owns memory, write all three:

1. a **destructor**
2. a **copy constructor**
3. a copy **assignment operator**

That's the **rule of three**.

<!-- They need this in the first program too. singly.cpp shows all three. Its assignment operator takes its parameter by value, so the copy is already made, and then swaps heads. That also makes list = list safe. -->

---

<!-- _class: compact  -->

## Your turn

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

1. What does it return for `4 -> 9 -> 2 -> 7 -> 1 -> null`?
2. What does it return for a sorted list?
3. Which list makes it crash?

<!-- 1. Two: 9 > 2 and 7 > 1. 2. Zero. It counts the places where the order goes down. 3. An empty list, because p is null and p->next is read right away. Fix it with while (p && p->next). -->

---

<!-- _class: dark -->

## What to Remember

- Removing needs the node **before**, so walk with two pointers.
- To reverse, **save the next node** before you turn a link around.
- Check four cases: middle, first, last, not found. Then try an **empty list**.
- A class that owns nodes needs the **rule of three**.

Next: nodes that can also look **backward**.

<!-- If time is short, move the copying slides to the day you introduce the first program. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
