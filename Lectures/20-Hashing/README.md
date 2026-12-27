<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L20-Hashing
name: L20-Hashing
title: Hash tables
description: Finding a key in about one step, what to do about collisions, and what
  makes a good hash function.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# Hash tables

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

A hash table doesn't search for a key. It **computes** where the key should be, and goes straight there. On average, finding, inserting, and removing all take O(1). The price is that the keys aren't in any order, and that sometimes two keys want the same place.

## The slides

| Part | Topic | Slides | What moves |
| :---: | --- | --- | --- |
| 1 | [Hash tables](#1-hash-tables) | [HTML](./decks/1-hash-tables.html) · [PDF](./decks/1-hash-tables.pdf) · [source](./decks/1-hash-tables.md) | Five inserts and a search, with chaining |
| 2 | [Open addressing](#2-open-addressing) | [HTML](./decks/2-open-addressing.html) · [PDF](./decks/2-open-addressing.pdf) · [source](./decks/2-open-addressing.md) | The same five keys, with linear probing |
| 3 | [Hash functions](#3-hash-functions) | [HTML](./decks/3-hash-functions.html) · [PDF](./decks/3-hash-functions.pdf) · [source](./decks/3-hash-functions.md) | |

Step through an animation with the arrow keys, forward or back. **Gold** marks what's happening now. GitHub shows HTML files as code, so download those to run them, or use the PDFs.

You should already know arrays, [linked lists](../05-Linked_List/), and [Big O](../04-Big_O/). After this lesson you should be able to:

- draw a hash table after some inserts, with chaining or with open addressing
- explain what a collision is, and why you can't avoid them
- use the load factor to decide when a table should grow
- tell a good hash function from a bad one
- decide when a hash table is the wrong choice

---

## 1. Hash tables

A **hash function** turns a key into a number. That number, mod the size of the table, picks a **slot**.

![The key 13 goes into the hash function, 13 mod 5, which gives 3. So 13 is stored in slot 3 of an array.](./images/idea.svg)

### Collisions

![11, 13, and 19 are in slots 1, 3, and 4. 18 mod 5 is 3 as well, and slot 3 is taken.](./images/collide.svg)

When two keys want the same slot, that's a **collision**. They come sooner than you'd think. With 365 days in a year, it takes only 23 people to have a 51% chance that two share a birthday. With 1,000 slots, it takes only 38 random keys.

![The chance passes one half at 23 people, and is above 99 percent at 60.](./images/birthday.svg)

### Chaining

Each slot holds a linked list of the keys that landed there. Here are 12, 10, 13, 19, and 28 in 9 slots:

![Slot 1 has a list with 10, 19, and 28. Slot 3 has 12, and slot 4 has 13.](./images/chain-find.svg)

To find 28, go to slot 1 and compare with 10, 19, and 28. The other lists don't matter.

```cpp
bool contains(int key) {
    int slot = key % table.size();
    for (Node *n = table[slot]; n; n = n->next)
        if (n->key == key) return true;
    return false;
}
```

You have to compare the key. The right slot doesn't mean it's the right key. Also watch out for negative keys: in C++, `-7 % 5` is −2. [chain_table.hpp](./examples/chain_table.hpp) handles that.

### Load factor

> **α** = number of keys ÷ number of slots

If the keys are spread out evenly, α is the average length of a list, and a search takes about 1 + α steps. Keep α small, and that's O(1).

When α gets too big, make a bigger table and **hash every key again**. You can't just copy the lists, because key mod m changes when m does.

![With 5 slots, 31 makes six keys. With 11 slots, almost every key is in a different place, and no slot has more than one.](./images/grow.svg)

That one insert is O(n). But if the size about doubles each time, all of the moving adds up to fewer than about 2n steps, so an insert is still O(1) on average.

| | Average | Worst |
| --- | --- | --- |
| Find | O(1) | O(n) |
| Insert | O(1) | O(n) |
| Remove | O(1) | O(n) |

The worst case is when every key lands in the same slot.

---

## 2. Open addressing

There are no lists. Every key is in the array itself. If a slot is taken, try others in a fixed order, called a **probe sequence**. A search follows the same order, and stops when it finds the key or an **empty slot**.

> The names are confusing. Open **addressing** is also called closed hashing, and chaining is also called open hashing.

### Linear probing

Try the next slot, then the next: (h(k) + i) mod m. Here 28 starts at slot 1 and ends up in slot 5.

![28 mod 9 is 1. Slots tried: 1, 2, 3, 4, 5.](./images/lin-5.svg)

It's simple and quick in memory, but full slots bunch up. That's called **primary clustering**. The bigger a cluster is, the more likely it is to grow.

![Slots 1 to 5 are full. A new key that starts at any slot from 1 to 6 ends up in slot 6.](./images/cluster.svg)

### Removing

If you just empty a slot, searches will stop there too soon. So leave a marker that says "removed". Searches go past it, and inserts can use the slot again.

![Above, slot 2 is just emptied, so a search for 28 stops there. Below, slot 2 is marked as removed, so the search goes on to slot 5.](./images/rem.svg)

### Other ways to probe

| | Slot number i | Watch out for |
| --- | --- | --- |
| Linear | (h(k) + i) mod m | Primary clustering |
| Quadratic | (h(k) + i²) mod m | Keys with the same start still follow each other. It might not find a free slot if the table is half full or more, even when m is prime |
| Double hashing | (h₁(k) + i · h₂(k)) mod m | h₂ must never be 0, and m should be prime |

These four keys all start at slot 4. The arrows show where 48 went. For double hashing, h₂(k) = 7 − (k mod 7).

![The hops for 48: linear 4, 5, 6, 7. Quadratic 4, 5, 8, 2. Double 4, 5.](./images/three.svg)

### Don't let it get too full

![For a key that is not there, linear probing checks 2.5 slots at 50 percent full, 9 at 75, and 48 at 90. Double hashing checks 2, 5, and 11.](./images/load.svg)

The lines are theory, and the dots are from [compare.cpp](./examples/compare.cpp). With linear probing, grow at about 50% full.

### Which one should you use?

| | Chaining | Open addressing |
| --- | --- | --- |
| Extra memory | A link for each key | Empty slots |
| Load factor | Can pass 1, and slows down gently | Must stay well under 1 |
| Removing | Easy | Needs markers |
| In memory | Jumps from node to node | Neighbors, so it's quick |
| Used by | C++ `unordered_map`, Java `HashMap` | Python `dict`, Rust `HashMap` |

A million random keys, on one Mac. Yours will be different.

| | Per insert | Per lookup |
| --- | ---: | ---: |
| `std::set`, a red-black tree | 290 ns | 178 ns |
| `std::unordered_set` | 57 ns | 11 ns |
| Our chaining table | 37 ns | 6 ns |
| Our linear probing table | 34 ns | 6 ns |

### When not to use a hash table

It can't quickly give you the smallest key, the keys between two values, or the keys in order. Use a [search tree](../17-Red_Black_Trees/) for those. For everything that starts with some letters, use a [trie](../18-Tries/).

In C++, `map` and `set` are trees. `unordered_map` and `unordered_set` are hash tables.

---

## 3. Hash functions

A good hash function is:

1. **Repeatable**: the same key always gives the same number.
2. **Even**: every slot is about as likely as any other.
3. **Quick**: it runs on every insert and every search.
4. **Based on the whole key**: similar keys should end up far apart.

### Division: h(k) = k mod m

The table size matters a lot. Real keys often have patterns.

![The keys 8 to 80, counting by 8. With 16 slots they all land in slots 0 and 8. With 17 slots, each one has its own slot.](./images/patterns.svg)

If m is a power of 2, mod keeps only the last bits of the key:

![24, 40, 56, and 72 are different numbers, but their last four bits are all 1000. So they all go in slot 8.](./images/bits.svg)

So with plain mod, use a **prime** size that isn't close to a power of 2. See [poor_hash_function.md](./poor_hash_function.md) for a program that shows this.

### Multiplication: h(k) = ⌊m · (kA mod 1)⌋

Multiply by a fraction A, and keep only the part after the decimal point. Knuth suggested A ≈ 0.618034. For k = 7 and m = 19, 7A is 4.326238, and 19 × 0.326238 is 6.198, so the slot is 6. Here m can be a power of 2.

### Strings

Adding up the letters is a bad idea. LISTEN and SILENT get the same number, and even long words give small sums. The position of each letter has to count:

```cpp
unsigned h = 0;
for (unsigned char c : word) h = h * 31 + c;
```

For CAT, that's 67, then 67 × 31 + 65 = 2,142, then 2,142 × 31 + 84 = 66,486. When the number gets too big, an unsigned int wraps around, which is fine.

Better functions also have **avalanche**: a small change to the key flips about half of the bits.

![CAT and CAR with two hash functions. With the polynomial only one bit differs. With one-at-a-time, 16 of the 32 bits do.](./images/avalanche.svg)

### A race

133,681 words in 262,147 slots, from [functions.cpp](./examples/functions.cpp). "Bits that change" is the average when you flip one bit of a word.

| | Slots used | Longest list | Bits that change, of 32 |
| --- | ---: | ---: | ---: |
| XOR the letters | 128 | 2,055 | 1.0 |
| Add the letters | 1,445 | 444 | 2.0 |
| ELF | 102,140 | 7 | 1.9 |
| Polynomial, 31 | 104,722 | 7 | 9.9 |
| FNV-1a | 104,971 | 6 | 13.9 |
| One-at-a-time | 104,820 | 7 | 16.1 |

A perfectly random function would use about 104,700 slots. The table size is prime here, which hides ELF's weak spot. With 262,144 slots, a power of 2, ELF uses only 70,551 of them, and the others are about as good as before.

### Cryptographic hashes

SHA-256 and others like it have a different job. You can't work backward from the hash, and nobody should be able to find two inputs with the same one. They're used for checking files and downloads, and for signatures. Older ones, such as MD5 and SHA-1, aren't safe for that anymore.

Passwords need something slow, with a random salt, such as Argon2 or bcrypt. And hash tables don't need any of this: these functions take much longer.

### Choosing keys to cause collisions

If people know your hash function, they can send keys that all land in one slot, and every operation becomes O(n). So many languages mix in a random number that's picked when the program starts.

---

## Run the code

You need a C++17 compiler and `make`.

```bash
cd examples
make demo        # the tables from the slides
make functions   # how well different hash functions spread out a dictionary
make test        # random changes, compared with std::set
make compare     # slots checked and time, as a table fills up
```

`make functions` uses the dictionary in the [trie lecture](../18-Tries/), so keep that folder where it is.

---

## Practice

For questions 1 to 5, use 7 slots and h(k) = k mod 7. Insert `9, 16, 4, 23, 11, 5`, in that order.

1. Draw the table with chaining. What's the load factor?
2. With chaining, how many compares does it take to find 23? To find out that 30 isn't there?
3. Draw the table with linear probing.
4. With linear probing, how many slots do you check to find out that 30 isn't there?
5. With linear probing, remove 4. How many slots do you check to find 23 now?
6. With 9 slots and double hashing, a key starts at slot 1 and its step is 3. Which slots does it try? What's the problem?
7. Your keys are 10, 20, 30, up to 1,000, and you use plain mod. Which size is best: 100, 128, or 127?
8. Someone writes `return rand() % m;` as a hash function. What's wrong with it?

<details>
<summary>Answers</summary>

1. Slot 2 has 9, 16, 23. Slot 4 has 4, 11. Slot 5 has 5. The load factor is 6/7, about 0.86.
2. Three for each. 30 is also in slot 2, so you compare with all of that list.
3. From slot 0: `5, empty, 9, 16, 4, 23, 11`.
4. **7.** It starts at slot 2, and the only empty slot is 1, so it goes all the way around.
5. **4**: slots 2 and 3, the marker in slot 4, and then slot 5.
6. Only 1, 4, and 7, over and over. The other six slots are never tried, even if they're empty. With a prime size, any step reaches every slot.
7. **127.** With 100, only 10 slots are used. With 128, at most 64 are. With 127, every key has its own slot.
8. It isn't repeatable. You'd never find the key again.

</details>

For more, there's a [homework from Spring 2025](./homework.md).

### Try it in code

1. Turn `ChainTable` into a map from strings to ints, and count the words in a text file.
2. In `test.cpp`, change `erase` in `ProbeTable` to use `Empty` instead of `Removed`. How soon does the test notice?
3. Add another function from [hash_functions.md](./hash_functions.md) to `functions.cpp`, and see how it does.
4. Change the size in `functions.cpp` from 262147 to 262144, a power of 2. Which function gets much worse? Why?

---

## What's in this folder

| Item | What it is |
| --- | --- |
| [decks/](./decks/) | The three slide decks, with speaker notes |
| [examples/chain_table.hpp](./examples/chain_table.hpp) | A hash table with chaining |
| [examples/probe_table.hpp](./examples/probe_table.hpp) | A hash table with linear, quadratic, or double probing |
| [examples/demo.cpp](./examples/demo.cpp) | Prints the tables from the slides |
| [examples/functions.cpp](./examples/functions.cpp) | Compares six hash functions |
| [examples/test.cpp](./examples/test.cpp) | 1.5 million random changes, compared with `std::set` |
| [examples/compare.cpp](./examples/compare.cpp) | Measures slots checked, and time |
| [images/](./images/) | Figures, generated by [tools/figures.mjs](./tools/figures.mjs) |
| [Hashing_Feb_16_2021.pptx](./Hashing_Feb_16_2021.pptx) | The earlier PowerPoint slides |
| [hash_functions.md](./hash_functions.md) ([PDF](./hash_functions.pdf)) | Many hash functions, with code |
| [poor_hash_function.md](./poor_hash_function.md) | What goes wrong with a bad table size |
| [contemporary_functions.md](./contemporary_functions.md) | FNV-1a, MurmurHash3, and CityHash |
| [crc.md](./crc.md) | The CRC variant, one step at a time |
| [bitwise_operations.md](./bitwise_operations.md) | A review of `&`, `\|`, `^`, `~`, and shifts |
| [visualization_ideas.md](./visualization_ideas.md) | Project ideas for drawing hash tables |
| [homework.md](./homework.md) | The homework from Spring 2025 |
| [temp.md](./temp.md) | A LaTeX draft of some of these notes |
| [original.md](./original.md) | The earlier version of this page, an outline |

### Rebuilding the slides

```bash
npm ci
npm run figures     # only if you change a figure
npm run build       # writes the HTML and PDF for all three decks
```
