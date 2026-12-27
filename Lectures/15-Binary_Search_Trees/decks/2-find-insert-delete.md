---
marp: true
theme: msu
size: 16:9
paginate: true
title: Find, insert, delete
description: One rule, and the three operations that depend on it.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-bst-header-dark.png)

# Find, insert, delete

Binary search trees, part 2 of 3

<!-- Second of three decks, for Monday, March 8. It follows Parts 1 and 2 of the README and of main.cpp, with the same values. Leave at least half of the time for delete. -->

---

<!-- _class: dark -->

## The one rule

At **every** node:

> Everything in the left subtree is **smaller**.
> Everything in the right subtree is **larger**.

It says everything in the **subtree**, not only the child.

Our tree doesn't keep duplicates. If the value is already there, insert returns `false`.

<!-- There are other ways to deal with duplicates, such as a count in each node. What matters is that you choose one and stick to it. -->

---

<!-- _class: walk -->

## What's wrong with the second tree?

![In the second tree, 40 was changed to 55. 55 is below 30, in the left subtree of 50.](../images/rule.svg)

55 is larger than its parent, 30, so that pair looks fine. But a search for 55 goes **right** at 50, and never finds it.

<!-- Ask before you point to it. This is also why a function that checks a tree can't only compare each node with its children. Writing that function is an exercise in the README. -->

---

<!-- _class: walk -->

## Find 60

![The path so far. The parts we can skip are faded.](../images/find-1.svg)

Start at the root. 60 is larger, so the whole left side is **out**.

<!-- We never look at 20, 30, or 40. That is where the speed comes from. -->

---

<!-- _class: walk -->

## Look at 70

![The path so far. The parts we can skip are faded.](../images/find-2.svg)

60 is smaller, so go left. Now 80 is out too.

<!-- Ask which way to go. -->

---

<!-- _class: walk -->

## Look at 60

![The path so far. The parts we can skip are faded.](../images/find-3.svg)

Found it, after **3** nodes.

<!-- What if we were looking for 65? We would go right from 60, and fall off the tree. That is the only place 65 could be, so we know that it is not there. -->

---

## Find, in code

```cpp
Node<T> *node = root;
while (node) {
    if (key == node->data) {
        return true;
    }
    node = (key < node->data) ? node->left : node->right;
}
return false;
```

We only ever go one way, so a **loop** is enough. We visit at most one node on each level, so it takes **O(height)**.

<!-- Bst.hpp has the same loop, and it also counts the nodes. Traversals need recursion, or a stack, because they have to come back for the other side. -->

---

<!-- _class: walk -->

## Insert 65

![The path to the place where 65 belongs.](../images/insert-1.svg)

Search for it. The place where you fall off the tree is where it **belongs**.

<!-- The dashed circle is where it will end up. Ask the class to find it first. -->

---

<!-- _class: walk -->

## Look at 70

![The path to the place where 65 belongs.](../images/insert-2.svg)

65 is smaller. Go left.

<!-- Ask which way to go. -->

---

<!-- _class: walk -->

## Look at 60

![The path to the place where 65 belongs.](../images/insert-3.svg)

65 is larger, but 60 has no right child.

<!-- This is where a search for 65 would fail. -->

---

<!-- _class: walk -->

## Attach it

![The path to the place where 65 belongs.](../images/insert-4.svg)

A new value always becomes a **leaf**. Nothing else moves.

<!-- Then ask: could there be another place for 65 in this tree? As a new leaf, no. There is one empty spot for each gap between the values. -->

---

## Insert, in code

```cpp
bool Insert(Node<T> *&node, const T &value) {
    if (!node) {
        node = new Node<T>(value);
        size++;
        return true;
    }
    if (value < node->data) return Insert(node->left, value);
    if (node->data < value) return Insert(node->right, value);
    return false;                       // it's here already
}
```

How can `node = new Node<T>(value)` change the **tree**? Look at the `&`.

<!-- It uses only the less-than sign, twice, so that a type needs as little as possible. If neither one is smaller, they are equal. -->

---

<!-- _class: walk -->

## Why there is an &

![With the ampersand, node is the right link of 60. Without it, node is a copy.](../images/reference.svg)

`node` isn't a copy of the link. It **is** the link.

<!-- Without the &, it still compiles. The tree stays empty, and every node leaks. Let students try it with the demo. The other ways to do it are to return the new pointer, or to keep track of the parent in a loop. -->

---

## Delete: three cases

Find the node first. Then count its **children**.

| Children | What to do |
| ---: | --- |
| 0 | Remove it. Its parent's link becomes null. |
| 1 | Its parent links to that child. |
| 2 | Put another value in the node, and remove **that** value's old node. |

The rule has to hold when you're done.

<!-- Start with the tree that has 65 in it. -->

---

<!-- _class: walk -->

## Case 1: delete 20, a leaf

![20 is gone, and the left link of 30 is null.](../images/delete-leaf.svg)

Nobody is below it, so nobody else has to move.

<!-- The parent's link has to be changed. If you only delete the node, 30 still points to memory that's gone. -->

---

<!-- _class: walk -->

## Case 2: delete 30, with one child

![50 links straight to 40.](../images/delete-one.svg)

40 moves up, with everything below it. It's still smaller than 50, because all of this was on the **left** of 50.

<!-- It's the same as removing from a linked list. Even if 40 had a big subtree, only one link would change. -->

---

## One piece of code for both

```cpp
Node<T> *old = node;
node = node->left ? node->left : node->right;
delete old;
size--;
```

- With one child, `node` becomes that child.
- With no children, both links are null, so `node` becomes **null**.

`node` is a reference to the parent's link again.

<!-- Why do we need old? After the second line, node points to the child, so we would delete the wrong one. -->

---

<!-- _class: walk -->

## Case 3: delete 50, with two children

![Deleting 50 with its inorder successor, 60.](../images/delete-two-1.svg)

What could go in the root? It has to be larger than 40, and smaller than everything else.

<!-- 50 has two subtrees, but its parent has only one link. So we keep the node and change its value. The smallest value on the right side is called the inorder successor, because it comes right after 50 in the inorder. -->

---

<!-- _class: walk -->

## Take the successor out

![Deleting 50 with its inorder successor, 60.](../images/delete-two-2.svg)

A **successor** never has a left child, so taking it out is always case 1 or case 2.

<!-- If 60 had a left child, that child would be smaller than 60, and it would be the successor instead. -->

---

<!-- _class: walk -->

## Copy it in

![Deleting 50 with its inorder successor, 60.](../images/delete-two-3.svg)

Check: 40 is smaller than 60, and 65, 70, and 80 are larger.

<!-- Ask whether another value would work as well. That is question 5 in the README. The answer is the largest value in the left subtree. -->

---

## Case 3, in code

```cpp
Node<T> *successor = node->right;       // right once
while (successor->left) {
    successor = successor->left;        // then left, as far as you can
}
T value = successor->data;
Delete(node->right, value);             // case 1 or 2
node->data = value;
```

Finding the node, finding the successor, and taking it out all go **down** the tree. So delete is **O(height)** too.

<!-- We copy the value before we delete the successor's node, because the node is gone afterward. The search starts at node->right, not at the root. -->

---

## Your turn

Start with the tree from the end of part 1:

> 40, 15, 60, 10, 25, 50, 75, 20

1. Which nodes does a search for 55 visit?
2. Insert 30. Where does it go?
3. Delete 10. Which case is it?
4. Delete 15. Which case is it now?
5. Delete 40. What's the new root? Draw the tree.

<!-- 1. 40, 60, 50, and then it falls off to the right. 2. The right child of 25. 3. A leaf, case 1. 4. One child, 25, because 10 is gone. 25 moves up, with 20 and 30. 5. Two children. The successor is 50, a leaf. The root is 50, with 25 and 60 below it. 25 has 20 and 30, and 60 has only 75. Preorder: 50 25 20 30 60 75. -->

---

<!-- _class: dark -->

## What to Remember

- The rule is about whole **subtrees**.
- **Find**: each step throws away one side.
- **Insert**: where the search falls off.
- **Delete**: count the children. With two, use the **successor**.
- All three take **O(height)**.

Next: how tall does the tree **get**?

<!-- The demo saves a drawing of each delete in examples/output. Bst.hpp is the file to study. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
