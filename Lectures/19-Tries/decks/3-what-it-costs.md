---
marp: true
theme: msu
size: 16:9
paginate: true
title: What it costs
description: Fast lookups, and a lot of empty links.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-tries-dark.png)

<!-- _class: title -->

### TRIES 3 OF 3

## What it costs

How big is a trie, and when is it worth it?

<!-- Last of three decks. All of the numbers come from make words and make compare, on one Mac. Yours will be different, but the order should be about the same. -->

---

<!-- _class: dark -->

## Guess first

The dictionary has **126,078** words, with **1,106,380** letters. As plain text, that's a little over 1 MB.

1. About how many nodes will the trie have?
2. About how much memory will it use?

<!-- Take a few guesses and write them on the board. Remind them what's in a node: 26 links of 8 bytes each, and a flag. -->

---

## The answer

|                |             |
| -------------- | ----------: |
| Letters        |   1,106,380 |
| Nodes          | **333,091** |
| Bytes per node |         216 |
| Memory         |   **72 MB** |

Sharing got rid of about 70% of the nodes. But each one that's left is **216 bytes**, to stand for one letter.

<!-- 26 times 8 is 208, plus the flag, rounded up to a multiple of 8. 333,091 times 216 is 71.9 million bytes. The text itself is about 1.2 MB with line breaks. -->

---

## Mostly empty

- 333,091 nodes have room for **8.7 million** links.
- Only 333,090 are used: every node but the root has one link to it.
- That's **under 4%**.

And 191,548 of the nodes have exactly **one** child.

What could you do about it?

<!-- 8,660,366 links. 333,090 over that is 3.8 percent. Two ideas come next: store only the links you use, or get rid of the nodes that don't branch. -->

---

<!-- _class: compact -->

## Idea 1: store only the links you use

| In each node                 | Find a child         | Notes                                |
| ---------------------------- | -------------------- | ------------------------------------ |
| Array of 26                  | One step             | Fastest, biggest, letters only       |
| `unordered_map<char, Node*>` | One step, on average | Any characters, no order             |
| `map<char, Node*>`           | A few steps          | Any characters, in order             |
| Short sorted list            | A few steps          | Small, and most nodes have one child |

The older notes use an `unordered_map`. It takes any character, but each map has its own overhead, even when it's empty.

<!-- The map version took 31.6 MB, less than half of the array version, and lookups took nearly three times as long. An array of 256 would take any byte, but would be ten times as big. -->

---

<!-- _class: walk -->

## Idea 2: join the chains

![The same four words. The plain trie has 12 nodes, and the compressed one has 6.](../images/compressed.svg)

If a node has one child and isn't marked, **join** them. This is a **compressed trie**, or radix tree.

<!-- The words are CART, CARTOON, CARTOONIST, and CAT. Every node that's left either ends a word or branches. So with n words there are fewer than 2n nodes, plus the root, however long the words are. In the dictionary, 173,672 nodes would go, which leaves 159,419. The cost: inserting may have to split a node, such as adding CARTOONS or CAB. We don't have code for this one. -->

---

<!-- _class: walk -->

## Memory for the same words

![Trie with 26 links 71.9 MB, trie with a map in each node 31.6, unordered_set 8.3, set 7.1, sorted array 3.0.](../images/memory.svg)

The trie shares letters, and it's still **the biggest** by far.

<!-- This counts the bytes the program asked for with new. Real use is somewhat higher for everything. Most of these words are short enough that std::string keeps them inside the object, with no extra memory. -->

---

## Looking up every word once

|                        | Time per lookup |
| ---------------------- | --------------: |
| `std::unordered_set`   |           23 ns |
| Trie, 26 links         |           51 ns |
| Trie, map in each node |          139 ns |
| Sorted array           |          209 ns |
| `std::set`             |          222 ns |

The trie easily beats the two that compare whole strings. The **hash table** beats the trie.

<!-- Random order, best of five tries, on one Mac. A hash table also reads every letter, but they're next to each other in memory. A trie jumps to a new place for each one. O(L) in both cases. Constants matter. -->

---

## Finding every word with a prefix

| Prefix | Words |     Trie | Sorted array | Hash table |
| ------ | ----: | -------: | -----------: | ---------: |
| TAO    |     5 | 0.010 ms |    **0.001** |        1.2 |
| ALG    |    45 | 0.005 ms |    **0.002** |        1.2 |
| CON    | 1,639 | 0.085 ms |    **0.011** |        1.1 |

The hash table has to check **every word**. The trie doesn't. But look who won.

<!-- In a sorted array, words with the same prefix are already next to each other. Binary search finds the first one, and then you just read. These were each timed once, so don't trust the small ones too far. The order is what matters. -->

---

## So why use a trie?

- Words are **added and removed** while it runs. A sorted array has to shift everything over.
- You check **one letter at a time**, as someone types. Each new letter is one more step.
- You need the **longest match**, or patterns with blanks.
- You need a promise: **L steps**, never more. A hash table can have a bad day.

If the word list never changes, a sorted array may be all you need.

<!-- Typing is the nicest example. Keep a pointer to the current node, and move it one link per key. A game like Boggle works this way too: stop as soon as the letters aren't the start of any word. -->

---

## Which one would you pick?

| You need                             | Try                             |
| ------------------------------------ | ------------------------------- |
| Is this exact word here?             | Hash table                      |
| Words in order, and the next one     | Balanced search tree            |
| Prefixes, and the list never changes | Sorted array                    |
| Prefixes, and the list changes       | Trie, or a balanced search tree |
| Longest match, or letter by letter   | Trie                            |

<!-- A balanced search tree can find prefixes too: lower_bound, then step forward. The point is to match the structure to the question. -->

---

<!-- _class: compact -->

## Bugs to watch for

- **No mark check.** CA is reported as a word.
- **No null check.** Looking up QXZ follows an empty link.
- **Letters outside A to Z.** For `'`, `c - 'A'` is **−26**. That's outside the array.
- **No destructor.** Every node leaks.
- **Deleting too much.** Removing CAR takes CARD with it.

The older `find_the_bugs.cpp` has three of these. Can you find them?

<!-- Null check: find_all doesn't check while it walks the prefix, so an unknown prefix crashes it. Outside the array: search, insert, and deletion don't check. It can seem to work, which is worse. The dictionary loader does skip those words. No destructor: right, there isn't one. It also deletes its own root after the last word is removed, and never finishes, because countLetters opens smaller_dict.txt, which isn't there, and waits forever for the end of a file that never opened. -->

---

## Your turn

1. Words can use A to Z, a to z, and 0 to 9. How big is a node, with 8-byte links?
2. A trie holds 1,000 words of 8 letters each. What's the most nodes it could have? What does that say about the words?
3. How many nodes does the trie for CAR, CARD, CART, CAT, DO, DOG have after you **compress** it?
4. You're writing a spell checker that only says right or wrong. What would you use?

<!-- 1. 62 links is 496 bytes, plus the flag, rounded up: 504. 2. The simple limit is 8,001, the root plus one per letter. With only 26 letters you can't reach it: there are at most 26 different first letters and 676 pairs, so the real most is 1 + 26 + 676 + 6 times 1,000, or 6,703. Take 8,001 as a good answer. Getting close means the words share almost nothing. 3. 8. Start with 10. C joins A, and D joins O. Everything else is marked or branches. 4. A hash table. For suggestions, a trie helps. -->

---

<!-- _class: dark -->

## What to Remember

- Time: **O(L)**, whatever the number of words.
- Memory: up to one node per letter, **times the size of the alphabet**.
- Maps or **compression** save space.
- Use a trie for **prefixes**, not just for looking up words.

Next: **hash tables**. No order at all, and that's the point.

<!-- B-trees, from the last lesson, go the other way: many keys in each node, on purpose. The next folder has hash tables, which won the exact lookups in this deck. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
