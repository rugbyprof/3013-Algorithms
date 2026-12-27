---
marp: true
theme: msu
size: 16:9
paginate: true
title: Hash tables
description: Go straight to the right place, instead of searching for it.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-hashing-dark.png)

<!-- _class: title -->

### HASHING 1 OF 3

## Hash tables

What if you could find any key in about one step?

<!-- First of three decks. The schedule gives hash tables one day, Monday, April 5. This deck and the second one are the core. The third is about the hash functions themselves, and can be shortened. It uses the examples from the 2021 PowerPoint. -->

---

## Can we beat log n?

Finding one key out of a million:

| | Steps |
| --- | ---: |
| Unsorted list | up to 1,000,000 |
| Binary search, or a balanced tree | about 20 |
| An array, if you know the **index** | **1** |

So: can the key itself **tell us** the index?

<!-- Trees compare the key with other keys. An array doesn't compare anything, it computes an address. That's what we want to copy. -->

---

## First try: use the key as the index

Student IDs have 9 digits. Make an array with a billion slots, and put student `123456789` at index 123,456,789.

- Finding a student takes **one step**.
- But 30 students use 30 slots, and **999,999,970** are empty.

We want a small array, and a way to turn any key into a small index.

<!-- This is called direct access, or direct addressing. It's great when the keys are small, such as days of the year or letters. The counting sort in the sorting lecture used the same idea. -->

---

<!-- _class: walk -->

## A hash function picks the slot

![The key 13 goes into the hash function, 13 mod 5, which gives 3. So 13 is stored in slot 3 of an array.](../images/idea.svg)

A **hash function** turns a key into a number. **mod** the table size turns that into a slot.

<!-- The same key always has to give the same slot, or we'd never find it again. For now our hash function is just key mod m, where m is the number of slots. The third deck has better ones. -->

---

<!-- _class: walk -->

## Two keys, one slot

![11, 13, and 19 are in slots 1, 3, and 4. 18 mod 5 is 3 as well, and slot 3 is taken.](../images/collide.svg)

This is a **collision**. Different keys, same slot. We can't just write over 13.

<!-- From the PowerPoint. Ask for ideas before going on. They usually come up with both answers: keep a list there, or put it somewhere else. Those are chaining and open addressing. -->

---

<!-- _class: walk -->

## How likely is that?

![The chance passes one half at 23 people, and is above 99 percent at 60.](../images/birthday.svg)

23 people, 365 days, and there's a **51%** chance that two share a birthday. Collisions come early, even in a big table.

<!-- If the class has 23 or more, try it. With 1,000 slots, it takes only 38 random keys. So a bigger table doesn't get rid of collisions. You have to deal with them. -->

---

<!-- _class: dark -->

## Chaining

Each slot holds a **linked list** of all the keys that landed there.

- **Insert**: hash the key, and add it to that list.
- **Find**: hash the key, and search only that list.
- **Remove**: hash the key, and take it out of that list.

We need to check for duplicates, so adding at the end costs nothing extra.

<!-- If you don't check for duplicates, add at the front, and it's one step. The PowerPoint splits this into direct and separate chaining, depending on whether the first item is in the array. We use an array of links. -->

---

<!-- _class: split -->

## Insert 12

![The table after inserting 12.](../images/chain-1.svg)

12 mod 9 = **3**

<!-- A new example, from the PowerPoint: 9 slots. -->

---

<!-- _class: split -->

## Insert 10

![The table after inserting 10.](../images/chain-2.svg)

10 mod 9 = **1**

<!-- Ask for the slot before you show it. -->

---

<!-- _class: split -->

## Insert 13

![The table after inserting 13.](../images/chain-3.svg)

13 mod 9 = **4**

<!-- No collisions so far. -->

---

<!-- _class: split -->

## Insert 19

![The table after inserting 19.](../images/chain-4.svg)

19 mod 9 = **1**

A collision with 10. Add it to the list.

<!-- Nothing else in the table has to move. -->

---

<!-- _class: split -->

## Insert 28

![The table after inserting 28.](../images/chain-5.svg)

28 mod 9 = **1**

Another one. Three keys in one list.

<!-- 5 keys in 9 slots, and 6 slots are empty. That is normal, even with a good hash function. -->

---

<!-- _class: split -->

## Find 28

![The search goes through 10 and 19 before it gets to 28.](../images/chain-find.svg)

Go to slot 1. Compare with 10, 19, and 28.

Found, after **3** compares. We never looked at 12 or 13.

<!-- What about 37? Also slot 1, so three compares, and then the end of the list: not here. And 5? Slot 5 is empty, so no compares at all. -->

---

<!-- _class: compact -->

## In code

```cpp
struct Node { int key; Node *next; };
vector<Node *> table;

bool contains(int key) {
    int slot = key % table.size();
    for (Node *n = table[slot]; n; n = n->next)
        if (n->key == key) return true;
    return false;
}
```

You have to **compare the key**. The right slot doesn't mean it's the right key.

<!-- In C++, -7 % 5 is -2, which isn't a slot. And size() is unsigned, which makes negative keys even stranger. chain_table.hpp has a small function to handle that. To make a map instead of a set, store a value next to the key. -->

---

## How long are the lists?

> **Load factor**: α = number of keys ÷ number of slots

If the keys are spread out evenly, α is the **average length of a list**.

- 5 keys in 9 slots: α = 0.56
- 1,000 keys in 500 slots: α = 2
- 1,000 keys in 10 slots: α = 100. That's just ten long lists.

So a search takes about **1 + α** steps. Keep α small, and it's **O(1)**.

<!-- Alpha can be more than 1 with chaining. It's the average, not the longest. In a table that's 100% full, the average found key takes about 1.5 compares. The PowerPoint's example has 2,000 strings and 701 slots, so alpha is about 2.9. -->

---

<!-- _class: walk -->

## Too full? Get a bigger table

![With 5 slots, 31 makes six keys. With 11 slots, almost every key is in a different place, and no slot has more than one.](../images/grow.svg)

<!-- This is called rehashing. Ask why we can't just copy each list to the same slot number: 18 mod 5 is 3, but 18 mod 11 is 7. A search would look in slot 7. -->

---

## Isn't that slow?

Growing moves **every** key, so that one insert is O(n). But it doesn't happen often.

If the size about **doubles** each time, then after n inserts, all of the moving adds up to fewer than about **2n** steps.

So each insert is still **O(1) on average**. A `vector` does the same thing.

<!-- n/2 + n/4 + n/8 and so on is less than n, and the last grow adds at most n. This is amortized cost, as with vector. If a pause is a problem, reserve the space ahead of time: unordered_map has reserve. -->

---

## What it costs

| | Average | Worst |
| --- | --- | --- |
| Find | O(1) | O(n) |
| Insert | O(1) | O(n) |
| Remove | O(1) | O(n) |

The worst case is when **every key lands in the same slot**. Then a hash table is one linked list.

That's why the hash function matters.

<!-- Average means: with a good hash function, and a load factor that stays small. It isn't a promise. A red-black tree does promise log n. -->

---

## Your turn

Use **7** slots, key mod 7, and chaining. Insert **9, 16, 4, 23, 11, 5**.

1. Draw the table.
2. What's the load factor?
3. How many compares does it take to find 23? To find out that 30 isn't there?
4. The table grows to 17 slots. Where does 23 go?

<!-- 1. Slot 2: 9, 16, 23. Slot 4: 4, 11. Slot 5: 5. The rest are empty. 2. 6/7, about 0.86. 3. Three. And three for 30, because it's also in slot 2. 4. Slot 6. -->

---

<!-- _class: dark -->

## What to Remember

- A **hash function** turns a key into a slot.
- **Collisions** always happen. Chaining keeps a list in each slot.
- Keep the **load factor** small by growing, and hash every key again.
- Average **O(1)**, worst **O(n)**.

Next: what if we don't want any lists?

<!-- Quick check: why can't a hash table give you the smallest key quickly? Because the slots have nothing to do with the order. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
