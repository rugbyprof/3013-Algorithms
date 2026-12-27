---
marp: true
theme: msu
size: 16:9
paginate: true
title: Hash functions
description: Mix the key up, the same way every time.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-hashing-dark.png)

<!-- _class: title -->

### HASHING 3 OF 3

## Hash functions

A hash table is only as good as its hash function.

<!-- Last of three decks. The notes in handouts/hash-functions.md have many more functions. This deck picks a few, and measures them on a real dictionary with make functions. If time is short, do the first four slides and the race between functions. -->

---

<!-- _class: dark -->

## What makes one good?

1. **Repeatable**: the same key always gives the same number.
2. **Even**: every slot is about as likely as any other.
3. **Quick**: it runs on every insert and every search.
4. **Uses the whole key**: similar keys should end up far apart.

What's wrong with "the last four digits of the student ID"? And "the first letter of the name"?

<!-- The PowerPoint uses the last four digits of a social security number. It's quick, and the last digits are fairly even, but it gives at most 10,000 different values. The first letter gives 26, and there are a lot more names with S than with X. -->

---

<!-- _class: walk -->

## The table size matters

![The keys 8 to 80, counting by 8. With 16 slots they all land in slots 0 and 8. With 17 slots, each one has its own slot.](../images/patterns.svg)

Keys often have patterns: every 8th address, prices that end in 0. A **prime** size breaks up most patterns.

<!-- 16 slots and keys that are multiples of 8: they share the factor 8, so only 16/8 = 2 slots are ever used. A prime shares no factors, unless the keys are multiples of the prime itself. -->

---

<!-- _class: walk -->

## What's happening with 16

![24, 40, 56, and 72 are different numbers, but their last four bits are all 1000. So they all go in slot 8.](../images/bits.svg)

If m is a power of 2, mod keeps only the **last bits** of the key, and ignores the rest.

<!-- k mod 16 is the same as k & 15. That's why it's fast, and why some libraries use it, but then the hash function has to mix the high bits into the low ones first. poor_hash_function.md has a program that shows this. -->

---

<!-- _class: compact -->

## The multiplication method

Multiply by a fraction **A**, and keep only what's after the decimal point:

> h(k) = ⌊m · (kA mod 1)⌋,  with A ≈ 0.618034

For k = 7 and m = 19:

- 7 × 0.618034 = 4.326**238**
- 19 × 0.326238 = 6.198…
- Slot **6**

Every digit of the key affects the answer, so m can be a power of 2.

<!-- The example is from the PowerPoint. A is (sqrt 5 - 1)/2, which Knuth suggested. It isn't magic: with 1,000 multiples of 8 and 1,024 slots, it uses 444 slots, where plain mod uses 128. With 1,021 slots, plain mod uses 1,000. In hash_functions.md, the text under Division describes multiplication, and the other way around. -->

---

## Strings: just add the letters?

```cpp
unsigned h = 0;
for (unsigned char c : word) h += c;
```

- **LISTEN** and **SILENT** give the same number. So does any other anagram.
- A long word adds up to maybe 2,000. If you have a million slots, almost all of them stay **empty**.

We need the **position** of each letter to count.

<!-- The PowerPoint adds Jones: 74 + 111 + 110 + 101 + 115 = 511. XOR is even worse: with normal letters, it can't be more than 127. Use unsigned char, because a plain char can be negative, for letters with accents. -->

---

<!-- _class: compact -->

## A polynomial

Multiply by a constant before you add each letter:

```cpp
unsigned h = 0;
for (unsigned char c : word) h = h * 31 + c;
```

| CAT    |                            h |
| ------ | ---------------------------: |
| C = 67 |                           67 |
| A = 65 |         67 × 31 + 65 = 2,142 |
| T = 84 | 2,142 × 31 + 84 = **66,486** |

That's C · 31² + A · 31 + T. Java uses this one for strings.

<!-- The loop is Horner's rule. When it gets too big, an unsigned int just wraps around, which is fine and well defined. A signed int isn't, in C++. An odd number is important: multiplying by an even one pushes bits off the top until the first letters don't count. -->

---

<!-- _class: walk -->

## Change one letter

![CAT and CAR with two hash functions. With the polynomial only the last bits differ. With one-at-a-time, about half of the 32 bits do.](../images/avalanche.svg)

A small change should flip about **half** of the bits. That's called **avalanche**.

<!-- One-at-a-time is by Bob Jenkins, and it's in the PowerPoint. Good avalanche means you can use any of the bits for the slot, so a power of 2 is a fine table size. A function without it can still do fine, as the next slide shows, but you're counting on the keys and the table size to help. -->

---

<!-- _class: compact -->

## A race between functions

133,681 words, in 262,147 slots:

|                 | Slots used | Longest list | Bits that change |
| --------------- | ---------: | -----------: | ---------------: |
| XOR the letters |        128 |    **2,055** |              1.0 |
| Add the letters |      1,445 |      **444** |              2.0 |
| ELF             |    102,140 |            7 |              1.9 |
| Polynomial, 31  |    104,722 |            7 |              9.9 |
| FNV-1a          |    104,971 |            6 |             13.9 |
| One-at-a-time   |    104,820 |            7 |             16.1 |

<!-- From make functions, with the dictionary from the trie lecture. A perfectly random function would use about 104,700 slots. So with a prime size, the last four are about equally good. The last column is the average for one flipped bit, out of 32. ELF is weak there, but the prime size covers for it: with 262,144 slots, a power of 2, it uses only 70,551 and the longest list is 45. The polynomial is still fine with that size. Adding takes 106 compares per word on average, and the good ones 1.25. -->

---

<!-- _class: compact -->

## One more kind: cryptographic

A **cryptographic hash**, such as SHA-256, has a different job. You can't work backward from the hash, and nobody should be able to find two inputs that match.

| Input | SHA-256 starts with |
| ----- | ------------------- |
| `cat` | `77af778b51abd4a3…` |
| `Cat` | `48735c4fae42d150…` |

- Did this file change, or get damaged? Compare the hashes.
- Is this the right password? Store a hash, not the password.

They're much **slower**, so hash tables don't use them.

<!-- The PowerPoint uses SHA-1 of the word password. SHA-1 and MD5 are broken now, for security. And for passwords, even SHA-256 is too fast: use something slow with a random salt, such as Argon2 or bcrypt. Git names every commit by its hash. Hashes detect errors, but they don't correct them. -->

---

## What if someone wants collisions?

If people know your hash function, they can pick keys that all land in **one slot**. Every operation is O(n), and your server stops.

In 2011, researchers showed that this worked on web servers in many popular languages.

The fix: mix in a **random number** that's chosen when the program starts. Then nobody can plan ahead.

<!-- It's called hash flooding. Python, Ruby, Rust, and others now randomize string hashes. That's why the hash of a string in Python is different each time you run it. The idea of picking a hash function at random is universal hashing. -->

---

## Where you'll see hashing

- **Counting words**: `unordered_map<string, int>`, one pass
- **Finding duplicates** in O(n), without sorting
- **Caches**: have I already computed this?
- **Compilers**: what does this variable name mean?
- **Bloom filters**: "definitely not here" or "maybe here", in very little memory

If all of the keys are known ahead of time, you can even build a **perfect** hash function, with no collisions at all.

<!-- The two-sum problem is a favorite in interviews: find two numbers that add up to a target in one pass, by asking the table for the other number. Memoization, later in the course, is a cache too. -->

---

## Your turn

1. Add the letters of **BAD** and **DAB**. (A = 65, B = 66, D = 68.) Then use the polynomial with 31.
2. Your keys are 10, 20, 30, up to 1,000. Which is the best table size: 100, 128, or 127?
3. Someone writes `return rand() % m;` as a hash function. It's very even. What's wrong with it?
4. Would you use SHA-256 for a table of words? Would you use FNV-1a to store passwords?

<!-- 1. Both add up to 199. The polynomial gives 65,509 for BAD and 67,429 for DAB. 2. 127. With 100, only 10 slots are used. With 128, the keys share a factor of 2, so at most 64 slots are used. With 127, all 100 keys have their own slot. 3. It isn't repeatable, so you can't find anything again. 4. No, it's too slow. And no: it's easy to find an input that matches. -->

---

<!-- _class: dark -->

## What to Remember

- Repeatable, even, quick, and uses the **whole key**.
- With plain mod, pick a **prime** size.
- For strings, the **position** of each letter has to count.
- Cryptographic hashes are for **security**, not for hash tables.

Next: **graphs**, where anything can be connected to anything.

<!-- Last question: what are the two things that have to be true for O(1)? A good hash function, and a small load factor. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
