---
marp: true
theme: msu
size: 16:9
paginate: true
title: Doubly linked lists
description: Links in both directions, a dummy node, and a list of recently used items.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-linked-list-dark.png)

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### LINKED LISTS 2 OF 3

## Doubly linked lists

What does one more pointer in every node buy you?

<!-- Second of three decks. The textbook's DLList uses a dummy node, and so does this week's worksheet. make doubly runs the examples. -->

---

<!-- _class: walk -->

## Every node knows both neighbors

![3, 8, 5, 6. Each node points to the next one and the one before it.](../images/doubly.svg)

```cpp
struct Node {
    int data;
    Node *prev, *next;
};
```

For any node in the middle, `p->next->prev` is **`p`**, and so is `p->prev->next`.

<!-- Next is on top and prev is below in all of these pictures. That last sentence is a good check to run when you're debugging: walk the list and make sure it holds everywhere. -->

---

<!-- _class: compact -->

## What do you get for it?

|                               | Singly linked             | Doubly linked        |
| ----------------------------- | ------------------------- | -------------------- |
| Walk backward                 | No                        | **Yes**              |
| Remove a node you're holding  | Find the one before: O(n) | **O(1)**             |
| Remove the last node          | O(n), even with a tail    | **O(1)** with a tail |
| Pointers per node             | **1**                     | 2                    |
| Links to change for an insert | **2**                     | 4                    |

> The second row is the main reason to use one.

<!-- More pointers means more memory and more ways to get it wrong. There's a trick for singly linked lists: copy the next node's value into this one, and remove the next node instead. It fails on the last node, and it breaks any pointers to the node that was removed. -->

---

<!-- _class: dark -->

## Insert after a node

Put a new node `n` right after `w`. **Four** pointers change:

- two in the new node
- one in the neighbor on the left
- one in the neighbor on the right

Same rule as before: **hook up the new node first.**

<!-- Have them write the four lines before you go on. It's better to get it wrong on paper now than in a program later. -->

---

<!-- _class: walk -->

## Insert 5 after 8

![The list is 3, 8, 6. w points to 8. The new node holds 5.](../images/insert-0.svg)

```cpp
Node *n = new Node{5, nullptr, nullptr};
```

The list hasn't changed.

<!-- w points to the 8. -->

---

<!-- _class: walk -->

## 1 and 2: the new node

![5 points back to 8 and forward to 6.](../images/insert-1.svg)

```cpp
n->prev = w;
n->next = w->next;
```

The list is still 3, 8, 6 in both directions, so nothing can go wrong yet.

<!-- These two can go in either order, because they only change the new node. -->

---

<!-- _class: walk -->

## 3: the neighbor on the right

![6 now points back to 5.](../images/insert-2.svg)

```cpp
n->next->prev = n;
```

Read it out loud: the node after `n` should point back to `n`.

<!-- Right now, walking forward skips the 5 and walking backward finds it. That's why printing a doubly linked list both ways is such a good test. -->

---

<!-- _class: walk -->

## 4: the neighbor on the left

![8 now points forward to 5.](../images/insert-3.svg)

```cpp
w->next = n;
```

Never do this **before** step 2. Until `n->next` is set, `w->next` is our only way to reach the 6.

<!-- Strictly, w->next = n could go before line 3, because line 3 gets to the 6 through n->next. It just has to come after line 2. The worksheet has a version with the lines out of order, so make sure they understand why the order matters. -->

---

<!-- _class: walk -->

## Remove a node you are holding

![w points to 8, between 3 and 6.](../images/unlink-0.svg)

In a singly linked list, we'd have to walk from the head to find the node before `w`.

Here, `w` already knows both of its neighbors.

<!-- Ask them for the two lines before you show them. -->

---

<!-- _class: walk -->

## Two lines, no walking

![3 points forward to 6, and 6 points back to 3.](../images/unlink-1.svg)

```cpp
w->prev->next = w->next;
w->next->prev = w->prev;
delete w;
```

**O(1)**, wherever `w` is in the list.

But what if `w` is the first node, or the last?

<!-- Then w->prev or w->next is null, and following it crashes. With plain head and tail pointers this needs extra checks. The worksheet asks about those cases, so leave it as a question and go on to the fix. -->

---

<!-- _class: walk -->

## Get rid of the ends

![The dummy, 3, 8, and 6 form a circle. The dummy points forward to 3 and back to 6.](../images/dummy.svg)

Add one extra node that holds **no data**, and close the circle through it.

The first item is `dummy.next`, and the last is `dummy.prev`.

> Now every node has two neighbors, always. The special cases are gone.

<!-- The dummy is also called a sentinel. It isn't an item, so it doesn't count toward the size, and nobody outside the class knows it's there. Follow the circle both ways with them. -->

---

<!-- _class: walk -->

## Even when the list is empty

![Both of the dummy pointers point to the dummy.](../images/dummy-empty.svg)

```cpp
DoublyList() { dummy.prev = dummy.next = &dummy; }
bool empty() const { return dummy.next == &dummy; }
```

Inserting into an empty list is now the same as inserting anywhere else.

<!-- Try it: insert after the dummy with the four lines from before. n->next is the dummy, so line 3 sets the dummy's prev, and line 4 sets its next. It works with no if. Walk with for (p = dummy.next; p != &dummy; p = p->next). There's no null in this list at all. -->

---

<!-- _class: compact -->

## One function does it all

```cpp
Node *insertAfter(Node *w, const string &value);

Node *pushFront(const string &value) { return insertAfter(&dummy, value); }
Node *pushBack(const string &value)  { return insertAfter(dummy.prev, value); }
```

The front is just **after the dummy**. The back is just **after the last node**.

No `if` anywhere, so there's less to get wrong.

<!-- Compare it with the head and tail version, where pushBack has to check for an empty list. This is worth remembering for any data structure: sometimes it's better to change the structure than to handle a special case. -->

---

<!-- _class: dark -->

## Where is this useful?

Your phone shows the apps you've used, **most recent first**.

When you open one, it jumps to the front. When there's no room, the **oldest** one drops off.

> Keep it in a doubly linked list, and every step is O(1).

<!-- This is called an LRU list, for least recently used. Browsers, databases, and operating systems all use the idea to decide what to keep in memory. -->

---

<!-- _class: walk -->

## Recent apps

![mail, maps, news, chat.](../images/recent-0.svg)

There's room for four. The user opens **news**.

<!-- The dummy isn't drawn here, to keep the picture simple. The ends connect to it. -->

---

<!-- _class: walk -->

## Open news

![news is being taken out from between maps and chat.](../images/recent-1.svg)

```cpp
unlink(w);               // two lines
linkAfter(&dummy, w);    // four lines
```

We already have a pointer to the node, so there's no searching.

<!-- How do we get the pointer? In practice a hash table stores it, with the app's name as the key. That gives O(1) for both finding and moving. -->

---

<!-- _class: walk -->

## news is first

![news, mail, maps, chat.](../images/recent-2.svg)

It's the **same node**. Nothing was copied, created, or deleted. Six pointers changed.

<!-- In an array, mail and maps would each have to shift. With four items nobody would notice. With a hundred thousand they would. -->

---

<!-- _class: walk -->

## Open chess

![chess, news, mail, maps. chat has been dropped.](../images/recent-3.svg)

The user opens **chess**, which isn't in the list. Remove the last node, `dummy.prev`, and add the new one at the front.

<!-- Both ends are O(1). A singly linked list couldn't drop the last node without walking to the one before it. -->

---

<!-- _class: compact -->

## In the C++ library

```cpp
#include <list>

list<string> recent = {"mail", "maps", "news", "chat"};
auto w = find(recent.begin(), recent.end(), "news");
recent.splice(recent.begin(), recent, w);      // move it to the front
```

`std::list` is doubly linked. An **iterator** acts like a pointer to a node.

`splice` relinks nodes without copying them. And unlike a `vector`, inserting never makes your other iterators invalid.

<!-- find needs the algorithm header, and it's O(n). The splice is O(1). std::forward_list is the singly linked one, and that's why it has insert_after and no insert or push_back. -->

---

## Check yourself

1. In a list with a dummy, what is `dummy.next->prev`?
2. The list is 4, 7, 1 and `w` points to 7. After `w->prev->next = w->next;` **only**, what do you see going forward? Going backward?
3. An `unlink` followed by a `linkAfter` changes how many pointers in the list's nodes, at most?

<!-- 1. The dummy itself, whether or not the list is empty. 2. Forward: 4, 1. Backward: 1, 7, 4. The two directions disagree, which is exactly what half-finished updates look like. 3. Six: two to unlink, four to link. -->

---

<!-- _class: dark -->

## What to Remember

- Inserting changes **four** links. Hook up the new node first.
- If you're holding a node, you can remove it in **O(1)**.
- A **dummy node** gets rid of the special cases.
- Test by printing the list **both ways**.

Next: lists that have **no end** at all.

<!-- The worksheet uses the textbook's DLList, which works the same way as this one. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
