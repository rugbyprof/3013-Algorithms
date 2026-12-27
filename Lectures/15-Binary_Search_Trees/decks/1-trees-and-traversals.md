---
marp: true
theme: msu
size: 16:9
paginate: true
title: Trees and traversals
description: The parts of a tree, and three ways to visit every node.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-bst-header-dark.png)

# Trees and traversals

Binary search trees, part 1 of 3

<!-- First of three decks. It goes with Monday, March 1: components, terminology, and traversals. The array-based version of a tree is in lecture 12. The tree 50, 30, 70, 20, 40, 60, 80 is the one in Part 1 of main.cpp, and we use it in the first two decks. -->

---

## Why bother with a tree?

| | Find | Insert, once you know where |
| --- | --- | --- |
| Sorted array | **Fast**: binary search | Slow: move everything after it |
| Linked list | Slow: start at the front | **Fast**: change two links |
| **Search tree** | **Fast**, if it's short | **Fast**: change one link |

An array is quick to search because you can jump to the middle. A list is quick to change because nothing moves.

A search tree gives you **both**.

<!-- Ask which structure they would use for a word list that keeps growing. The words 'if it's short' are the whole of the third deck. -->

---

<!-- _class: walk -->

## The parts of a tree

![50 is the root. 20, 40, 60 and 80 are leaves. 30, 20 and 40 make up a subtree.](../images/vocabulary.svg)

30 is the **left child** of 50, and 70 is the **right child**. Each node has at most two children, so it's a **binary** tree.

<!-- Pink is the left subtree of 50. Point out that a subtree is a tree too. That's why recursion works so well here. Even one leaf is a subtree. -->

---

<!-- _class: walk -->

## Levels and height

![Three levels, with 1, 2, and 4 nodes.](../images/levels.svg)

The **height** is the number of levels. This tree has height 3, and an empty tree has height 0.

<!-- Some books count edges instead, and get a number that's one smaller. Our code counts levels. Tell students which one you use on a quiz. -->

---

<!-- _class: compact -->

## How many nodes fit?

Each level holds twice as many as the one above it.

| Height | Most nodes |
| ---: | ---: |
| 1 | 1 |
| 3 | 7 |
| 10 | 1,023 |
| 20 | 1,048,575 |
| h | 2ʰ − 1 |

So a **million** values fit in a tree with only **20** levels.

<!-- Turn it around: to hold n nodes, you need at least log2(n + 1) levels, rounded up. That is where the log n in the running times comes from. -->

---

<!-- _class: walk -->

## A node has two pointers

![50 points to 30 and 70. 30 points only to 20.](../images/node.svg)

A **null** pointer means there's no subtree there. Nearly every function stops when it gets to one.

<!-- Compare it with a doubly linked list node, which also has two pointers. The difference is what they mean. A tree with n nodes has n + 1 null pointers. Count them here: 4 nodes and 5 nulls. -->

---

## In C++

```cpp
template <typename T>
struct Node {
    T data;
    Node *left;
    Node *right;
    Node(const T &x) : data(x), left(nullptr), right(nullptr) {}
};
```

`T` stands for a type. `Bst<int>` holds numbers and `Bst<string>` holds words, with the same code.

The whole tree is one pointer, `root`. An empty tree is `nullptr`.

<!-- This is from Bst.hpp. If the constructor didn't set the pointers to nullptr, they would hold garbage, and every test for null would be wrong. -->

---

<!-- _class: dark -->

## Visiting every node

A **traversal** visits each node once. There are three things to do at a node:

- visit the **node** itself
- go through the **left** subtree
- go through the **right** subtree

Left always comes before right. The name says when you visit the **node**:

> **Pre**order: first. **In**order: in between. **Post**order: last.

<!-- Visit can mean print, count, copy, or delete. -->

---

## The code is three lines

```cpp
void InOrder(Node<T> *node) const {
    if (!node) {
        return;
    }
    InOrder(node->left);
    cout << node->data << " ";
    InOrder(node->right);
}
```

For preorder, move the `cout` up. For postorder, move it down. Nothing else changes.

<!-- Ask what the base case is. Checking for null at the top is simpler than checking each child before the call. -->

---

<!-- _class: walk -->

## Inorder: where does it start?

![The tree, the output so far, and the open calls.](../images/inorder-0.svg)

Where will the first number be printed? Follow the code.

<!-- Let the class vote. A common wrong answer is 50. The call at 50 goes left before it prints. -->

---

<!-- _class: walk -->

## Visit 20

![The tree, the output so far, and the open calls.](../images/inorder-1.svg)

Go left until there is no left child. **20** is first.

<!-- Three calls have started, and none is finished. The chips show the call stack. -->

---

<!-- _class: walk -->

## Visit 30

![The tree, the output so far, and the open calls.](../images/inorder-2.svg)

The left side of 30 is done, so print **30**.

<!-- The call at 20 has returned. Pink means a call that has started but has not printed yet. -->

---

<!-- _class: walk -->

## Visit 40

![The tree, the output so far, and the open calls.](../images/inorder-3.svg)

Then the right side of 30.

<!-- The call at 30 is still open. It finishes when 40 does. -->

---

<!-- _class: walk -->

## Visit 50

![The tree, the output so far, and the open calls.](../images/inorder-4.svg)

Everything on the left is done. **Now** print the root.

<!-- Everything smaller than 50 has been printed. That is why the output is sorted. -->

---

<!-- _class: walk -->

## Visit 60

![The tree, the output so far, and the open calls.](../images/inorder-5.svg)

Into the right side, and left as far as we can.

<!-- 60 comes before 70 for the same reason that 20 came before 30. -->

---

<!-- _class: walk -->

## Visit 70

![The tree, the output so far, and the open calls.](../images/inorder-6.svg)

Then 70.

<!-- Ask which one is next. -->

---

<!-- _class: walk -->

## Visit 80

![The tree, the output so far, and the open calls.](../images/inorder-7.svg)

**20 30 40 50 60 70 80**. Inorder gives sorted order.

<!-- It works only because this is a search tree. In a tree with no rule, inorder still visits everything, but not in sorted order. -->

---

<!-- _class: walk -->

## All three, side by side

![Preorder is 50 30 20 40 70 60 80. Inorder is 20 30 40 50 60 70 80. Postorder is 20 40 30 60 80 70 50.](../images/three-orders.svg)

The red numbers show the order. The root is **first** in preorder, and **last** in postorder.

<!-- Do preorder and postorder on the board before you show this. The leaves come in the same order in all three: 20, 40, 60, 80. -->

---

<!-- _class: compact -->

## What are they good for?

| Traversal | Use it to |
| --- | --- |
| Preorder | Copy a tree. Insert the values in this order, and you get the same shape. |
| Inorder | Get the values in sorted order. |
| Postorder | Delete a tree. The children go before their parent. |

All three are **O(n)**, because they visit every node once.

There's also **level order**, from the top down: 50, 30, 70, 20, 40, 60, 80. It uses a queue instead of recursion.

<!-- If you delete a node first, you lose the only pointers to its children. Clear in Bst.hpp is a postorder traversal. Level order is the same idea as breadth-first search, in lecture 22. Writing it is an exercise in the README, so don't show the code. -->

---

## Your turn

Insert these into an empty tree, in this order. Smaller goes left, and larger goes right.

> 40, 15, 60, 10, 25, 50, 75, 20

1. Draw the tree. What's its height?
2. Which nodes are leaves?
3. Write the preorder, inorder, and postorder.
4. Which one could you write without drawing the tree?

<!-- 1. Height 4. 40 has 15 and 60. 15 has 10 and 25. 60 has 50 and 75. 20 is the left child of 25. 2. 10, 20, 50, 75. 3. Pre: 40 15 10 25 20 60 50 75. In: 10 15 20 25 40 50 60 75. Post: 10 20 25 15 50 75 60 40. 4. Inorder, because it's just the sorted values. -->

---

<!-- _class: dark -->

## What to Remember

- A tree is a root with a left subtree and a right subtree, and each of those is a **tree** too.
- Height h holds at most **2ʰ − 1** nodes.
- **Pre, in, post** says when you visit the node.
- **Inorder** of a search tree is sorted.

Next: how to **find, insert, and delete**.

<!-- If there's time, run make run and look at Part 1. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
