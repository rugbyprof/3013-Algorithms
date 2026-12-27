---
marp: true
theme: msu
size: 16:9
paginate: true
title: Open addressing
description: If the slot is taken, try another one.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-hashing-dark.png)

<!-- _class: title -->

### HASHING 2 OF 3

## Open addressing

No lists and no links. Every key is in the array.

<!-- Second of three decks. It uses the same five keys as the chaining example, so students can compare. make demo prints the same tables. -->

---

## Every key in the array

With **open addressing**, a slot holds one key, or nothing.

If your slot is taken, follow a **probe sequence**: a list of other slots to try, always in the same order for the same key.

- **Insert**: go until you find an empty slot.
- **Find**: go until you find the key, **or an empty slot**.

Why can a search stop at an empty slot?

<!-- Because the key would have been put there. That only works if nobody empties a slot in the middle, and we'll come back to that. The load factor can't be more than 1 here. Watch the names: open addressing is also called closed hashing, and chaining is also called open hashing. -->

---

<!-- _class: dark -->

## Linear probing

Try the next slot, then the next, and go around at the end:

> slot = (h(k) + i) mod m, for i = 0, 1, 2, …

```cpp
int slot = key % m;
while (table[slot] is full)
    slot = (slot + 1) % m;
table[slot] = key;
```

<!-- The mod is what brings you back to slot 0 from the end. What if the table is full? Then this never stops. So always keep some empty slots. The real code also counts its tries. -->

---

<!-- _class: walk -->

## Insert 12

![The table after inserting 12, with the slots that were tried.](../images/lin-1.svg)

12 mod 9 = **3**. Empty.

<!-- The same keys and table size as in the first deck. -->

---

<!-- _class: walk -->

## Insert 10

![The table after inserting 10, with the slots that were tried.](../images/lin-2.svg)

10 mod 9 = **1**. Empty.

<!-- Let the class call out the slot. -->

---

<!-- _class: walk -->

## Insert 13

![The table after inserting 13, with the slots that were tried.](../images/lin-3.svg)

13 mod 9 = **4**. Empty.

<!-- Let the class call out the slot. -->

---

<!-- _class: walk -->

## Insert 19

![The table after inserting 19, with the slots that were tried.](../images/lin-4.svg)

19 mod 9 = **1**. Taken, so try **2**.

<!-- 19 is now in slot 2, although it hashes to 1. -->

---

<!-- _class: walk -->

## Insert 28

![The table after inserting 28, with the slots that were tried.](../images/lin-5.svg)

28 mod 9 = **1**. Taken. So are 2, 3, and 4. Slot **5** is empty.

<!-- 28 only collides with 10 and 19 by its hash. But 12 and 13 are in the way too. -->

---

<!-- _class: walk -->

## Find 37

![37 mod 9 is 1. The search checks slots 1 to 5, then finds slot 6 empty.](../images/lin-miss.svg)

37 mod 9 = 1. Check slots 1 to 5, then slot 6 is **empty**. So 37 isn't here.

<!-- Six slots checked. With chaining it was three compares. Finding out that something isn't there is the slow case here. -->

---

<!-- _class: walk -->

## Removing is tricky

![Above, slot 2 is just emptied, so a search for 28 stops there. Below, slot 2 is marked as removed, so the search goes on to slot 5.](../images/rem.svg)

<!-- Remove 19. If you just empty the slot, 28 is still in the table, but nobody can find it. So leave a marker, often called a tombstone. A search walks past it, and an insert can use it again. If there are too many markers, build the table again without them. -->

---

<!-- _class: walk -->

## Clusters

![Slots 1 to 5 are full. A new key that starts at any slot from 1 to 6 ends up in slot 6.](../images/cluster.svg)

Six of the nine slots lead to slot 6. So the cluster probably **grows**, and then it's even easier to hit.

<!-- This is primary clustering. Any key that touches the cluster has to walk to the end of it, and then makes it longer. The rich get richer. -->

---

<!-- _class: compact -->

## Other ways to probe

**Quadratic**: jump farther each time.

> (h(k) + i²) mod m

**Double hashing**: a second hash function picks the size of the step.

> (h₁(k) + i · h₂(k)) mod m

h₂ must **never be 0**. A common one is h₂(k) = R − (k mod R), where R is a prime smaller than m.

<!-- If the step is 0, you'd try the same slot forever. If m isn't prime, some steps miss most of the table: with 9 slots and a step of 6, you only ever see three slots. So use a prime m for both. With quadratic probing and a prime m, you're only sure to find a slot if the table is less than half full. -->

---

<!-- _class: walk -->

## Four keys that all start at slot 4

![The hops for 48: linear 4, 5, 6, 7. Quadratic 4, 5, 8, 2. Double 4, 5.](../images/three.svg)

15, 26, 37, 48 in 11 slots. The arrows show where **48** went. For double hashing, h₂(k) = 7 − (k mod 7).

<!-- With quadratic, the keys still follow each other: 48 tries every slot that 37 did. That's secondary clustering, and it's much milder. With double hashing each key has its own step: 26 steps by 2, 37 by 5, and 48 by 1. So they separate after the first collision. -->

---

<!-- _class: walk -->

## Don't let it get too full

![For a key that is not there, linear probing checks 2.5 slots at 50 percent full, 9 at 75, and 48 at 90. Double hashing checks 2, 5, and 11.](../images/load.svg)

The lines are theory, and the dots are from `make compare`.

<!-- For a key that's missing, linear probing takes about (1 + 1/(1 - alpha) squared)/2 checks, and double hashing about 1/(1 - alpha). The rules of thumb: grow at about 50% for linear probing, and 70% is common for better schemes. Python's dictionaries grow at two thirds. -->

---

<!-- _class: compact -->

## Chaining or open addressing?

|              | Chaining                            | Open addressing               |
| ------------ | ----------------------------------- | ----------------------------- |
| Extra memory | A link for each key                 | Empty slots                   |
| Load factor  | Can pass 1, slows down gently       | Must stay well under 1        |
| Removing     | Easy                                | Needs markers                 |
| In memory    | Jumps from node to node             | Neighbors, so it's quick      |
| Used by      | C++ `unordered_map`, Java `HashMap` | Python `dict`, Rust `HashMap` |

<!-- C++ doesn't say it must use chaining, but its rules make it hard to do anything else. Java turns a long list into a red-black tree. Linear probing looks worst on paper, but the next slot is right there in memory, so in practice it's often the fastest. -->

---

## A race

A million random keys, on one Mac:

|                              | Per insert | Per lookup |
| ---------------------------- | ---------: | ---------: |
| `std::set`, a red-black tree |     290 ns |     178 ns |
| `std::unordered_set`         |      57 ns |  **11 ns** |
| Our chaining table           |      37 ns |   **6 ns** |
| Our linear probing table     |      34 ns |   **6 ns** |

So why would anyone use a tree?

<!-- From make compare. Ours are faster because they only do ints, with the simplest hash function there is. Don't read too much into that. Answers: order, ranges, the smallest, the next one, and a promise about the worst case. -->

---

## When not to use one

A hash table can't help with:

- the **smallest** or **largest** key
- all of the keys **between** two values
- the keys **in order**
- everything that **starts with** some letters

Use a search tree for the first three, and a trie for the last one.

In C++, `map` and `set` are trees. `unordered_map` and `unordered_set` are hash tables.

<!-- The older PowerPoint asks about this: is the STL map a hash table? No, it's usually a red-black tree. The name unordered tells you what you give up. -->

---

## Your turn

Use **7** slots, key mod 7, and **linear probing**. Insert **9, 16, 4, 23, 11, 5**.

1. Draw the table.
2. How many slots do you check to find out that **30** isn't there?
3. Remove **4**. How many slots do you check to find **23** now?
4. With 9 slots and a step of 3, starting at slot 1, which slots would double hashing try?

<!-- 1. From slot 0: 5, empty, 9, 16, 4, 23, 11. 5 starts at slot 5, goes to 6, and then around to 0. 2. All 7: slots 2, 3, 4, 5, 6, 0, and 1, which is empty. 3. 4: slots 2, 3, the marker in 4, and 5. 4. Only 1, 4, and 7, over and over. That's why the size should be prime. -->

---

<!-- _class: dark -->

## What to Remember

- If a slot is taken, **probe** for another. A search stops at an **empty** slot.
- Linear probing makes **clusters**. Quadratic and double hashing spread out.
- To remove, leave a **marker**.
- Keep it **half empty**, or it gets slow quickly.

Next: what makes a **hash function** good?

<!-- If you only have one day, skip to the slide about table sizes in the next deck, and leave the rest for reading. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
