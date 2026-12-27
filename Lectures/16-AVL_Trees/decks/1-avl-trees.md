---
marp: true
theme: msu
size: 16:9
paginate: true
title: AVL trees
description: Balance factors, rotations, deletion and a C++ lab with 235 animal names
footer: CMPS 3013   /   AVL trees
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, CMPS 3013, Advanced Structures and Algorithms](../images/cmps-3013-header-dark.png)

# AVL trees

How can 235 keys fit in just eight levels?

<!-- Based on the original MSU lecture by Terry Griffin and Tina Johnson. AVL stands for Adelson-Velsky and Landis. Ask how many levels a perfectly filled tree with eight levels can hold. -->

---

<!-- _class: lab -->

## One word list, two very different trees

We inserted the same **235 distinct animal names** into both C++ trees. Height counts the levels on the longest root-to-leaf path.

| Input order | Ordinary BST | AVL tree |
|---|---|---|
| As supplied | 232 levels | 8 levels |
| Sorted ascending | 235 levels | 8 levels |

> What happens when each new key is larger than every key already in the tree?

<!-- Reproduce these heights with examples/compare.cpp and animals.txt. The original animal list is nearly sorted. These are measured heights, not timings. Seven full levels hold 127 keys and eight hold 255. -->

---

<!-- _class: figure -->

## A search follows the shape of the tree

Insert 1, 2, 3, 4 and 5 in order. Then search for 5 in each tree.

![The same ordered keys produce a chain of five levels or a tree of three levels.](../images/shape.svg)

Both trees have the same inorder traversal, **1, 2, 3, 4, 5**.

<!-- Count the visited keys aloud. A plain BST can become a chain. In either tree, each comparison rules out an entire branch. -->

---

## What makes a BST an AVL tree?

AVL takes its name from Adelson-Velsky and Landis.

### 1. Keep the search order

For distinct keys, every key in the left subtree is smaller than the node’s key. Every key in the right subtree is larger.

### 2. Check the height difference at every node

The left and right subtree heights may differ by at most one level.

> A rotation changes the links while preserving the inorder sequence.

<!-- A class invariant must hold when a public operation finishes. The tree can temporarily violate the height bound during insertion or deletion. Ask if a balanced root is enough. -->

---

<!-- _class: figure -->

## The sign tells us which side is taller

Use the C++ convention. **BF = height(right) − height(left)**. Empty trees have height 0.

![The left tree is left heavy, the middle tree is balanced, and the right tree is right heavy.](../images/factors.svg)

A leaf has height 1 and a balance factor of **0**.

<!-- The original PowerPoint counts edges and subtracts right from left. The supplied C++ counts levels and subtracts left from right. Changing the height baseline cancels in the difference. Reversing the subtraction reverses the signs. -->

---

<!-- _class: figure -->

## A balanced root can hide an imbalance

Check the root at 40. Then calculate the balance factor at 30.

![The root is balanced in both trees. The first has an unbalanced node at 30.](../images/hidden.svg)

The AVL condition applies to **every node** in the tree.

<!-- At node 30, the left subtree has height 2 and the right subtree is empty. Right rotation promotes 20. The root was already within the permitted range. -->

---

## Insertion follows the search path twice

1. **Descend** from the root until the comparison leads to an empty link.
2. **Attach** the new leaf and set its height to 1.
3. **Return** through its ancestors, updating heights from the bottom up.
4. **Repair** the lowest node whose balance factor reaches −2 or +2.

For insertion into an AVL tree, one repair at that node is enough. A repair can use one or two rotations.

<!-- If a subtree height stops changing after insertion, ancestors cannot see a height change. After the first repair the subtree has its old height again. Deletion is different. -->

---

<!-- _class: figure -->

## What moves during a right rotation?

M moves up and Q moves down. The gold node N lies between them in sorted order.

![Rotating Q right promotes M. N moves to the left of Q.](../images/transfer.svg)

Since **M < N < Q**, N can move from the right of M to the left of Q.

<!-- This is the letter example from the MSU lecture. The initial tree is already balanced. We rotate here to study pointer movement. Reverse the operation to demonstrate a left rotation. -->

---

## A reference lets us replace the subtree root

The caller passes a pointer by reference. It can be the whole tree’s root or one of a parent’s child pointers.

```cpp
// Right rotation, assuming a left child exists
node* Temp = SubRoot->left;    // M
SubRoot->left = Temp->right;   // N moves under Q
Temp->right = SubRoot;         // Q moves under M
SubRoot = Temp;                // M takes the old root link
```

> In a cached-height implementation, update Q before M.

<!-- Core pointer assignments from rotateRight in the original avlTree.cpp. Its parameter is node*& SubRoot. If you keep parent pointers, repair them too. The original then calls computeAvlValues. The lab uses unique_ptr and updates heights locally. -->

---

<!-- _class: figure -->

## LL insertion needs a right rotation

Insert **30, 20, 10**. From 30 the search turns left twice.

![LL case. The middle key 20 becomes the new root.](../images/LL.svg)

The case name describes the path. The rotation goes **right**.

<!-- Read the before and after trees in order. Both yield 10, 20, 30. Ask which incoming link needs updating. -->

---

<!-- _class: figure -->

## RR insertion needs a left rotation

Insert **10, 20, 30**. From 10 the search turns right twice.

![RR case. The middle key 20 becomes the new root.](../images/RR.svg)

Promote 20 and make 10 its **left child**.

<!-- This is the mirror of the LL case. Ask which grandchild subtree would move if 20 had a left child. -->

---

<!-- _class: figure -->

## LR insertion needs two rotations

Insert **30, 10, 20**. First rotate the left child, then rotate the unbalanced node.

![LR double rotation. Left at 10 then Right at 30.](../images/LR.svg)

Rotate **left at 10**, then **right at 30**.

<!-- In the middle picture the subtree still violates the AVL bound. The first rotation converts the inside path into a straight path. -->

---

<!-- _class: figure -->

## RL insertion reverses those two steps

Insert **10, 30, 20**. First rotate the right child, then rotate the unbalanced node.

![RL double rotation. Right at 30 then Left at 10.](../images/RL.svg)

Rotate **right at 30**, then **left at 10**.

<!-- Ask which key must become the root before showing the result. All four three-key examples finish at the median key. -->

---

## Choose a repair from two balance factors

Let **z** be the lowest unbalanced node. Let **y** be its taller child.

| BF(z) | BF(y) | Case | Repair |
|---|---|---|---|
| −2 | ≤ 0 | LL | Right at z |
| −2 | > 0 | LR | Left at y, then right at z |
| +2 | ≥ 0 | RR | Left at z |
| +2 | < 0 | RL | Right at y, then left at z |

> After deletion, BF(y) can be zero. Use a single rotation in that case.

<!-- The inequalities use right height minus left height. Ask why a sign check at z alone cannot distinguish LL from LR. -->

---

<!-- _class: figure -->

## Would one right rotation fix Q?

Insert **P** as the right child of N. Q is left heavy, but M is right heavy.

![After inserting P, one right rotation leaves M unbalanced.](../images/letter-trap.svg)

A right rotation alone moves the imbalance to **M**.

<!-- Have students calculate both factors before revealing the next slide. We must start again from the tree on the left. -->

---

<!-- _class: figure -->

## The left child must rotate first

Start again from Q. The path from Q to M to N goes left, then right.

![Rotate left at M, then right at Q. The new root is N.](../images/letter-fix.svg)

The inorder sequence remains **A, M, N, P, Q, Z**.

<!-- This corrects an old slide label. The first rotation acts on Q’s left child M. N is promoted and P changes parents during the second rotation. -->

---

<!-- _class: dark -->

## Trace ten insertions

**3, 2, 1, 4, 5, 6, 7, 16, 15, 14**

After each insertion, write down the first unbalanced ancestor, the repair and the new subtree root.

Which insertion first changes the root from 2 to 4?

<!-- Have the class draw a three-column trace. The root becomes 4 after inserting 6. The sequence comes from the original extended example. -->

---

<!-- _class: figure -->

## The first five keys require two repairs

Insert **3, 2, 1, 4, 5**. Each repair happens at 3, in a different direction.

![Insert 3, 2, 1, 4 and 5, repairing at 3 twice.](../images/first-five.svg)

After five insertions, **2** is still the root.

<!-- The third insertion is LL at 3. The fifth is RR at 3. For the second repair, the incoming link belongs to the right side of 2. -->

---

<!-- _class: figure -->

## Inserting 6 changes the root

The path to 6 passes through 2, 4 and 5. The first imbalance on the way back is at 2.

![After 6, rotate left at 2. After 7, rotate left at 5.](../images/six-seven.svg)

After inserting 7, the tree has **seven keys in three levels**.

<!-- After inserting 6, the subtree rooted at 3 transfers to 2. Inserting 7 requires another left rotation, this time at 5. -->

---

<!-- _class: figure -->

## Where should the repair begin?

Insert **16**, then **15**. Walk back toward the root from the new leaf.

![15 becomes the left child of 16. The first unbalanced ancestor is 7.](../images/predict.svg)

Write down the first unbalanced ancestor and the two turns below it.

<!-- Wait for answers before advancing. Node 16 has BF −1. Node 7 has BF +2. Higher ancestors can also be unbalanced before the repair. -->

---

<!-- _class: figure -->

## Inserting 15 creates an RL case at 7

The first two diagrams isolate the affected subtree. The third puts it back under 6.

![Repair the subtree rooted at 7 by rotating right at 16 and left at 7.](../images/fifteen.svg)

The repaired subtree has root **15**, with children 7 and 16.

<!-- Nodes 6 and 4 recover their previous heights after this repair. They do not need separate rotations. -->

---

<!-- _class: figure -->

## Inserting 14 creates an RL case at 6

The search passes through 4, 6, 15 and 7. The new key goes to the right of 7.

![14 goes under 7. On the way up, node 6 is the first unbalanced ancestor.](../images/fourteen.svg)

The final tree has root **4**, height **4** and ten keys.

<!-- The first rotation moves 14 to the left of 15. The second promotes 7 above 6. Ask why the extra right turn below 7 does not change the RL classification at 6. -->

---

<!-- _class: figure -->

## Lookup still follows the BST rule

Search for **14** and then for **13**. Both searches visit the same four keys.

![A search for 14 compares 4, 7, 15 and 14. A search for 13 visits the same keys and then a null link.](../images/lookup.svg)

Lookup changes no links and requires **no rotations**.

<!-- Compare 13 with 4, 7, 15 and 14. The missing left child of 14 proves that 13 is absent. -->

---

## Deletion can shorten more than one subtree

| Node to remove | BST operation |
|---|---|
| Leaf | Clear its incoming link. |
| One child | Replace the node with its child. |
| Two children | Copy the successor’s key, then remove the successor. |

On the way up, update heights and repair imbalances. If the repaired subtree becomes shorter, continue checking its ancestors.

> A deletion can require repairs at several levels.

<!-- A successor is the leftmost node of the right subtree. A predecessor works symmetrically. The original remove routine completes the BST step only. -->

---

<!-- _class: figure -->

## Remove 15 by promoting its only child

Start with a **different tree**. The right child of 4 is now 14, and 15 has just one child.

![Independent example. Removing 15 promotes its only child, 16.](../images/delete15.svg)

Promote 16. The height difference at 14 is still within the allowed range.

<!-- Build this example with 4, 2, 14, 1, 3, 6, 15, 5, 7, 16. It is independent of the ten-key insertion trace, as in the original PowerPoint. -->

---

<!-- _class: figure -->

## Remove 14 by choosing its successor

Replace 14 with its successor, 16. The left child of 16 has equal-height subtrees.

![The successor 16 replaces 14. Its left child 6 has balance factor zero. A right rotation repairs the tree.](../images/delete14.svg)

A child factor of **0** calls for one right rotation here.

<!-- The replacement node has BF −2. Its left child, 6, has BF 0. Key 7 transfers to the left of 16. The repaired subtree still has height 3. -->

---

<!-- _class: compact -->

## Why does an AVL tree stay short?

Let **N(h)** be the fewest nodes an AVL tree of height h can have. The shortest allowed pair of child heights is h − 1 and h − 2.

**N(0) = 0, N(1) = 1, N(h) = 1 + N(h − 1) + N(h − 2)** for h ≥ 2.

| Height | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| Minimum nodes | 0 | 1 | 2 | 4 | 7 | 12 | 20 | 33 | 54 |

The minimum at least doubles every two levels. Height grows as **O(log n)**.

<!-- A height h tree needs a child of height h minus 1. Balance forces the sibling to reach at least h minus 2. This Fibonacci-like recurrence also shows that an AVL tree need not be complete. -->

---

## Where does the work happen in C++?

| Operation | With cached heights | Original course AVL |
|---|---|---|
| Search | Follow one path | Follow one path |
| Insert | Refresh the ancestor path | Scan the tree after linking |
| Erase | Repair as recursion returns | Perform BST deletion only |

A standard AVL supports **O(log n)** search, insertion and deletion. The original insertion calls `computeAvlValues(root)`, which revisits the whole tree and recomputes heights.

> A full scan makes an insertion visit at least n nodes.

<!-- Show height, avlValue and computeAvlValues in the uploaded source. Each separate height call recursively walks a subtree. The companion demo caches heights. Its optional audit and printing cost extra. -->

---

## A cached height makes each local check cheap

```cpp
int height(const Link& p) { return p ? p->height : 0; }

int bf(const Link& p) {
    return height(p->right) - height(p->left);
}

void refresh(const Link& p) {
    p->height = 1 + std::max(height(p->left), height(p->right));
}
```

The demo uses `Link` for an owning pointer to a node. After a rotation, refresh the demoted node before the promoted node.

<!-- Open examples/avl_demo.cpp. Link is std::unique_ptr<Node>. Each function shown reads a constant number of fields. Only call bf and refresh on nonempty links. -->

---

## How does input order affect tree height?

Build the two drivers in the README. Then run both with the same animal names.

```bash
words=examples/words/word_files/animals.txt
./build/bst "$words" file
./build/avl "$words" file
./build/bst "$words" sorted
./build/avl "$words" sorted
```

**Predict first.** Will sorting affect both trees equally? Repeat with the first 235 distinct adjectives.

<!-- The supplied comparison program uses extraction as its loop condition and drops duplicates before building either tree. File order and sorted order keep the same key set. Height is not elapsed time. -->

---

## Can you trust a tree drawing?

The saved integer graph contains **150 node declarations** but only **147 distinct key-based identifiers**.

A repeated key can merge two nodes in Graphviz. One saved edge even connects node 185 to itself.

```dot
digraph Example {
    n1 [label="185"]
    n2 [label="185"]
    n1 -> n2
}
```

Give each node its own ID. Keep the key in the label.

<!-- The snippet illustrates unique identifiers. It is not a claim about the topology of the original duplicate keys. The two archived AVL exports also need an outer digraph wrapper. -->

---

<!-- _class: figure -->

## Your turn. Insert 25

Identify the first unbalanced ancestor, choose the case and draw the final tree.

![Find the first imbalance after inserting 25.](../images/quiz.svg)

Which node becomes the parent of **25** after the repair?

<!-- Give students a minute. Ask for the inorder sequence before you advance. -->

---

<!-- _class: figure -->

## The repair promotes 30

BF(50) is −2 and BF(20) is +1. This is a left-right case.

![Left at 20 and right at 50 promote 30. Key 25 becomes the right child of 20.](../images/solution.svg)

**20** is the parent of 25. Inorder gives **10, 20, 25, 30, 50, 70**.

<!-- 25 ends up under 20. Its keys are in sorted order and every node has balance factor −1, 0 or +1. Ask students to verify the two subtrees independently. -->

---

<!-- _class: dark -->

## What to Remember

- At **every** node, the two heights differ by at most **1**.
- A rotation changes links, but the **inorder** sequence stays the same.
- A straight line (LL, RR) takes **one** rotation. A bend (LR, RL) takes **two**.
- Repair the **lowest** unbalanced node first.
- The height stays **O(log n)**, whatever the insertion order.

Next: **red-black trees**, which use colors to stay short.

<!-- After an insert, one repair is enough. After a removal, there may be more than one on the way up. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
