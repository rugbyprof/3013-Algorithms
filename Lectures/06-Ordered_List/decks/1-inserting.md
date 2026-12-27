---
marp: true
theme: msu
size: 16:9
paginate: true
title: Keeping a list in order
description: Finding the right spot, handling the ends, and what it costs.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-ordered-list-dark.png)

<!-- _class: title -->

### ORDERED LISTS 1 OF 3

## Keeping a list in order

What if every item went straight to where it belongs?

<!-- First of three decks. It builds on the linked list lecture: students should know how to walk with p and prev, and how to insert after a node. The names come from data.txt, which the older program for this lecture reads. -->

---

## When is order worth keeping?

- A contact list, shown by **name**
- A calendar, shown by **time**
- High scores, shown from the **top**

You could sort when somebody asks. But if items arrive one at a time and people look between arrivals, it makes sense to **keep** it sorted.

> An ordered list never needs sorting, because it's never out of order.

<!-- Ask for other examples. The key question is how often you look compared with how often you add. We'll come back to it at the end of the next deck. -->

---

<!-- _class: dark -->

## The rule

**Every node is less than or equal to the node after it.**

- It's true for an empty list.
- If it's true **before** an insert, it has to be true **after**.

So the whole job is to find the one place where the new item keeps it true.

<!-- This is an invariant, something that's true before and after every operation. Binary search trees and heaps have one too. When you're not sure whether your code is right, ask whether it keeps the invariant. -->

---

<!-- _class: walk -->

## Find the spot

![p points to Abby. prev is null. Gerald is waiting.](../images/insert-0.svg)

Insert **Gerald**. We need the first name that comes **after** Gerald.

Is Gerald before Abby? No. Keep walking.

<!-- Names are compared letter by letter. In C++, < works on strings. Watch out for case: capital Z comes before lowercase a. -->

---

<!-- _class: walk -->

## Find the spot

![p points to Chuck. prev points to Abby. Gerald is waiting.](../images/insert-1.svg)

Before Chuck? No. `prev` follows one step behind.

<!-- Same two-pointer walk as removing from a linked list. -->

---

<!-- _class: walk -->

## Find the spot

![p points to Echo. prev points to Chuck. Gerald is waiting.](../images/insert-2.svg)

Before Echo? No.

<!-- G comes after E. -->

---

<!-- _class: walk -->

## Stop here

![p points to Raphael. prev points to Echo. Gerald is waiting.](../images/insert-3.svg)

Before Raphael? **Yes.** Gerald goes between `prev` and `p`.

<!-- This is where we stop. Notice that we never needed to look past Raphael, however long the list is. -->

---

<!-- _class: walk -->

## Link Gerald in

![Echo points to Gerald, and Gerald points to Raphael.](../images/insert-4.svg)

```cpp
n->next = p;
prev->next = n;
```

Finding the spot was O(n). Linking the node in was O(1).

<!-- Hook up the new node first, as always. Since p is still saved in a variable, either order would work here, but the habit is a good one. -->

---

<!-- _class: compact -->

## Four places it can land

| Where      | Example | What's different                   |
| ---------- | ------- | ---------------------------------- |
| Empty list | Anyone  | There's nothing to walk            |
| Front      | Aaron   | `prev` is null, and `head` changes |
| Middle     | Gerald  | Nothing                            |
| Back       | Zelda   | `p` is null, and `tail` changes    |

> Test all four, every time. The middle is the easy one.

<!-- Ask which ones the walk we just did would handle as written. Only the middle and the back. At the front, prev->next would crash. -->

---

<!-- _class: compact -->

## The code, with prev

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

It works. But there are two versions of the last step, because `head` isn't inside a node.

<!-- The condition reads: while there's a node, and the new name doesn't come before it. Try it on an empty list: p is null, so the loop doesn't run, and head = n. Good. -->

---

<!-- _class: dark -->

## Can we get rid of the special case?

We always change **a pointer**. It's either `head`, or some node's `next`.

So don't keep track of the node before. Keep track of **the pointer we might change**.

`Node **link` is a pointer **to a pointer**.

<!-- Another way is a dummy node, from the linked list lecture. This way doesn't need an extra node. It takes some getting used to, so go slowly. -->

---

<!-- _class: walk -->

## link starts at head

![link points to head, which points to Abby.](../images/link-0.svg)

```cpp
Node **link = &head;
```

Insert **Donnie**. `*link` is whatever `head` points to: Abby. Donnie comes after Abby, so move on.

<!-- link holds the address of the head variable. *link is the pointer stored there, and (*link)->data is the person in that node. -->

---

<!-- _class: walk -->

## Move to the next pointer

![link points to the link after Abby, which points to Chuck.](../images/link-1.svg)

```cpp
link = &(*link)->next;
```

Now `link` points to **Abby's `next` box**, and `*link` is Chuck. Donnie comes after Chuck too.

<!-- Read it from the inside out: *link is Abby's node, its next is a pointer, and & gives the address of that pointer. -->

---

<!-- _class: walk -->

## Stop

![link points to the link after Chuck, which points to Echo.](../images/link-2.svg)

`*link` is Echo. Donnie comes **before** Echo, so stop.

`link` is pointing at exactly the pointer we have to change.

<!-- Compare with prev: we'd have a pointer to Chuck's node. Here we have a pointer to Chuck's link. -->

---

<!-- _class: walk -->

## One line

![The link after Chuck now points to Donnie, and Donnie points to Echo.](../images/link-3.svg)

```cpp
*link = new Node{person, *link};
```

The new node gets the old link, and the link gets the new node. **One line, for every case.**

<!-- If link were still &head, this same line would change head. There's no if. The right side is worked out first, so the old value of *link goes into the new node before it's replaced. -->

---

<!-- _class: compact -->

## The whole thing

```cpp
void insert(const Person &person) {
    Node **link = &head;
    while (*link && !(person.name < (*link)->data.name))
        link = &(*link)->next;
    *link = new Node{person, *link};
}
```

Empty, front, middle, and back all work, with no `if`.

Either version is fine. Use the one you can **draw and explain**.

<!-- Walk through the empty list: *link is null, the loop doesn't run, and head gets a node whose next is null. A student who can explain the prev version is better off than one who copied this. -->

---

<!-- _class: walk -->

## What about two Chucks?

![Abby, Chuck 32, Chuck 40, Echo. The new Chuck goes after the old one.](../images/equal.svg)

`!(person.name < p->data.name)` keeps walking past **equal** names, so a new Chuck goes **after** the old one. People with the same name stay in the order they came.

That's called **stable**. What would `p->data.name < person.name` do instead?

<!-- It would stop at the first Chuck, and the new one would go in front. Both lists are sorted, so neither is wrong, but you should choose on purpose. Another choice is to refuse duplicates. Whichever you pick, test it. The older program breaks when the second one matches the first node, and the third deck shows why. -->

---

## Check the back first

Data often arrives **already in order**: dates, times, ID numbers. Then we'd walk the whole list every time, just to add at the end.

Keep a `tail`, and look there first:

```cpp
if (tail && !(person.name < tail->data.name))
    // goes at the back: O(1)
```

One extra comparison can save the whole walk.

<!-- The complete version is in ordered_list.hpp. It has to update tail when the new node is last, and also in remove. Forgetting to update tail in remove is a common bug. -->

---

<!-- _class: compact -->

## How much work is it?

Comparisons to insert 1,000 items, checking the back first:

| The items arrive | Comparisons |
| ---------------- | ----------: |
| Already in order |         999 |
| In reverse order |       1,998 |
| In random order  |     251,563 |

On average, a random item walks **half** of the list so far. That adds up to about **n² / 4**.

> The order your data arrives in can matter more than your code.

<!-- Counted by make compare, with a fixed random seed. 1,000 squared over 4 is 250,000, so the estimate is close. Reverse order is cheap because each new item goes at the front after one more comparison. Building a sorted list this way is insertion sort, which we study with the other O(n squared) sorts. -->

---

<!-- _class: dark -->

## What to Remember

- Keep the rule true: every node **≤** the next one.
- Stop at the first item that comes **after** the new one.
- Test **empty, front, middle, back**, and **equal**.
- Inserting is O(n), and building a list of random items is **O(n²)**.

Next: what do we **get** for all that work?

<!-- If time is short, skip the pointer to a pointer slides. Nothing later depends on them. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
