---
marp: true
theme: msu
size: 16:9
paginate: true
title: What each operation costs
description: Inserting and removing in an array and a linked list, one step at a time.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-list-vs-array-dark.png)

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### ARRAYS AND LISTS 2 OF 3

## What each operation costs

How much work does it take to change one item?

<!-- Second of three decks. Every insert and remove is animated, so step through with the arrow keys. make steps runs the same examples in C++. -->

---

## Two words for cost

**O(1), constant:** the work stays the same however many items there are.

**O(n), linear:** twice as many items means about twice as much work.

| | Array | Linked list |
| --- | --- | --- |
| Get item i | **O(1)** | O(n) |
| Search an unsorted collection | O(n) | O(n) |

> Now let's change something.

<!-- The next lecture defines Big O properly, and this is enough for today. n is the number of items. Searching is O(n) for both because you may have to look at everything. If the array is sorted, binary search does much better, and a list can't use it well because it can't jump to the middle. -->

---

<!-- _class: walk -->

## Insert into an array

![Array: 5, 8, 2, 9, 4, empty.](../images/insert-array-0.svg)

Put **7** at index 1. There's one empty slot, at the end.

The items have to stay side by side, so something has to move. **Which item moves first?**

<!-- Take answers. The usual first guess is the 8. If we copy the 8 to index 2, we've overwritten the 2. So we start at the other end. -->

---

<!-- _class: walk -->

## Shift to make room

![Array: 5, 8, 2, 9, 4, 4.](../images/insert-array-1.svg)

Start at the **end**. Copy the 4 over. **1 shift.**

<!-- The old 4 is still at index 4 until we overwrite it. Copying doesn't erase. -->

---

<!-- _class: walk -->

## Shift to make room

![Array: 5, 8, 2, 9, 9, 4.](../images/insert-array-2.svg)

Then the 9. **2 shifts.**

<!-- Same step, one place to the left. -->

---

<!-- _class: walk -->

## Shift to make room

![Array: 5, 8, 2, 2, 9, 4.](../images/insert-array-3.svg)

Then the 2. **3 shifts.**

<!-- Ask how many more. -->

---

<!-- _class: walk -->

## Shift to make room

![Array: 5, 8, 8, 2, 9, 4.](../images/insert-array-4.svg)

Then the 8. Index 1 is free to use. **4 shifts.**

<!-- The last shift. There are two 8s right now, and the one at index 1 is about to be overwritten. -->

---

<!-- _class: walk -->

## Write the new item

![Array: 5, 7, 8, 2, 9, 4.](../images/insert-array-5.svg)

```cpp
for (int j = size; j > i; j--)   // start at the END
    a[j] = a[j - 1];
a[i] = value;
size++;
```

It took **4 shifts** to add one item. What's the best place to insert? The worst?

<!-- Best is the end, with no shifts. Worst is the front, where everything moves. Before this code runs, you have to check that there's room, or it writes past the end of the array. The worksheet asks for a formula in terms of n and i, so let them find it. -->

---

<!-- _class: walk -->

## Remove from an array

![Array: 5, 8, 2, 9, 4.](../images/remove-array-0.svg)

Remove the **8**. We can't leave a gap, so items shift the other way.

**Which one moves first this time?**

<!-- This time it's the one next to the gap. Starting from the end would overwrite the 9 with the 4. Ask why we can't leave a gap: size would no longer tell us which slots are in use, and the address formula would find the wrong items. -->

---

<!-- _class: walk -->

## Shift to close the gap

![Array: 5, 2, 2, 9, 4.](../images/remove-array-1.svg)

Start at the **gap**. The 2 moves over the 8. **1 shift.**

<!-- The 8 is gone now. -->

---

<!-- _class: walk -->

## Shift to close the gap

![Array: 5, 2, 9, 9, 4.](../images/remove-array-2.svg)

Then the 9. **2 shifts.**

<!-- Same step, one place to the right. -->

---

<!-- _class: walk -->

## Shift to close the gap

![Array: 5, 2, 9, 4, 4.](../images/remove-array-3.svg)

Then the 4. **3 shifts.**

<!-- There are two 4s. The second one is about to be outside the array. -->

---

<!-- _class: walk -->

## Make it one smaller

![Array: 5, 2, 9, 4, empty.](../images/remove-array-4.svg)

```cpp
for (int j = i; j < size - 1; j++)   // start at the GAP
    a[j] = a[j + 1];
size--;
```

If the order doesn't matter, there's a shortcut: copy the **last** item into the gap. No shifting.

<!-- We don't erase the last slot. Making size smaller is enough. The shortcut is often called swap and pop, and it's O(1). Ask for a case where it would be wrong: anything sorted, or a list of people waiting in line. -->

---

<!-- _class: dark -->

## Now a linked list

Nothing has to be side by side, so nothing has to shift.

To insert or remove, we change **a link or two**.

The hard part is changing them **in the right order**.

<!-- Ask them to draw a four-node list on paper and keep up with the next few slides. -->

---

<!-- _class: walk -->

## Insert 7 after 5

![prev points to 5. The list is 5, 8, 2, 9.](../images/insert-list-0.svg)

We already have `prev`, a pointer to the node holding 5.

Two links have to change. Which one goes first?

<!-- Take a vote. We'll do it the right way first, and then look at the wrong way. -->

---

<!-- _class: walk -->

## 1. Make the node

![A new node holds 7. It is not connected.](../images/insert-list-1.svg)

```cpp
Node *n = new Node{7, nullptr};
```

It can be anywhere in memory. The list hasn't changed yet.

<!-- The list is still correct: 5, 8, 2, 9. -->

---

<!-- _class: walk -->

## 2. Hook up the new node

![7 now points to 8. So does 5.](../images/insert-list-2.svg)

```cpp
n->next = prev->next;
```

Both 5 and 7 point to 8. The list still works.

<!-- Read it out loud: the new node's next becomes whatever came after prev. Walking from the head still gives 5, 8, 2, 9. -->

---

<!-- _class: walk -->

## 3. Change the old link

![5 points to 7, and 7 points to 8.](../images/insert-list-3.svg)

```cpp
prev->next = n;
```

**Done.** Two links changed and nothing moved. It would be the same for a list of a million: **O(1)**.

<!-- Compare with 4 shifts in the array. Does this work if prev is the last node? Yes. prev->next is null, so the new node gets null, which is right. -->

---

<!-- _class: walk -->

## In the wrong order

![5 points to 7, and 7 points to itself. Nothing points to 8.](../images/insert-list-bad.svg)

```cpp
prev->next = n;           // we just lost the only pointer to 8
n->next = prev->next;     // so this makes 7 point to itself
```

> Hook up the new node **before** you change the old link.

<!-- The rest of the list has leaked, and walking the list goes 5, 7, 7, 7 forever. This is one of the most common linked list bugs, and it compiles without a warning. When students get an infinite loop printing a list, this is the first thing to check. -->

---

<!-- _class: walk -->

## Remove the node after 5

![prev points to 5 and old points to 8.](../images/remove-list-0.svg)

```cpp
Node *old = prev->next;
```

Remember the node we're removing. We'll need it in a moment.

<!-- Ask why we have prev and not a pointer to the 8 itself. In a singly linked list, the link we have to change is in the node before it, and we can't go backward. -->

---

<!-- _class: walk -->

## Go around it

![5 now points to 2. 8 still points to 2.](../images/remove-list-1.svg)

```cpp
prev->next = old->next;
```

The list is already 5, 2, 9. The 8 is out of the list, but it's **still in memory**.

<!-- If we stopped here, the program would seem to work, and it would leak a node every time. -->

---

<!-- _class: walk -->

## Now delete it

![The node is given back. The list is 5, 2, 9.](../images/remove-list-2.svg)

```cpp
delete old;
```

**Done.** One link changed: **O(1)**.

> Take everything you need out of a node before you delete it.

<!-- If you delete first, old->next reads memory that has already been given back. That's the use after delete bug from the last lecture. -->

---

<!-- _class: walk -->

## Add at the front

![7 points to 5. head still points to 5.](../images/front-0.svg)

```cpp
Node *n = new Node{7, head};
```

The new node points to the old first node.

<!-- Same rule: hook up the new node first. -->

---

<!-- _class: walk -->

## Add at the front

![head now points to 7.](../images/front-1.svg)

```cpp
head = n;
```

There's no walking, so it's always **O(1)**. In an array, adding at the front shifts **every** item.

<!-- This also works when the list is empty, because head is null and the new node gets null. If you write this as a function, head has to be passed by reference. -->

---

<!-- _class: walk -->

## Add at the back

![2 points to 7. tail still points to 2.](../images/tail-0.svg)

With only `head`, we'd have to walk to the end first. So keep a **`tail`** pointer too.

```cpp
tail->next = n;
```

<!-- An empty list is a special case, since tail is null and there's no last node. Both head and tail have to point to the new node. -->

---

<!-- _class: walk -->

## Add at the back

![tail now points to 7.](../images/tail-1.svg)

```cpp
tail = n;
```

Now adding at the back is **O(1)** as well.

Could we **remove** from the back just as easily? Try it on paper.

<!-- Leave this one open, because the worksheet asks about it. A hint if they're stuck: after removing the 7, where should tail point, and how would you get there? -->

---

## The catch: finding the spot

Inserting took O(1) because we **already had** `prev`. If we don't:

| Insert in the middle | Array | Linked list |
| --- | --- | --- |
| Find the spot | O(1) by index | **O(n)** to walk there |
| Make the change | **O(n)** to shift | O(1) |
| Total | O(n) | O(n) |

> "Lists are fast at inserting" is only true when you're already there.

<!-- This is the most important slide in the deck. Many notes, including the older version of these, say insertion in a list is simply fast. The table assumes you know the index. If you're looking for a value instead, finding it is O(n) for both, unless the array is sorted. -->

---

## When are you already there?

- At the **front**, or at the **back** with a tail pointer
- When you're **walking the list anyway**, such as removing every item that fails a test
- When you **saved a pointer** to the node earlier

If none of those fit your problem, a list probably won't be faster.

<!-- Removing every negative number while walking once through a list is O(n) in total. For an array, removing them one at a time by shifting could be O(n squared), although copying the ones you want to keep is O(n). A saved pointer is how a cache of recently used items works: a hash table stores pointers to the nodes of a doubly linked list. -->

---

## Your turn

The list is `head -> 3 -> 6 -> 1 -> null`. Draw it after each line.

```cpp
Node *p = head->next;
p->next = new Node{4, p->next};
head = new Node{9, head};
p = p->next;
p->next = nullptr;
```

What went wrong on the last line?

<!-- Line 1: no change, and p points to 6. Line 2: 3, 6, 4, 1. Line 3: 9, 3, 6, 4, 1. Line 4: p points to 4. Line 5: 9, 3, 6, 4. The node holding 1 has leaked, because nothing points to it any more. -->

---

<!-- _class: dark -->

## What to Remember

- Arrays **shift**. Inserting starts at the end, and removing starts at the gap.
- Lists **relink**. Hook up the new node first, and save a node before you delete it.
- Changing a list is O(1), but **finding the spot** is O(n).

Next: arrays that **grow**, and how to **choose**.

<!-- The worksheet for this week covers these two decks. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
