---
marp: true
theme: msu
size: 16:9
paginate: true
title: Tries
description: A tree where the path spells the word.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-tries-dark.png)

<!-- _class: title -->

### TRIES 1 OF 3

## Tries

How does your phone finish a word when you've typed three letters?

<!-- First of three decks. Trie comes from the word retrieval. Many people say try, so that it doesn't sound like tree. Students should know pointers, recursion, and binary search trees. This deck is the core of the lesson. The other two are uses and costs. -->

---

## Type three letters

You type **CAR**. Your phone offers CARD, CARE, and CART.

- A **hash table** can tell you if CAR is a word. It can't tell you what starts with it.
- A **balanced search tree** can, but it compares whole strings, about 17 of them, to get there.

What if the letters themselves told you **where to go**?

<!-- Hash tables come later in the course. For now: they answer is this exact word here, and nothing else. 17 levels is what it takes for about 130,000 words, as in the dictionary from the search tree lesson. -->

---

<!-- _class: walk -->

## Six words in one trie

![A trie with CAR, CARD, CART, CAT, DO, and DOG. The C, A, and R are shared.](../images/six.svg)

Words that start the same way **share** the same nodes.

<!-- Read each word off the picture by following a path from the root. No node stores a word. The root stands for the empty string. We draw the letter inside the node, but it really belongs to the link that leads there. -->

---

<!-- _class: walk -->

## Why the ring matters

![Two tries with the path C, A, R, T. On the left only T ends a word. On the right R does too.](../images/flag.svg)

The nodes are the same. Only the **mark** on R tells you whether CAR is a word.

<!-- This is the thing people forget. A word can end in the middle of a path, so having no children isn't the test. Each node needs a flag. The older program calls it isLeaf, which is misleading, because CAR isn't a leaf here. -->

---

## A node

```cpp
struct Node {
    Node *child[26] = {};     // one link per letter, all empty
    bool isWord = false;      // does a word end here?
};
```

- There's no letter in it. **Which link you followed** is the letter.
- `child['C' - 'A']` is `child[2]`.

<!-- Characters are small numbers, so subtracting A gives 0 to 25. The = {} fills the array with nullptr. Ask what happens if you leave it out: the links hold garbage, and the program crashes later. -->

---

<!-- _class: walk -->

## Inside the root

![An array of 26 links, one for each letter. Only C and D are used.](../images/inside.svg)

Getting to a child takes **one step**, whatever the letter. No comparing.

<!-- That's why it's fast. The empty links are why it's big. We'll put numbers on that in the third deck. -->

---

<!-- _class: compact -->

## Inserting

```cpp
void insert(const string &word) {
    Node *n = root;
    for (char c : word) {
        int i = c - 'A';
        if (!n->child[i])
            n->child[i] = new Node;    // make it if it's missing
        n = n->child[i];
    }
    n->isWord = true;                  // mark the end
}
```

Follow the letters. Make what's missing. Mark the last node.

<!-- This assumes capital letters only. The complete version in trie.hpp also handles lowercase and refuses anything else. There's no rotating and no balancing here at all. -->

---

<!-- _class: split -->

## Insert CAT

![The trie after inserting CAT. New nodes are gold.](../images/ins-1.svg)

Nothing is there yet, so all **3** nodes are new.

<!-- The gold nodes are new. The ring on T is the mark. -->

---

<!-- _class: split -->

## Insert CAR

![The trie after inserting CAR. New nodes are gold.](../images/ins-2.svg)

C and A are already there. Only **1** new node.

<!-- Ask before showing: how many new nodes? -->

---

<!-- _class: split -->

## Insert CARD

![The trie after inserting CARD. New nodes are gold.](../images/ins-3.svg)

Start at the root again, and walk through C, A, and R. **1** new node.

<!-- R keeps its mark. CAR is still a word. -->

---

<!-- _class: split -->

## Insert CART

![The trie after inserting CART. New nodes are gold.](../images/ins-4.svg)

**1** new node, next to D.

<!-- This T is a different node from the T in CAT. It stands for CART. -->

---

<!-- _class: split -->

## Insert DO

![The trie after inserting DO. New nodes are gold.](../images/ins-5.svg)

A new first letter, so a new branch. **2** new nodes.

<!-- Nothing under C is touched. -->

---

<!-- _class: split -->

## Insert DOG

![The trie after inserting DOG. New nodes are gold.](../images/ins-6.svg)

**1** new node. Six words with 19 letters fit in 9 nodes, plus the root.

<!-- CAT 3, CAR 3, CARD 4, CART 4, DO 2, DOG 3 makes 19 letters. Sharing prefixes saved 10 nodes. -->

---

<!-- _class: compact -->

## Searching

```cpp
bool contains(const string &word) {
    Node *n = root;
    for (char c : word) {
        n = n->child[c - 'A'];
        if (!n) return false;          // the path ran out
    }
    return n->isWord;                  // did a word end here?
}
```

There are **two** ways to fail. What are they?

<!-- The path runs out, or the path is there but no word ends on it. The next three slides show one of each result. -->

---

<!-- _class: split -->

## Search for CARD

![The path C, A, R, D exists, and a word ends at D.](../images/find-yes.svg)

The path is there, and D is marked.

**Found.**

<!-- Four letters, four steps. -->

---

<!-- _class: split -->

## Search for CA

![The path C, A exists, but no word ends at A.](../images/find-prefix.svg)

The path is there, but A isn't marked.

**Not a word.** It's only the start of some.

<!-- If you write return true at the end instead of return n->isWord, this is what goes wrong. That version answers a different question: does any word start with this? It's called startsWith in trie.hpp. -->

---

<!-- _class: split -->

## Search for COD

![C exists, but it has no child O.](../images/find-missing.svg)

C has no link for O. Stop.

**Not found**, after two of the three letters.

<!-- A miss is often quicker than a hit. Notice the null check has to come before the next step, or the program follows an empty link. -->

---

## What does it cost?

For a word with **L** letters:

|        | Time |
| ------ | ---- |
| Insert | O(L) |
| Search | O(L) |

How many **words** are in the trie doesn't matter. Ten or ten million, CARD takes 4 steps.

<!-- Compare with a balanced search tree: O(log n) comparisons, each of up to L letters, so O(L log n) at worst. A hash table is O(L) on average too, because it has to read the whole word to hash it. And a trie never needs balancing: insertion order doesn't change its shape. -->

---

## Your turn

Insert these into an empty trie: **TEN, TEA, TO, TEAM, IN, INN, I**

1. How many nodes are there, counting the root?
2. Which insert adds **no** nodes? What does it do?
3. Which marked nodes have children?
4. Would a different order give a different trie?

<!-- 1. 10. New nodes in order: 3, 1, 1, 1, 2, 1, 0, plus the root. 2. I. It only marks a node that's already there. 3. TEA, IN, and I. 4. No. The words alone decide the shape. -->

---

<!-- _class: dark -->

## What to Remember

- The **path** spells the word.
- Words with the same start **share** nodes.
- A **mark** says where a word ends.
- Insert and search take **O(L)**, however many words there are.

Next: what else can you do with all those shared **prefixes**?

<!-- If they remember only one thing for the code: check for the empty link, and check the flag. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
