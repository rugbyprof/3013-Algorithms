---
marp: true
theme: msu
size: 16:9
paginate: true
title: Fibonacci heaps
description: A lazy priority queue, traced step by step, with amortized analysis and a race against the binary heap.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-fibonacci-heaps-dark.png)

<!-- _class: title -->


## Fibonacci heaps

What if a priority queue put off its work as long as it could?

<!-- Students should already know the binary heap: heap order, bubble up, bubble down, and O(log n) insert and remove. This lecture updates the older PowerPoint, which was borrowed from Kevin Wayne at Princeton. -->

---

## Dijkstra's algorithm has a problem

For V vertices and E edges, it calls:

| Operation   |     How often | Binary heap |
| ----------- | ------------: | ----------: |
| extractMin  |       V times |    O(log V) |
| decreaseKey | up to E times |    O(log V) |

A graph can have far more edges than vertices, so **decreaseKey** dominates.

> Making decreaseKey O(1) turns O((V + E) log V) into O(E + V log V).

<!-- decreaseKey happens when we find a shorter path to a vertex that is already waiting in the queue. With 3,000 vertices a graph can have 9 million edges. This was the original motivation: Fredman and Tarjan, developed in 1984 and published in 1987. -->

---

<!-- _class: compact -->

## The goal

| Operation   | Linked list | Binary heap | Binomial heap | Fibonacci heap* |
| ----------- | ----------: | ----------: | ------------: | --------------: |
| insert      |           1 |       log n |         log n |           **1** |
| find min    |           n |           1 |         log n |           **1** |
| extractMin  |           n |       log n |         log n |           log n |
| merge       |           1 |           n |         log n |           **1** |
| decreaseKey |           1 |       log n |         log n |           **1** |
| remove      |           1 |       log n |         log n |           log n |

\* Amortized, which we'll define soon.

<!-- Point out that only the operations that take something out cost log n. Why can't everything be O(1)? If insert and extractMin were both O(1), we could sort n items by comparisons in O(n), and that is impossible. decreaseKey and remove assume we already have a pointer to the node, and the linked list is unsorted and doubly linked. The older PowerPoint lists n for removing from a linked list, which is the cost if you have to search for the item first. -->

---

<!-- _class: walk -->

## A Fibonacci heap is a list of trees

![Three trees with roots 5, 7, and 30. Node 18 is marked.](../images/decrease-1b.svg)

- In each tree, a parent is **never larger** than its children.
- The roots form a list. We keep a pointer to the **smallest root**.
- Some nodes are **marked** (dark). We'll see why later.

<!-- Ask where the minimum of the whole heap has to be. Each tree's minimum is its root, so the overall minimum is the smallest root. Nodes can have any number of children, and nothing requires the trees to be balanced. -->

---

<!-- _class: split -->

## How the nodes are linked

![Node 7 points to one child. The children point to their parent and to each other in a circle.](../images/pointers.svg)

### Circles everywhere

Siblings form a **circular, doubly linked list**. The parent points to just one of them.

The roots are linked the same way.

With circles, adding, removing, or joining lists takes a few pointer changes, however long they are.

<!-- Have students count the pointer changes to join two circles: four. A binary heap in an array can't do this. Moving a subtree would mean moving every item in it. -->

---

## The node in C++

~~~cpp
template <typename T>
struct FibNode {
    T key;
    int degree = 0;               // how many children
    bool marked = false;
    FibNode *parent = nullptr;
    FibNode *child = nullptr;     // any one child
    FibNode *left = this;         // a circle of one
    FibNode *right = this;
};
~~~

> A node by itself points to **itself**, not to null.

<!-- The older program, examples/find_the_bugs.cpp, starts left and right at nullptr, and it crashes on the second insert. We'll come back to it. -->

---

<!-- _class: dark -->

## The big idea: be lazy

A binary heap tidies up after **every** operation.

A Fibonacci heap drops new items in a pile and leaves them there. It tidies up only when it must, in **extractMin**.

How messy can we let it get, and who pays for the cleanup?

<!-- The dishes analogy works well: washing each plate as you use it, or letting them pile up until you need a clean one. -->

---

<!-- _class: walk -->

## Insert: add a one-node tree

![Three single-node trees: 7, 23, 21](../images/insert-1.svg)

Insert **3**. It joins the end of the root list, and min moves if the new key is smaller.

![3 is now the minimum, followed by 7, 23, 21](../images/insert-2.svg)

No comparisons except with min. That's **O(1)**.

<!-- The list is a circle, so "the end" means just left of min. We always draw the list starting at min, which is why 3 appears first. -->

---

<!-- _class: walk -->

## Ten inserts, ten trees

![Ten single-node trees with 3 as the minimum](../images/insert-3.svg)

After inserting 23, 7, 21, 3, 17, 24, 18, 52, 38, and 30, this is just a linked list.

> We have done almost no work, and we have an almost useless heap.

<!-- This is the mess. Keep this picture in mind: it is the starting point for extractMin. -->

---

<!-- _class: walk -->

## Merge: join the two circles

![Two heaps above, and one combined root list below](../images/merge.svg)

Connect the root lists and keep the smaller min. Also **O(1)**.

<!-- Merging two binary heaps takes O(n), because their arrays have to be copied and rebuilt. Insert is really a merge with a heap of one node. -->

---

<!-- _class: walk -->

## extractMin: now we clean up

1. Move the minimum's children to the root list.
2. Remove the minimum.
3. **Consolidate:** combine trees until every root has a different degree.

Remove 3. It has no children, so nine trees are left. But which one is smallest now?

![Nine single-node trees](../images/extract-0.svg)

<!-- We have to look at every root to find the new minimum. Since we must do that anyway, we use the trip to tidy up. -->

---

## Consolidating works like binary addition

Keep a table with one slot for each degree. Visit each root:

- If the slot for its degree is **empty**, put the tree there.
- If it's **taken**, link the two trees. The larger root becomes a child of the smaller. The new tree has one more child, so **check the next slot**.

> Two trees of degree 1 make one tree of degree 2. That's a carry.

<!-- With single nodes, a tree of degree d has exactly 2^d nodes, so nine nodes end up as 1001 in binary: one tree of 8 and one of 1. That exact power of two is only guaranteed when nothing has been cut. -->

---

<!-- _class: walk -->

## Visit 7 and 23

![7 now has child 23. The table holds 7 in slot 1.](../images/extract-1.svg)

7 goes in slot 0. Then 23 also has degree 0, so they link. **7 < 23**, so 7 stays on top.

<!-- Gold marks the tree we just placed. The table is at the bottom. -->

---

<!-- _class: walk -->

## Visit 21 and 17

![7 now has children 23 and 17, and 17 has child 21. The table holds 7 in slot 2.](../images/extract-2.svg)

17 links with 21, which makes a tree of degree 1. Slot 1 holds 7, so they **link again**.

<!-- This is the first double link, like a carry that causes another carry. 17 goes on top of 21 even though 21 was visited first. -->

---

<!-- _class: walk -->

## Visit 24 and 18

![7 is in slot 2 and 18, with child 24, is in slot 1](../images/extract-3.svg)

18 links with 24. Slot 1 is empty, so it stops there.

<!-- Ask students to predict the next slide. 52 goes in slot 0, then 38 sets off a chain. -->

---

<!-- _class: walk -->

## Visit 52 and 38

![A single tree of eight nodes rooted at 7 in slot 3, with 30 still waiting](../images/extract-4.svg)

Three links in a row: 38 with 52, then with 18, then with 7.

<!-- 38 takes 52. That tree has degree 1, and so does 18's, so 38 goes under 18. That has degree 2, and so does 7's, so 18 goes under 7. -->

---

<!-- _class: walk -->

## Visit 30, and we're done

![Two trees, 7 and 30, with 7 as the minimum](../images/extract-done.svg)

Ten trees became **two**. The next extractMin will have very little to do.

<!-- 7 links took place: 9 roots went down to 2, and every link removes one root. We find the new min while rebuilding the root list from the table. -->

---

## Consolidating in C++

~~~cpp
for (Node *tree : roots) {                    // a copy of the root list
    unlink(tree);
    while (true) {
        if (tree->degree >= (int)byDegree.size())
            byDegree.resize(tree->degree + 1, nullptr);
        Node *other = byDegree[tree->degree];
        if (!other) break;                    // the slot is free
        byDegree[tree->degree] = nullptr;
        tree = link(other, tree);             // degree goes up by one
    }
    byDegree[tree->degree] = tree;
}
~~~

> Copy the roots first. Linking changes the list while you walk through it.

<!-- Walking a circular list while removing nodes from it is where most student implementations go wrong. After this loop, we add every tree in the table back to an empty root list. -->

---

## decreaseKey: cut it loose

In a binary heap, a smaller key bubbles up. Here, we just **cut** it off.

- **Still at least as large as its parent?** Change the key and stop.
- **Smaller than its parent?** Move it, with everything below it, to the root list.

Changing 52 to 40 is the easy case, because its parent is 38.

> But if we cut too freely, trees could end up tall and thin, or wide and nearly empty.

<!-- Cutting takes a few pointer changes, so it's O(1). The next slides show the rule that keeps the trees healthy. -->

---

<!-- _class: walk -->

## Decrease 24 to 5: cut and mark

![5 is a child of 18, which breaks heap order](../images/decrease-1a.svg)

5 is smaller than its parent, 18. Cut it and move it to the root list. Then **mark 18**, because it has lost a child.

<!-- The mark is a warning: one child lost. It costs nothing now. -->

---

<!-- _class: walk -->

## After the cut

![5 is a root and the new minimum. 18 is marked.](../images/decrease-1b.svg)

5 is the new minimum. 18 is marked, and it still has one child.

> A node may lose **one** child. If it loses a second, it gets cut too.

<!-- The mark means "has lost a child since it was linked to its current parent." -->

---

<!-- _class: walk -->

## Decrease 38 to 10: a second loss

![10 is a child of 18, which is already marked](../images/decrease-2a.svg)

10 is smaller than 18, so we cut it, along with its child 40. But 18 is **already marked**.

<!-- Ask what happens to 18. Its key is fine compared with 7. It gets cut only because it has lost too many children. -->

---

<!-- _class: walk -->

## The cut cascades

![10 is a root. 18 is still under 7 and marked.](../images/decrease-2b.svg)

18 has now lost **two** children, so it has to go as well.

<!-- The first cut is done. Now cascadingCut looks at 18, finds it marked, and cuts it. -->

---

<!-- _class: walk -->

## 18 becomes a root

![18 is a root and is not marked](../images/decrease-2c.svg)

Its mark is cleared. Its old parent, 7, is a root, so the cascade stops.

> Roots are never marked. They have no parent to be cut from.

<!-- Then we look at 18's old parent, 7. If 7 were marked we'd continue upward. If it were unmarked we'd mark it. It is a root, so we stop. -->

---

## Cascading cuts in C++

~~~cpp
void cascadingCut(Node *node) {
    while (node->parent) {            // roots can lose any number
        if (!node->marked) {
            node->marked = true;      // first loss: just a warning
            return;
        }
        Node *parent = node->parent;
        cut(node);                    // second loss: cut, clear the mark
        node = parent;
    }
}
~~~

To **remove** any node: cut it, call it the minimum, and call extractMin.

<!-- Save the parent before the cut, because cut sets node->parent to null. Textbooks describe remove as decreaseKey to negative infinity and then extractMin. Doing the cut directly avoids needing an infinity for every key type. -->

---

## Amortized cost

**Amortized cost** is the average cost per operation over the worst possible *sequence* of operations.

You already know an example. When a <code>vector</code> is full, it doubles:

- Most calls to <code>push_back</code> are O(1).
- Once in a while, one copies all n items.
- Any n calls together take O(n), so each is **O(1) amortized**.

> This is not the same as average case. No luck is involved.

<!-- Average case assumes something about random input. Amortized is a guarantee about any sequence. It doesn't protect a single operation, though: one extractMin really can take O(n). -->

---

<!-- _class: compact -->

## Potential: work saved up for later

We measure the mess in the heap:

~~~text
potential = number of trees + 2 × number of marked nodes
~~~

**Amortized cost = actual work + change in potential**

| Step in our example | Trees | Marked | Potential |
| ------------------- | ----: | -----: | --------: |
| Ten inserts         |    10 |      0 |        10 |
| extractMin          |     2 |      0 |         2 |
| Decrease 24 to 5    |     3 |      1 |         5 |
| Decrease 38 to 10   |     5 |      0 |         5 |

<!-- Think of potential as a bank balance. Cheap operations make deposits. Expensive ones spend them. It starts at 0 and is never negative, so total amortized cost is at least total actual cost. -->

---

## Who pays for what?

| Operation           | Actual work | Change in potential   | Amortized |
| ------------------- | ----------- | --------------------- | --------- |
| insert              | 1           | +1, one new tree      | **O(1)**  |
| merge               | 1           | 0                     | **O(1)**  |
| extractMin          | D + trees   | at most D + 1 − trees | **O(D)**  |
| decreaseKey, c cuts | c           | at most 4 − c         | **O(1)**  |

D is the largest degree in the heap. The *trees* cancel, and so do the *cuts*.

> Why **2** × marked? One pays for the cut. One pays for the new tree it makes.

<!-- decreaseKey with c cuts: c new trees, c - 1 marks cleared, and at most 1 new mark. So the change is at most c + 2(1 - (c - 1)) = 4 - c. In our example c = 2, two new trees and one mark cleared: +2 - 2 = 0, and the potential stayed at 5. extractMin: after consolidating there are at most D + 1 trees, one for each degree. -->

---

<!-- _class: walk -->

## Finally: why "Fibonacci"?

How few nodes can a tree have if its root has degree d?

![Smallest trees: degree 0 has 1 node, degree 1 has 2, degree 2 has 3, degree 3 has 5, degree 4 has 8](../images/smallest-trees.svg)

**1, 2, 3, 5, 8.** Each is the sum of the two before it.

<!-- When the i-th child was linked, its parent already had at least i - 1 children, and trees only link when degrees match, so the child also had degree at least i - 1. It can lose one child before being cut, so its degree is still at least i - 2. That gives these trees. Look at degree 4: it is the degree 3 tree with one more child, which is the degree 2 tree. -->

---

## So degrees stay small

Fibonacci numbers grow exponentially. A tree with a large degree needs a huge number of nodes, so D is **O(log n)**.

A heap with **one billion** nodes can't have a node with more than **42** children.

That's what the marking rule buys us:

- Without it, a root could have many children and hardly any nodes.
- Then D could be large, and extractMin would be slow.

> extractMin is O(D), and D is O(log n), so extractMin is **O(log n)** amortized.

<!-- F(44) = 701,408,733 and F(45) = 1,134,903,170. A node of degree d needs at least F(d + 2) nodes, so d + 2 is at most 44. More generally, D is at most about 1.44 log2 n. -->

---

## Watching the cost even out

Insert 1,000 keys, then call extractMin until the heap is empty.

| Call                 | Roots visited |
| -------------------- | ------------: |
| extractMin 1         |       **999** |
| extractMin 2         |            15 |
| extractMin 3         |            15 |
| extractMin 4         |            14 |
| Average of all 1,000 |      **12.2** |

One slow call pays for a thousand lazy inserts.

<!-- From make run in the examples folder. log2 of 1000 is about 10. Ask: would you use this in the brakes of a car? The worst single call is O(n), so it's a poor choice when every operation has a deadline. -->

---

<!-- _class: compact -->

## Is it actually faster?

Dijkstra's algorithm on random graphs, in milliseconds:

| Vertices |     Edges | Binary heap | Fibonacci heap |
| -------: | --------: | ----------: | -------------: |
|  100,000 |   500,000 |      **13** |             55 |
|   20,000 | 2,000,000 |       **8** |             12 |
|    3,000 | 9,000,000 |           6 |          **5** |

- A binary heap is one array. A Fibonacci heap is scattered nodes with four pointers each, which is hard on the cache.
- Random graphs call decreaseKey far less often than the worst case.

> A better big-O doesn't guarantee a faster program.

<!-- From make race. Times are the median of five runs on one computer, so expect yours to differ. The 9-million-edge graph needed only about 20,000 decreaseKeys. The binary heap version uses std::priority_queue and inserts duplicates instead of decreasing keys. -->

---

## When would you use one?

| Situation                                | Choose                         |
| ---------------------------------------- | ------------------------------ |
| A general priority queue                 | Binary heap                    |
| Shortest paths on most graphs            | Binary heap                    |
| Very dense graphs, or costly comparisons | Worth testing a Fibonacci heap |
| Every operation has a deadline           | Binary heap                    |
| Proving that an algorithm is fast        | Fibonacci heap                 |

The ideas matter more than the structure: **put off work**, **clean up in batches**, and **measure the average over a sequence**.

<!-- Pairing heaps are a simpler relative that usually does better in practice. Fibonacci heaps still appear in the best known bounds for shortest paths and minimum spanning trees. -->

---

## Find the bug

This is from the older <code>find_the_bugs.cpp</code>. It crashes on the second insert. Why?

~~~cpp
FibNode(int k) {
    key = k;
    parent = child = left = right = nullptr;
}

void insert_node_(FibNode *node, FibNode *root) {
    node->left = root->left;
    node->right = root;
    root->left->right = node;
    root->left = node;
}
~~~

<!-- root->left is null for a node by itself, so root->left->right follows a null pointer. The first insert doesn't call insert_node_, so it works. The fix is to start with left = right = this. That isn't the only bug in the file: the README lists the others. -->

---

<!-- _class: dark -->

## Try these by hand

1. Insert 13 keys, then call extractMin. How many trees are left?
2. In **7(23 17(21) 18(24 38(52))) 30**, decrease 21 to 16. What changes?
3. Call extractMin on the heap we finished with: **5 7(23 17(21)) 30 10(40) 18**
4. How few nodes can a tree have if its root has degree 5?

<!-- The notation is the one printed by toString: children are in parentheses. 1: 12 nodes = 1100 in binary, so two trees, of 8 and 4. 2: 16 < 17, so 16 is cut and becomes a root, and 17 is marked. min is still 7. 3: next slide. 4: 13. -->

---

<!-- _class: walk -->

## Answer to question 3

![One tree: 7 with children 23, 17, and 10. 17 has child 21. 10 has children 40 and 18. 18 has child 30.](../images/extract-again.svg)

7 takes slot 2, 30 takes slot 0, and 10 takes slot 1. Then 18 links with **30**, then **10**, then **7**.

> All the mess from the cuts is gone. Potential drops from 5 to 1.

<!-- Slots start empty for each extractMin. 7 has degree 2 at this point because it lost 18. -->

---

<!-- _class: dark -->

## What to Remember

- Be **lazy**: insert and merge just add to the root list.
- **extractMin** cleans up, until every root has a different degree.
- **decreaseKey** cuts a node loose. A node that loses a second child is cut too.
- Amortized: extractMin is **O(log n)**, and the others are **O(1)**.
- A better Big O doesn't always mean a **faster program**.

Next: **binary search trees**.

<!-- The others are insert, merge, findMin, and decreaseKey. Removing any node uses extractMin, so it is O(log n) amortized too. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

What else could you speed up by putting off the work?
