---
marp: true
theme: msu
size: 16:9
paginate: true
title: Using the prefixes
description: Finish words, fit patterns, remove words, and route packets.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-tries-dark.png)

<!-- _class: title -->

### TRIES 2 OF 3

## Using the prefixes

A node knows everything that starts with its letters.

<!-- Second of three decks. Autocomplete and removing are the main parts. Patterns and routing show that the same walk solves other problems. make words runs the dictionary examples. -->

---

## Autocomplete in two steps

1. **Walk** down to the prefix. If the path runs out, nothing starts with it.
2. **Collect** every marked node from there down.

Everything below a node starts with that node's letters. That's how a trie is built.

<!-- The other name for a trie is a prefix tree. The next slides run this for CAR. -->

---

<!-- _class: split -->

## Walk to CAR

![The six-word trie. Walk to CAR.](../images/auto-1.svg)

Step 1. Three letters, three steps.

We never look at CAT, DO, or DOG.

<!-- Everything outside this subtree is skipped without checking any of it. -->

---

<!-- _class: split -->

## Is CAR a word?

![The six-word trie. Is CAR a word?.](../images/auto-2.svg)

R is marked, so CAR itself counts.

Found: **CAR**

<!-- Visit the node first, then its children. This is a preorder traversal. -->

---

<!-- _class: split -->

## Go down to D

![The six-word trie. Go down to D.](../images/auto-3.svg)

Found: CAR, **CARD**

<!-- Children are tried from A to Z, by array index. -->

---

<!-- _class: split -->

## Back up, then T

![The six-word trie. Back up, then T.](../images/auto-4.svg)

Found: CAR, CARD, **CART**

They came out in **alphabetical order**. Why?

<!-- Preorder puts a word before anything longer that starts with it, and the array goes from A to Z. With an unordered_map in each node, as in the older notes, the order could be anything. -->

---

<!-- _class: compact -->

## Collecting, in code

```cpp
void collect(Node *n, string &word, vector<string> &out) {
    if (n->isWord) out.push_back(word);
    for (int i = 0; i < 26; i++)
        if (n->child[i]) {
            word.push_back('A' + i);       // step down
            collect(n->child[i], word, out);
            word.pop_back();               // step back up
        }
}
```

`word` always holds the letters on the path to `n`.

<!-- push_back and pop_back come in pairs, so one string is enough for the whole trip. Passing prefix + c by value also works, but it copies the string at every node. The version in trie.hpp can also stop after a set number of words, which is what a phone wants. -->

---

## With a real dictionary

126,078 words from `dictionary.txt`:

| Prefix | Words |
| --- | --- |
| TAO | TAO, TAOISM, TAOIST, TAOISTS, TAOS |
| ALG, first five | ALGA, ALGAE, ALGAECIDE, ALGAL, ALGARROBA |
| QXZ | none |

The cost is the length of the prefix, plus the nodes **below** it. The rest of the dictionary doesn't matter.

<!-- From make words. Real autocomplete doesn't want the first five in the alphabet. It wants the likeliest five. A common way is to store a count in each marked node, or the best few answers in every node. That's a good project. -->

---

<!-- _class: split -->

## Fill in the blank: C.R

![From C, both A and U are tried. Under each of them, only R fits.](../images/pattern.svg)

A dot can be any letter, so try **every** child there. A real letter still has one way to go.

Found: CAR, CUR

<!-- This trie has CUR and CUT as well. Good for crosswords. With the dictionary, Q...K finds QUACK, QUARK, QUICK, QUIRK. A dot at the front costs the most, because it opens 26 branches right away. Spell checkers use the same idea: allow a mistake or two on the way down. -->

---

<!-- _class: dark -->

## Removing a word

You can't just delete the node. Two questions:

- Does another word **go through** it?
- Does another word **end** on the way there?

So: take the mark off, then go back up and delete nodes until one is **still needed**.

A node is needed if it's marked, or if it has a child.

<!-- Same two questions, whatever the word. The next three slides show each outcome. -->

---

<!-- _class: walk -->

## Remove CAR

![Only the mark on R goes away. D and T still need the node.](../images/rem-inner.svg)

CARD and CART go through R. Take off the mark, and delete **nothing**.

<!-- If you delete the node here, you lose CARD and CART, and leak their nodes too. -->

---

<!-- _class: walk -->

## Remove DOG

![G has no children, so it goes. O ends the word DO, so it stays.](../images/rem-leaf.svg)

Nothing is below G, so it goes. O is marked, so **stop**.

<!-- If we ignored the mark on O, we'd lose the word DO. -->

---

<!-- _class: walk -->

## Remove CARTON

![N, O, T, and R all go. A stays, because CAT needs it.](../images/rem-chain.svg)

N, O, T, and R all go. A still has a child, so **stop**.

<!-- A different trie, with CAT, CARTON, and DO. This is the only case where several nodes go. It's still O(L). -->

---

<!-- _class: compact -->

## Removing, in code

```cpp
bool erase(Node *n, const string &word, int at) {
    if (at == word.size()) {
        bool was = n->isWord;
        n->isWord = false;
        return was;
    }
    Node *&next = n->child[word[at] - 'A'];
    if (!next || !erase(next, word, at + 1)) return false;
    if (!next->isWord && !hasChildren(next)) { delete next; next = nullptr; }
    return true;
}
```

The parent does the deleting, so the **root is never deleted**.

<!-- The & in Node *&next lets us set the parent's link to nullptr. The recursion gives us the trip back up for free. The older find_the_bugs.cpp can delete its own root when the last word goes, and then the next insert crashes. In trie.hpp, hasChildren is the opposite of empty. -->

---

<!-- _class: walk -->

## Which way does this packet go?

![Routes 0, 011, 01101, and 10. The address 01100110 passes routes 0 and 011.](../images/routes.svg)

A router uses the **longest** route that matches. Remember the last mark you passed.

<!-- The alphabet is just 0 and 1 here, so a node has two links. Real IPv4 addresses are 32 bits, so a lookup takes at most 32 steps, however many routes there are. Real routers use compressed or multi-bit versions, or special memory. In trie.hpp this is longestPrefix. With words: the longest word at the start of CARTOONISHLY is CARTOON. -->

---

## Your turn

The trie holds **TEN, TEA, TO, TEAM, IN, INN, I**

1. In what order does autocomplete list the words that start with T?
2. Which words fit **..N**?
3. Remove TEA. How many nodes go? Then remove TEAM. How many now?
4. With the four routes from the last slide, where does **0110 1111** go? And **1100 0000**?

<!-- 1. TEA, TEAM, TEN, TO. 2. INN and TEN. 3. None, because TEAM goes through it. Then two, M and A. E stays, for TEN. 4. Port 3, because 01101 matches. The second has no match: 1 is there, but it isn't marked, and it has no link for 1. A real router would have a default route, which is a mark on the root. -->

---

<!-- _class: dark -->

## What to Remember

- Autocomplete: **walk**, then **collect**.
- Visiting in preorder, A to Z, gives **alphabetical** order.
- Remove the mark first. Delete only nodes that **nobody needs**.
- For the longest match, remember the **last mark** you passed.

Next: what does all of this **cost**?

<!-- The next deck has a surprise in it, so do not promise that a trie is always the fastest. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
