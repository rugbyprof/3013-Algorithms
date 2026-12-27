---
marp: true
theme: msu
size: 16:9
paginate: true
title: Inserting
description: Paint it red, look at the uncle, and fix it if you have to.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---


<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-red-black-trees-dark.png)

<!-- _class: title -->

### RED-BLACK TREES 2 OF 3

## Inserting

Five cases. Two of them take no work at all.

<!-- Second of three decks. The case numbers are the ones in the PowerPoint and on the older worksheet. The example, inserting 15, is the PowerPoint's too. make demo prints the same steps. -->

---

## Start like any search tree

Walk down, and add the new node at the bottom. What **color** should it be?

- **Black** adds one to the blacks on just one path. That breaks rule 5, and it affects the whole tree.
- **Red** changes no black counts. It can break rule 4, but only if its **parent** is red.

So paint it **red**, and check the parent.

<!-- A new red root breaks rule 2, but that's easy to fix. A problem between a node and its parent is local, and we can work on it in one place. -->

---

<!-- _class: compact -->

## Who to look at

**x** is the node that might be a problem. **P** is its parent, **G** is its grandparent, and **U** is its uncle, G's other child.

1. x is the **root**: paint it black. Done.
2. P is **black**: nothing is wrong. Done.
3. P is red and U is **red**: change colors, then check G.
4. P is red, U is black, and x is on the **inside**: rotate, then do case 5.
5. P is red, U is black, and x is on the **outside**: rotate and change colors. Done.

<!-- An empty uncle counts as black. If P is red, then G exists and is black, because a red node is never the root and never has a red parent. So the uncle is the only one we need to look at. -->

---

<!-- _class: walk -->

## Case 3: the uncle is red

![5 is inserted under red 10. The uncle 30 is red, and the grandparent 20 is black. Then 10 and 30 turn black, and 20 turns red.](../images/case-3.svg)

Paint **P** and **U** black, and **G** red. Every path through G has the same number of blacks as before.

But now G is red. What if **its** parent is red too?

<!-- Then G is the new x, and we start over from there. That's the only case that can move up the tree. Here G's parent is 40, which is black, so we're done. If G is the root, case 1 paints it black again. -->

---

<!-- _class: walk -->

## Case 5: a straight line

![5 is under red 10, which is under 20. After a right rotation, 10 is on top and black, with red children 5 and 20.](../images/case-5.svg)

x, P, and G are in a line, and U is black. Rotate at **G**, so P goes on top. Then swap the colors of P and G.

The top is black, as before, so **nothing above has to change**.

<!-- This is the AVL left-left case, with colors. Paths through here still have one black node at the top, so rule 5 holds. We're done, however tall the tree is. -->

---

<!-- _class: walk -->

## Case 4: a bend

![15 is the right child of 10, which is the left child of 20. After a left rotation at 10, 15 is above 10 in a straight line.](../images/case-4.svg)

x is on the **inside**, between P and G. Rotate at **P** to make a straight line. No colors change.

That's **case 5** now, with the old parent as x.

<!-- This is the AVL left-right case. It isn't finished after one rotation: there are still two reds in a row. Case 4 always goes straight on to case 5. Every case has a mirror image on the other side. -->

---

<!-- _class: dark -->

## Now a real one

Insert **15** into the tree from the first deck.

It goes to the right of 11. Before looking:

1. Who are P, U, and G?
2. Which case is it?
3. Will it take more than one fix?

<!-- P is 11, U is 8, G is 10. Both P and U are red, so it's case 3. And 10's parent, 18, is red, so yes. -->

---

<!-- _class: walk -->

## Before

![The example tree before inserting 15.](../images/ins-0.svg)

15 is larger than 7, smaller than 18, larger than 10, and larger than 11. So it goes to the right of 11.

<!-- Trace the walk down with the class. -->

---

<!-- _class: walk -->

## The uncle is red

![15 is red, under red 11. The uncle 8 is red, and the grandparent is 10.](../images/ins-1.svg)

**Case 3.** Paint 11 and 8 black, and 10 red.

<!-- Ask which nodes change color before you go on. -->

---

<!-- _class: walk -->

## The problem moved up

![10 is red, under red 18. The uncle 3 is black, and the grandparent is 7.](../images/ins-2.svg)

Now **10** is x, and its parent is red. The uncle is black, and x is on the **inside**: **case 4**. Rotate right at 18.

<!-- 10 is the left child of a right child. That's the bend. -->

---

<!-- _class: walk -->

## Now it is a line

![18 is under 10, which is under 7, in a straight line to the right.](../images/ins-3.svg)

A straight line: **case 5**. Rotate left at 7, then paint 10 black and 7 red.

<!-- 8 has to move. It's bigger than 7 and smaller than 10, so it becomes 7's right child, as in any rotation. -->

---

<!-- _class: walk -->

## Done

![10 is the root. 7 and 18 are red.](../images/ins-4.svg)

Done. One change of colors and **two rotations**. Check rules 4 and 5.

<!-- Every path has two black nodes. It was five levels tall for a moment, and now it's four. -->

---

<!-- _class: compact -->

## In code

```cpp
void fixInsert(Node *x) {
    if (!x->parent) { x->color = BLACK; return; }                  // case 1
    Node *p = x->parent;
    if (!red(p)) return;                                           // case 2
    Node *g = p->parent;
    Node *u = p == g->left ? g->right : g->left;
    if (red(u)) {                                                  // case 3
        p->color = u->color = BLACK;
        g->color = RED;
        return fixInsert(g);
    }
    // the uncle is black: cases 4 and 5
```

<!-- red(u) is false for nullptr, so an empty uncle counts as black with no special case. These nodes have parent pointers, so the rotations have more links to fix than the ones in 03-Tree_Rotations.md. The full version is in rb_tree.hpp. -->

---

<!-- _class: compact -->

## In code: the black uncle

```cpp
    if (p == g->left && x == p->right) {            // case 4: a bend
        rotateLeft(p);
        p = x;
    } else if (p == g->right && x == p->left) {
        rotateRight(p);
        p = x;
    }
    p->color = BLACK;                               // case 5: a line
    g->color = RED;
    if (p == g->left) rotateRight(g);
    else rotateLeft(g);
}
```

Case 4 doesn't return. It falls into **case 5**.

<!-- After the first rotation, x is on top of its old parent, so x plays the part of P in case 5. That's what p = x is for. Forgetting it is a common mistake. -->

---

<!-- _class: walk -->

## What about sorted input?

![Inserting 1 to 5 in order. The tree is rebalanced at 3, and recolored at 4.](../images/sorted-0.svg)

In a plain search tree, this is a straight line. Which cases do you see?

<!-- Adding 3 is case 5, with an empty uncle. Adding 4 is case 3, then case 1: the root turns red and right back to black. Adding 5 is case 5 again. -->

---

<!-- _class: walk -->

## It leans, but it stays short

![1 to 10 inserted in order gives a tree with five levels. The right side is deeper.](../images/sorted-1.svg)

10 keys in order take **5** levels, and an AVL tree would take 4. The right side is deeper, and no rule is broken.

<!-- Count the blacks on the path to 1 and on the path to 10. They're the same: 4, 2, 1 and 4, 6, 9. -->

---

## What it costs

- Walk down: O(log n).
- Case 3 can go all the way up: O(log n), but it only changes **colors**.
- Cases 4 and 5 happen **once**, and then we stop.

> An insert never needs more than **two** rotations.

<!-- The test program checked this: in 120,000 random changes, no insert used more than two. An AVL insert needs at most a double rotation as well. The difference shows up when removing. -->

---

## Your turn

Start with an empty tree, and insert these in order. Which case is each one?

**30, 10, 20, 40, 5, 50**

Draw the tree, with colors, after each insert.

<!-- 30: case 1. 10: case 2. 20: case 4 then 5, and 20 becomes the root. 40: case 3 then case 1. 5: case 2. 50: case 5, a left rotation at 30. The answer: 20 black; 10 black with 5 red on its left; 40 black with 30 and 50 red. There are more to practice in the insertion handout and the worksheet. -->

---

<!-- _class: dark -->

## What to Remember

- New nodes are **red**.
- Red uncle: change **colors**, and move up.
- Black uncle: **rotate**, and stop.
- A bend becomes a line first.

Next: removing, which is harder.

<!-- The handout, handouts/insertion-handout.md, has four single inserts and makes a good in-class exercise here. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
