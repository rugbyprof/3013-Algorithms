<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L18-Tries
name: L18-Tries
title: Tries
description: A type of tree that allows for the quick lookup of strings (words typically).
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# Tries

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

A trie, or **prefix tree**, stores words by their letters. Each step down the tree adds one letter, so words that start the same way share the same nodes. That makes it a natural fit for autocomplete. Many people say "try", so that it doesn't sound like "tree".

## The slides

| Part | Topic | Slides | What moves |
| :---: | --- | --- | --- |
| 1 | [How it works](#1-how-it-works) | [HTML](./decks/1-how-it-works.html) · [PDF](./decks/1-how-it-works.pdf) · [source](./decks/1-how-it-works.md) | Inserting six words, and three searches |
| 2 | [Using the prefixes](#2-using-the-prefixes) | [HTML](./decks/2-using-prefixes.html) · [PDF](./decks/2-using-prefixes.pdf) · [source](./decks/2-using-prefixes.md) | Autocomplete, one node at a time |
| 3 | [What it costs](#3-what-it-costs) | [HTML](./decks/3-what-it-costs.html) · [PDF](./decks/3-what-it-costs.pdf) · [source](./decks/3-what-it-costs.md) | |

Step through an animation with the arrow keys, forward or back. **Gold** marks what's happening now, and a **dark red ring** means a word ends there. GitHub shows HTML files as code, so download those to run them, or use the PDFs.

You should already know pointers, recursion, and [binary search trees](../15-Binary_Search_Trees/). After this lesson you should be able to:

- draw the trie for a list of words
- insert, search for, and remove a word
- find every word that starts with a prefix
- explain why each node needs an end-of-word mark
- decide when a trie is a better choice than a hash table, a search tree, or a sorted array

---

## 1. How it works

![A trie with CAR, CARD, CART, CAT, DO, and DOG. The C, A, and R are shared.](./images/six.svg)

No node stores a word. The **path** from the root spells it. The root stands for the empty string.

```cpp
struct Node {
    Node *child[26] = {};     // one link per letter, all empty
    bool isWord = false;      // does a word end here?
};
```

There's no letter in the node either. Which link you followed is the letter: `child['C' - 'A']` is `child[2]`.

![An array of 26 links, one for each letter. Only C and D are used.](./images/inside.svg)

### Why each node needs a mark

These two tries have the same nodes. Only the mark on R tells you whether CAR is a word.

![Two tries with the path C, A, R, T. On the left only T ends a word. On the right R does too.](./images/flag.svg)

### Inserting

Follow the letters, make any node that's missing, and mark the last one.

```cpp
void insert(const string &word) {
    Node *n = root;
    for (char c : word) {
        int i = c - 'A';
        if (!n->child[i])
            n->child[i] = new Node;
        n = n->child[i];
    }
    n->isWord = true;
}
```

For CAT, CAR, CARD, CART, DO, DOG, in that order, the number of new nodes is 3, 1, 1, 1, 2, 1. The order doesn't change the final trie, and there's nothing to balance.

### Searching

```cpp
bool contains(const string &word) {
    Node *n = root;
    for (char c : word) {
        n = n->child[c - 'A'];
        if (!n) return false;      // the path ran out
    }
    return n->isWord;              // did a word end here?
}
```

| Search for | What happens | Result |
| --- | --- | --- |
| CARD | The path is there, and D is marked | Found |
| CA | The path is there, but A isn't marked | Not a word, only the start of one |
| COD | C has no link for O | Not found |

This code expects capital letters only. The version in [trie.hpp](./examples/trie.hpp) also takes lowercase, and refuses anything else.

Both take **O(L)** for a word with L letters, however many words are in the trie.

---

## 2. Using the prefixes

### Autocomplete

1. **Walk** down to the prefix. If the path runs out, nothing starts with it.
2. **Collect** every marked node from there down.

```cpp
void collect(Node *n, string &word, vector<string> &out) {
    if (n->isWord) out.push_back(word);
    for (int i = 0; i < 26; i++)
        if (n->child[i]) {
            word.push_back('A' + i);
            collect(n->child[i], word, out);
            word.pop_back();
        }
}
```

Each node is visited before its children, and the children go from A to Z, so the words come out in **alphabetical order**. The cost is the length of the prefix, plus the number of nodes below it.

### Patterns

If a dot can be any letter, try every child when you get to one. `C.R` finds CAR and CUR.

![From C, both A and U are tried. Under each of them, only R fits.](./images/pattern.svg)

Some spell checkers use a similar idea to suggest words: they allow a mistake or two on the way down.

### Removing a word

Take the mark off. Then go back up, and delete nodes until you reach one that's still needed. A node is needed if it's marked, or if it has a child.

**Other words go through it.** Delete nothing.

![Removing CAR. Only the mark on R goes away. D and T still need the node.](./images/rem-inner.svg)

**Nothing is below it.** Delete, and stop at a marked node.

![Removing DOG. G goes. O ends the word DO, so it stays.](./images/rem-leaf.svg)

**A whole chain isn't needed.** Stop at a node that has another child.

![Removing CARTON. N, O, T, and R all go. A stays, because CAT needs it.](./images/rem-chain.svg)

This is also O(L). The code is in [trie.hpp](./examples/trie.hpp).

### The longest match

A router sends each packet to the **longest** route that matches the start of its address. With an alphabet of just 0 and 1, that's a walk down a trie. Remember the last mark you passed.

![Routes 0, 011, 01101, and 10. The address 01100110 passes routes 0 and 011, so it goes to port 2.](./images/routes.svg)

An IPv4 address has 32 bits, so this takes at most 32 steps, however many routes there are.

---

## 3. What it costs

[dictionary.txt](./dictionary.txt) has 126,078 different words made of only letters.

| | |
| --- | ---: |
| Letters | 1,106,380 |
| Nodes | 333,091 |
| Bytes per node | 216 |
| Memory | 72 MB |

Sharing got rid of about 70% of the nodes. But each one has room for 26 links, and under 4% of all those links are used. In general, a trie has at most one node per letter plus the root, and each node takes space for the whole alphabet.

There are two common ways to save space:

- **Store only the links you use**, in a map or a short list. This also allows any character. The [older notes](./original.md) use an `unordered_map`.
- **Join the chains.** If a node has one child and isn't marked, combine the two. This is a **compressed trie**, or radix tree. In the dictionary, it would leave 159,419 nodes.

![The same four words. The plain trie has 12 nodes, and the compressed one has 6.](./images/compressed.svg)

### Compared with other structures

The same words, from [compare.cpp](./examples/compare.cpp) on one Mac. Yours will be different.

| | Memory | Time per lookup |
| --- | ---: | ---: |
| `std::unordered_set` | 8.3 MB | 23 ns |
| Trie, 26 links | 71.9 MB | 51 ns |
| Trie, map in each node | 31.6 MB | 139 ns |
| Sorted array | 3.0 MB | 209 ns |
| `std::set` | 7.1 MB | 222 ns |

And finding all 1,639 words that start with CON:

| Sorted array | Trie | Hash table |
| ---: | ---: | ---: |
| 0.011 ms | 0.085 ms | 1.1 ms |

The hash table has to check every word. In a sorted array, words with the same prefix are already together, so it's the fastest, but adding a word means shifting everything after it.

| You need | Try |
| --- | --- |
| Is this exact word here? | Hash table |
| Words in order, and the next one | Balanced search tree |
| Prefixes, and the list never changes | Sorted array |
| Prefixes, and the list changes | Trie, or a balanced search tree |
| Longest match, or checking letter by letter | Trie |

### Bugs to watch for

- **No mark check.** CA is reported as a word.
- **No null check.** Looking up QXZ follows an empty link.
- **Letters outside A to Z.** For an apostrophe, `c - 'A'` is −26, which is outside the array.
- **No destructor.** Every node leaks.
- **Deleting too much.** Removing CAR takes CARD with it.

[main.cpp](./main.cpp) is an older program that has three of these. It also doesn't finish: at the end it reads `smaller_dict.txt`, which isn't in this folder, and waits forever for the end of the file. Press Ctrl+C to stop it. Finding and fixing its bugs is good practice.

---

## Run the code

You need a C++17 compiler and `make`.

```bash
cd examples
make words      # autocomplete, patterns, and prefixes with the dictionary
make test       # thousands of random changes, compared with std::set
make compare    # memory and time, against other ways to store words
```

---

## Practice

For questions 1 to 5, insert `TEN, TEA, TO, TEAM, IN, INN, I` into an empty trie, in that order.

1. How many nodes are there, counting the root?
2. Which insert adds no nodes? What does it do?
3. In what order does autocomplete list the words that start with T?
4. Which words fit the pattern `..N`?
5. Remove TEA, then TEAM. How many nodes does each one delete?
6. With the routes `0`, `011`, `01101`, and `10`, which one does the address `0110 1111` use? What about `1100 0000`?
7. Words can use A to Z, a to z, and 0 to 9. How many bytes is a node, with 8-byte links and one flag?
8. How many nodes does the trie for CAR, CARD, CART, CAT, DO, and DOG have after you compress it?

<details>
<summary>Answers</summary>

1. **10.** The inserts add 3, 1, 1, 1, 2, 1, and 0 nodes, plus the root.
2. I. It only marks a node that's already there.
3. TEA, TEAM, TEN, TO.
4. INN and TEN.
5. TEA deletes none, because TEAM goes through it. TEAM deletes two: M and A. E stays, because of TEN.
6. `01101`, the longest one that matches. The second address doesn't match any route: it reaches 1, which isn't marked, and there's no link for another 1.
7. 62 links are 496 bytes. With the flag, rounded up to a multiple of 8, that's **504**.
8. **8.** C joins A, and D joins O. Every other node is marked or has two children.

</details>

### Try it in code

1. Add a function that counts the words that start with a prefix, without building a list. Then make it take O(L), by storing a count in each node. What has to change in `insert` and `erase`?
2. Let the trie store apostrophes too. How much bigger does each node get?
3. Read one letter at a time from the user, and show the first five words after each one. Keep a pointer to the current node, so you never start over.

---

## What's in this folder

| Item | What it is |
| --- | --- |
| [decks/](./decks/) | The three slide decks, with speaker notes |
| [examples/trie.hpp](./examples/trie.hpp) | A complete trie, with a destructor |
| [examples/words.cpp](./examples/words.cpp) | Tries it on the dictionary |
| [examples/test.cpp](./examples/test.cpp) | Compares it with `std::set` after each of 60,000 random changes |
| [examples/compare.cpp](./examples/compare.cpp) | Compares memory and time with other structures |
| [images/](./images/) | Figures, generated by [tools/figures.mjs](./tools/figures.mjs) |
| [dictionary.txt](./dictionary.txt) | About 134,000 lines, one word on each. Some have apostrophes, and some appear twice |
| [main.cpp](./main.cpp) | An older trie program, with bugs to find |
| [original.md](./original.md) | The earlier version of this page, with two tries that use `unordered_map` |

### Rebuilding the slides

```bash
npm ci
npm run figures     # only if you change a figure
npm run build       # writes the HTML and PDF for all three decks
```
