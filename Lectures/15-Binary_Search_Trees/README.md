<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L15-Binary_Search_Trees
name: L15-Binary_Search_Trees
title: Binary Search Trees
description: Finding one word in an unsorted list of 128,325 words can take 128,325
  comparisons. A binary search tree needs only 17 comparisons. This lesson discussed
  how a binary search tree works.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# Binary Search Trees

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

Finding one word in an unsorted list of 128,325 words can take 128,325 comparisons. The tree in this folder holds the same words and never looks at more than 17 of them. This example shows how that works, and how the same code can become as slow as the list if you insert the values in a bad order.

## The slides

| Part | Topic | Slides | What moves |
| :---: | --- | --- | --- |
| 1 | [Trees and traversals](#the-vocabulary) | [HTML](./decks/1-trees-and-traversals.html) · [PDF](./decks/1-trees-and-traversals.pdf) · [source](./decks/1-trees-and-traversals.md) | An inorder traversal, with its open calls |
| 2 | [Find, insert, delete](#the-one-rule) | [HTML](./decks/2-find-insert-delete.html) · [PDF](./decks/2-find-insert-delete.pdf) · [source](./decks/2-find-insert-delete.md) | A find, an insert, and all three cases of delete |
| 3 | [Shape and speed](#part-3-insertion-order-matters) | [HTML](./decks/3-shape-and-speed.html) · [PDF](./decks/3-shape-and-speed.pdf) · [source](./decks/3-shape-and-speed.md) | |

Step through an animation with the arrow keys, forward or back. **Gold** marks what's happening now. GitHub shows HTML files as code, so download those to run them, or use the PDFs.

You should already know [recursion](../08-Recursion/), [linked lists](../05-Linked_List/), and [binary search](../09-Binary_Search/). After working through this lesson you should be able to:

- state the rule that makes a binary tree a *search* tree
- trace an insert, a find, and all three cases of delete by hand
- write the three depth-first traversals and say what each is good for
- explain why the cost of an operation depends on the tree's height, and why height depends on insertion order

## Run it

You need a C++17 compiler and `make`. The program opens `dictionary_balanced.txt` by name, so run it from the `examples` folder.

```bash
cd examples
make run      # compile and run
make shapes   # measure how tall trees get
make clean    # delete everything the build created
```

Without `make`, still in `examples`:

```bash
g++ -std=c++17 main.cpp -o bst
./bst
```

## What's in the folder

| File                                                 | What it is                                                                                      |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| [main.cpp](./examples/main.cpp)                               | The demo. Four functions, one for each part below.                                              |
| [Bst.hpp](./examples/Bst.hpp)                                 | The binary search tree. **This is the file to study.**                                          |
| [graphviz.h](./examples/graphviz.h)                           | Draws trees, linked lists, arrays, heaps, and hash tables. You can use it in your own programs. |
| [graphviz.md](./handouts/graphviz.md)                         | How to use `graphviz.h`, with pictures.                                                         |
| [graphviz_demo.cpp](./examples/graphviz_demo.cpp)             | A short example of each kind of drawing. Run it with `make demo`.                               |
| [dictionary_balanced.txt](./examples/dictionary_balanced.txt) | 128,325 words in a carefully chosen order.                                                      |
| [shapes.cpp](./examples/shapes.cpp)                           | Measures tree heights for shuffled and sorted values. Run it with `make shapes`.                |
| [Makefile](./examples/Makefile)                               | Build instructions.                                                                             |
| [decks/](./decks/)                                   | The three slide decks, with speaker notes.                                                      |
| [tools/figures.mjs](./tools/figures.mjs)             | Draws the figures for the slides.                                                               |

## The vocabulary

![A tree with 50 at the root, 30 and 70 below it, and 20, 40, 60, 80 as leaves](./images/1_small_tree.svg)

- The **root** is the top node, 50.
- 30 is the **left child** of 50, and 50 is the **parent** of 30.
- A **leaf** has no children. Leaves are filled in black in these drawings.
- A **subtree** is any node together with everything below it. The left subtree of 50 contains 20, 30, and 40.
- The **height** is the number of levels. This tree has height 3. An empty tree has height 0. (Some books count edges instead, which gives a number one smaller.)

### How many nodes fit?

Each level can hold twice as many nodes as the one above it: 1, then 2, then 4.

![Level 1 has at most 1 node, level 2 at most 2, and level 3 at most 4](./images/levels.svg)

Add up the levels, and a tree with height *h* holds at most 2<sup>h</sup> − 1 nodes. Ten levels hold 1,023. Twenty levels hold 1,048,575, so a million values can fit in a tree where no search takes more than 20 steps.

### Reading the drawings

In the drawings made by the demo, blue arrows go to left children and red arrows go to right children. When a node has only one child, a small dot marks the missing one.

## The one rule

> At **every** node, everything in the left subtree is smaller and everything in the right subtree is larger.

"Everything in the subtree" matters. It is not enough to compare a node with its two children. Suppose 40 were changed to 55 in the drawing above. 55 is larger than its parent, 30, so that pair looks fine. But 55 is now in the *left* subtree of 50, and a search for 55 would go right at the root and never find it.

![The second tree has 55 under 30, in the left subtree of 50, so it breaks the rule](./images/rule.svg)

This tree doesn't store duplicates. Inserting a value that is already there returns `false` and changes nothing.

## The node

```cpp
template <typename T>
struct Node {
    T data;
    Node *left;
    Node *right;
    Node(const T &x) : data(x), left(nullptr), right(nullptr) {}
};
```

Each node holds one value and two pointers. A null pointer means "no subtree here", and it is the base case for nearly every function in the class.

![50 points to 30 and 70, and 30 points to 20. Every other pointer is null](./images/node.svg)

A tree with *n* nodes always has *n* + 1 null pointers. Each one is a place where a new value could go.

`T` is a placeholder for a type. `Bst<int>` holds integers and `Bst<string>` holds words, using the same code. Any type works if it supports `<`, `==`, and `cout <<`. Because the compiler has to see a template's full code wherever it is used, the implementations are in `Bst.hpp` and there is no `Bst.cpp`.

### Why each function appears twice

```cpp
bool Insert(const T &);              // public:  main() calls this
bool Insert(Node<T> *&, const T &);  // private: does the recursion
```

The recursive version needs to know which subtree it is working on, but `main()` shouldn't be handling the tree's pointers. The public function just starts the recursion at the root.

---

## Part 1: insert, traverse, find

### Insert

To insert a value, search for it. The place where you fall off the tree is where it belongs.

```cpp
bool Bst<T>::Insert(Node<T> *&node, const T &value) {
    if (!node) {
        node = new Node<T>(value);
        size++;
        return true;
    }
    if (value < node->data) {
        return Insert(node->left, value);
    }
    if (node->data < value) {
        return Insert(node->right, value);
    }
    return false; // duplicate
}
```

Inserting 60 into a tree that already contains 50, 30, 70, 20, and 40:

1. At 50: 60 is larger, go right.
2. At 70: 60 is smaller, go left.
3. The left pointer of 70 is null. Create the node here.

New values always become leaves. Nothing already in the tree moves.

**Look closely at `Node<T> *&node`.** That is a *reference to a pointer*. In step 3, `node` isn't a copy of 70's left pointer. It *is* 70's left pointer, so assigning to `node` attaches the new node to the tree. If you remove the `&`, the program still compiles, but the new node gets attached to a local copy that disappears when the function returns. The tree stays empty and the memory leaks. Try it.

![With the ampersand, node is the right link of 60. Without it, node is a copy, and the new node is lost](./images/reference.svg)

### Traversals

A traversal visits every node once. These three use the same three steps and differ only in when the node itself is printed.

| Traversal | Order of steps        | Output for the tree above | Good for                                                                |
| --------- | --------------------- | ------------------------- | ----------------------------------------------------------------------- |
| Preorder  | **node**, left, right | `50 30 20 40 70 60 80`    | Copying a tree. Inserting values in this order rebuilds the same shape. |
| Inorder   | left, **node**, right | `20 30 40 50 60 70 80`    | Getting the values in sorted order.                                     |
| Postorder | left, right, **node** | `20 40 30 60 80 70 50`    | Deleting a tree, because children are handled before their parent.      |

Inorder comes out sorted because of the one rule: everything smaller is printed before the node, and everything larger is printed after it. This holds in every subtree.

![The visit order in each traversal. The root is first in preorder, fourth in inorder, and last in postorder](./images/three-orders.svg)

#### Following the calls

An inorder traversal starts at 50, but 50 is the fourth value printed. Here is what happens before that:

| Step | What happens | Calls not finished | Printed so far |
| :---: | --- | --- | --- |
| 1 | Go left from 50, then left from 30 | 50, 30, 20 | |
| 2 | 20 has no left child, so print it | 50, 30, 20 | `20` |
| 3 | 20 is finished. Back at 30, print it | 50, 30 | `20 30` |
| 4 | Go right to 40, and print it | 50, 30, 40 | `20 30 40` |
| 5 | 40 and 30 are finished. Back at 50, print it | 50 | `20 30 40 50` |

There is never more than one unfinished call per level (plus one that finds a null and returns). So a traversal needs memory for the *height* of the tree, not for all of its nodes.

The class uses two of these for real work. The destructor's helper, `Clear`, is a postorder traversal, and the function that draws the tree in `graphviz.h` is a preorder traversal.

### Find

```cpp
while (node) {
    visited++;
    if (key == node->data) {
        return true;
    }
    node = (key < node->data) ? node->left : node->right;
}
return false;
```

Each step discards an entire subtree without looking at it. We only ever go one way, so a loop does the job. Traversals have to come back and do the other side, which is why they are recursive.

```text
Find 60: found, visited 3 nodes
Find 65: not found, visited 3 nodes
```

The search for 65 goes 50 → 70 → 60 and then falls off the tree. We know 65 isn't there because that is the only place it could have been.

---

## Part 2: delete

Delete is the hardest operation, because removing a node can leave its children without a parent. There are three cases. The demo starts here:

![The starting tree, which also contains 65 as the right child of 60](./images/2a_before_delete.svg)

### Case 1: a leaf

Delete 20. It has no children, so its parent's pointer becomes null.

![The tree after deleting 20](./images/2b_deleted_leaf.svg)

### Case 2: one child

Delete 30. Its only child is now 40, so 50 is linked directly to 40. The rule still holds, because everything below 30 was already on the left side of 50.

![The tree after deleting 30, with 40 as the left child of 50](./images/2c_deleted_one_child.svg)

The same code handles both cases, since for a leaf the "child" is just null:

```cpp
Node<T> *old = node;
node = node->left ? node->left : node->right;
delete old;
```

`node` is a reference to the parent's pointer again, so changing it relinks the tree.

### Case 3: two children

Delete 50. Its parent has one pointer but there are two subtrees to keep, so we can't just relink. Instead we keep the node and replace its *value*.

The new value has to be larger than everything on the left and smaller than everything else on the right. The smallest value in the right subtree fits. It is called the **inorder successor**, because it comes right after 50 in the inorder traversal. To find it, go right once and then left as far as possible: 50 → 70 → 60.

1. Remove 60 from the right subtree.
2. Copy 60 into the node that held 50.

![From 50, go right to 70, then left to 60, which has no left child](./images/delete-two-1.svg)

After both steps:

![The tree after deleting 50, with 60 at the root and 65 as the left child of 70](./images/2d_deleted_two_children.svg)

Step 1 is always easy. The successor can't have a left child, because that child would be smaller and would have been the successor instead. So removing it is always case 1 or case 2. Here 60 had a right child, 65, which moved up to become the left child of 70.

```cpp
Node<T> *successor = node->right;       // right once
while (successor->left) {
    successor = successor->left;        // then left, as far as possible
}
T value = successor->data;
Delete(node->right, value);             // case 1 or 2
node->data = value;
```

The value is copied before the delete, because after it, the successor's node is gone.

---

## Part 3: insertion order matters

Both trees contain 1 through 7.

|               Inserted as `4 2 6 1 3 5 7`               |                                   Inserted as `1 2 3 4 5 6 7`                                   |
| :-----------------------------------------------------: | :---------------------------------------------------------------------------------------------: |
| ![A full tree with three levels](./images/3a_bushy.svg) | ![A chain with seven levels, each node the right child of the one above](./images/3b_chain.svg) |
|           Height 3. Finding 7 visits 3 nodes.           |                               Height 7. Finding 7 visits 7 nodes.                               |

In sorted order, every new value is the largest so far, so it always goes right. The result is a linked list that wastes a pointer per node.

Insert, find, and delete all follow one path down from the root, so their cost is limited by the height *h*:

| Operation              | In general | Balanced tree | Chain |
| ---------------------- | :--------: | :-----------: | :---: |
| Insert, find, delete   |    O(h)    |   O(log n)    | O(n)  |
| Any traversal          |    O(n)    |     O(n)      | O(n)  |
| Building from n values |            |  O(n log n)   | O(n²) |

### What about a random order?

Most orders are neither perfect nor terrible. These are the values 1 to 31, shuffled:

![A tree with 31 values in a shuffled order. Its height is 9](./images/random.svg)

The height is 9. The best possible is 5, and the worst is 31. [shapes.cpp](./examples/shapes.cpp) measures bigger trees. Each shuffled height is the average of 20 trees:

| Values | Shortest possible | Shuffled | Sorted |
| ---: | ---: | ---: | ---: |
| 1,000 | 10 | 22 | 1,000 |
| 10,000 | 14 | 32 | 10,000 |
| 100,000 | 17 | 41 | 100,000 |

A shuffled tree is about twice as tall as it has to be, which is still O(log n). In the shuffled trees with 100,000 values, a successful search visits 21 nodes on average.

---

## Part 4: a real dictionary

A tree with *h* levels holds at most 2<sup>h</sup> − 1 nodes. Sixteen levels hold up to 65,535, which isn't enough for our 128,325 words. Seventeen levels hold up to 131,071, which is. So the shortest possible tree has height 17, and that is what we get:

```text
File order:   128325 words, height 17
Find duck: found, visited 16 nodes
Find zebra: found, visited 16 nodes
Find duckzilla: not found, visited 17 nodes
```

This isn't luck. The words in `dictionary_balanced.txt` are arranged so that inserting them in file order builds a balanced tree. Open the file and look at the first word. It comes from near the middle of the alphabet, for the same reason we inserted 4 first in Part 3.

To make an order like that, start with sorted values. Take the middle one first, then the middle of each half, then the middle of each quarter, and so on:

![The sorted values 1 to 15. Insert 8, then 4 and 12, then 2, 6, 10, and 14, then the rest](./images/middle.svg)

It is a [binary search](../09-Binary_Search/) turned into a tree. The first word in the file, *lincrusta*, is exactly the middle word of the sorted dictionary.

Now take the first 5,000 of those words and sort them before inserting:

```text
First 5000 words, file order: height 17
Same words, sorted first:    height 5000
```

Real data often arrives sorted or nearly sorted, and you can't count on someone arranging it for you. That is the reason for self-balancing trees, which fix their own shape as values arrive. See the [AVL Trees](../16-AVL_Trees/) lecture.

> **Don't sort the whole dictionary and insert it.** It would take about 8 billion comparisons, and the recursion would go 128,325 calls deep, which can overflow the stack and crash.

---

## When should you use one?

| | Find | Insert | Keeps values in order? |
| --- | :---: | :---: | :---: |
| Unsorted array | O(n) | O(1) | No |
| Sorted array | O(log n) | O(n) | Yes |
| Search tree, balanced | O(log n) | O(log n) | Yes |
| Search tree, chain | O(n) | O(n) | Yes |
| [Hash table](../20-Hashing/) | O(1) on average | O(1) on average | No |

If you only need to look things up, a hash table is usually faster. If your data never changes, a sorted array is simpler and uses less memory. A search tree is the one to use when values come and go **and** the order matters: the smallest, the largest, the next one after this one, or everything between two values.

In C++, `std::set` and `std::map` do this. They are usually [red-black trees](../17-Red_Black_Trees/), which are search trees that keep themselves short.

---

## Drawing your own trees

`SaveGraphViz` writes a description of the tree in a language called DOT. The demo saves its trees in the `examples/output` folder. To see one, paste the file's contents into [Graphviz Online](https://dreampuf.github.io/GraphvizOnline/), or if you have Graphviz installed:

```bash
dot -Tsvg examples/output/1_small_tree.dot -o tree.svg
```

In your own code:

```cpp
Bst<string> tree({"mango", "cherry", "peach", "apple"});
tree.PrintGraphViz();              // to the screen
tree.SaveGraphViz("fruit.dot");    // to a file
cout << tree.BuildGraphViz().link() << endl;  // a link that opens the picture
```

Drawing is the fastest way to find a bug in tree code. Keep the trees small, though. Nobody can read a drawing with 128,325 nodes, so drawings stop at 500.

The same header can draw linked lists, arrays, heaps, and hash tables from your own programs. See [graphviz.md](./handouts/graphviz.md).

## Mistakes to watch for

- **Reading with `while (!fin.eof())`.** `eof()` only becomes true *after* a read fails, so if the file ends with a newline the last word is processed twice. Use `while (fin >> word)`.
- **Using `else if` for the right child.** `if (node->left) {...} else if (node->right) {...}` skips the right child whenever there is a left one. The children are independent, so handle each one.
- **Following a pointer before checking it.** `node->data` crashes if `node` is null. Test for null first.
- **Deleting a node before its children.** Once the node is gone, so are the only pointers to its subtrees.
- **Copying a tree by accident.** The default copy duplicates only the root pointer, so two trees share the same nodes and both try to delete them. This class disables copying. Pass trees by reference: `const Bst<int> &tree`.

The first two were real bugs in an earlier version. See if you can find them.

## Check your understanding

1. Insert `45 20 70 10 30 60 90 25` into an empty tree. Draw it, then write all three traversals.
2. In that tree, delete 20, then 45. Which value replaces each one?
3. Give two different insertion orders for 1 through 7 that both produce a tree of height 3.
4. What is the smallest possible height of a tree with 1,000 nodes? The largest?
5. Our delete uses the inorder successor. What other value would work just as well, and how would you find it?

6. You insert 1 to 1,000 in order. About how many nodes do the inserts visit in all?
7. Do `5 2 8 1 9 3` and `5 8 2 9 3 1` make the same tree? Why?

Check 1 and 2 by changing `main.cpp` and drawing the result. Try all of them before you look.

<details>
<summary>Answers</summary>

1. 45 has children 20 and 70. 20 has 10 and 30, 70 has 60 and 90, and 25 is the left child of 30.
   - Preorder: `45 20 10 30 25 70 60 90`
   - Inorder: `10 20 25 30 45 60 70 90`
   - Postorder: `10 25 30 20 60 90 70 45`
2. **25** replaces 20, and then **60** replaces 45. Each one is the smallest value in the right subtree.
3. 4 has to be first, and 2 and 6 have to come before their own children. So `4 6 2 7 5 3 1` and `4 2 1 3 6 5 7` both work. There are 80 such orders.
4. The smallest is **10**, because nine levels hold only 511. The largest is **1,000**, a chain.
5. The **inorder predecessor**, which is the largest value in the left subtree. Go left once, and then right as far as possible.
6. About half a million. The first insert visits 0 nodes, the next visits 1, and the last visits 999. That adds up to 499,500.
7. Yes. In both orders, every value goes in after the values above it: 5, then 2 and 8, and then the rest. The order between the two sides doesn't matter.

</details>

## Try it in code

1. Add `Min()` and `Max()`. How many nodes does each one visit?
2. Add `CountLeaves()`. Start from `Height` and change as little as you can.
3. Add `LevelOrder()`, which prints the tree one level at a time from the top. You will need a queue.
4. Add `IsValid()`, which checks the one rule at every node. Test it against the 55 example from [The one rule](#the-one-rule). Checking only a node's children is not enough.
5. Shuffle the dictionary before inserting it. How does the height compare with 17 and with 128,325?

## Rebuilding the slides

```bash
npm ci
npm run figures     # only if you change a figure
npm run build       # writes the HTML and PDF for all three decks
```
