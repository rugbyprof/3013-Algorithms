<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: true
id: P02
name: P02
title: Search Trees, Plain and Balanced
description: BST insert, find, and remove, AVL rotations, and what balancing buys
  you
category: Assignments
date_due:
  month: 3
  day: 29
  year: 2027
  hour: 2359
```

</details>

## P02 - Search Trees, Plain and Balanced

#### Assigned: Mon Mar 8, 2027

#### Due: Mon Mar 29, 2027

- **Printout of your README:** turn it in at the **beginning of class** (3:30 p.m.).
- **Code and README:** commit and push them to your course repo by **11:59 p.m.**

**This is an individual program.**

## Overview

A binary search tree finds things fast, as long as it stays short. Nothing in an ordinary tree makes it stay short. An AVL tree does extra work on every insert to guarantee it. Is that extra work worth it?

In this program you will:

1. Write one search tree class that can run as a **plain** tree or as an **AVL** tree.
2. Make it count its own work: comparisons, rotations, and which kind of removal it did.
3. Run experiments with real words, in shuffled order and in alphabetical order.
4. Explain your results using **your own numbers**.

As in P01, the analysis is a big part of the grade. The counts depend only on the words and the rules below, so yours should match everyone else's. Your times won't.

## Suggested Pace

You have three weeks, and one of them is Spring Break. The plain tree needs only what we cover by March 8.

| By         | Have this working                                         |
| :--------- | :-------------------------------------------------------- |
| Wed Mar 10 | Plain `insert`, `contains`, and `clear`                   |
| Fri Mar 12 | Plain `remove`, all three cases                           |
| Wed Mar 24 | Rotations and AVL `insert`. All 29 checks pass            |
| Mon Mar 29 | Experiments, analysis, and a printed README               |

## Starter Files

Get these from the [starter](./starter/) folder:

| File             | What to do with it                                       |
| :--------------- | :------------------------------------------------------- |
| `SearchTree.hpp` | Fill in every function marked `TODO`                     |
| `main.cpp`       | Write the experiments described in Part 2                |
| `test_trees.cpp` | **Do not modify.** Your tree must pass every check       |
| `words.txt`      | **Do not modify.** 8,000 different words, already shuffled |

The lecture folders have tree code you can read, but it works differently and some of it has known bugs. Yours has to follow the rules here.

## Part 1: The Tree

`SearchTree` holds `string` keys. `SearchTree t(TreeKind::PLAIN)` is an ordinary search tree, and `SearchTree t(TreeKind::AVL)` keeps itself balanced. Follow these rules **exactly**, or your counts won't match.

**Height and balance**

- An empty tree has height 0, and a leaf has height 1.
- Balance factor = height(right) − height(left).
- Both kinds of tree keep each node's stored `height` up to date.

**Inserting**

- Inserting a key that is already there returns `false` and changes nothing.
- In an AVL tree, rebalance on the way back up. A node needs repair when its balance factor is −2 or +2.

**Removing** (plain trees only, unless you do the bonus)

| Case         | What to do                                                       |
| :----------- | :--------------------------------------------------------------- |
| No children  | Unlink the node                                                  |
| One child    | The child takes its place                                        |
| Two children | The **smallest key in the right subtree** takes its place        |

- Removing a key that isn't there returns `false` and changes nothing.
- Count each removal once, by the case of the node that held the key.

**Counting**

- Each time you compare the key you're looking for with a node's key, that is **one comparison**. Deciding "less, equal, or greater" is one comparison, not two. (`key.compare(p->key)` tells you all three at once.)
- Walking to the smallest key in the right subtree doesn't count.
- Each single rotation is **one rotation**. A double rotation is two.

**Memory**

- `remove` must delete the node it takes out, and `clear` must delete every node. The tests count the nodes that are left.

**Testing.** Build and run the test program. It must print `29 passed, 0 failed`.

```bash
g++ -std=c++17 -Wall -o test_trees test_trees.cpp
./test_trees
```

If a check fails and you can't see why, draw the tree on paper. `preorder()` tells you its shape, and `valid()` tells you when it first goes wrong.

## Part 2: The Experiments

Write these in `main.cpp`. The starter file describes each one in its comments. Build with optimization turned on, and keep `words.txt` in the same folder:

```bash
g++ -std=c++17 -O2 -Wall -o main main.cpp
./main
```

### Experiment 1: Building and Finding

For each kind of tree, for shuffled words and then sorted words, and for n = 1,000, 2,000, 4,000 and 8,000:

1. Insert the n words. Time only the inserts.
2. Record the height, comparisons, rotations, and time in milliseconds.
3. Reset the counters, and find every word once. Record the **average comparisons per find**.

That is 16 rows. Print a table, and write the same numbers to `build.csv`.

### Experiment 2: Removing Half

For a plain tree of all 8,000 words, built shuffled and then built sorted:

1. Record the height, and reset the counters.
2. Remove the first 4,000 words in the order they appear in `words.txt`.
3. Record how many removals were a leaf, one child, and two children, and the height afterward.

Print a table, and write the same numbers to `remove.csv`.

## Part 3: The Analysis (README.md)

Write a `README.md` in your P02 folder. Paste your two tables, then answer each question in a short paragraph. **Use your numbers in every answer.** Answers that could have been written without running the program will lose points.

1. **How tall?** There are four combinations of tree and order. For each one, what happens to the height when n doubles? Give the Big-O of the height for each.
2. **Predict a big one.** Using your plain, sorted rows, predict the comparisons and the time to insert 1,000,000 sorted words into a plain tree. Show how you got your prediction. Then explain why a recursive `insert` might crash before it finishes.
3. **Who rotates more?** At n = 8,000, compare the AVL rotations for shuffled and sorted words. About how many is that per insert? Why does sorted order need more?
4. **Is it worth it?** Use the shuffled words at n = 8,000. How many comparisons does the AVL tree save on an average find? What did it pay for that? Describe one program where you wouldn't bother with balancing.
5. **Which cases came up?** Compare your removal counts for the shuffled tree and the sorted tree. Why does the sorted tree have no two-children removals? When a node does have two children, why is the smallest key in its right subtree always easy to unlink?
6. **Pick one.** A spell checker loads its dictionary from an alphabetical file each morning, then looks up words all day. Which tree would you use? Back it up with at least two of your numbers.

### Bonus (+10): AVL Remove

Make `remove` work on AVL trees too, rebalancing on the way back up. Delete the two marked lines in the public `remove`, and the test program will run two bonus checks. Then add AVL rows to Experiment 2, with the number of rotations. In your README, answer:

- One insert needs at most one repair (a single or a double rotation). Why can one removal need several?

## Deliverables

- Create a folder called **P02** in the **Programs** folder of your course GitHub repository: `your_repository/Programs/P02`
- Put **all** files for this program in that folder:
  - `SearchTree.hpp`
  - `main.cpp`
  - `test_trees.cpp` and `words.txt` (unchanged)
  - `build.csv` and `remove.csv` (from your own run)
  - `README.md` (how to build and run it, your tables, and your answers)
- Commit and push your code by **11:59 p.m.** on the due date.
- Turn in a **printout of your README** at the **beginning of class** on the due date.
- `SearchTree.hpp` and `main.cpp` need a program header comment like the one below.
- Do not upload compiled programs (`main`, `test_trees`, `a.out`, `.exe`).

```cpp
/*****************************************************************************
*
*  Author:           (your name)
*  Email:            (your email address)
*  Label:            P02
*  Title:            Search Trees, Plain and Balanced
*  Course:           CMPS 3013
*  Semester:         Spring 2027
*
*  Description:
*        describe the program here
*
*  Usage:
*        how to build and run it
*
*  Files:            (list every file in the program)
*****************************************************************************/
```

## Working Alone, and AI Tools

Talk about ideas with anyone, but the code and the writing must be yours. Don't share code or copy someone else's.

You may use AI tools as the syllabus allows: to explain, debug, or help you understand. You are responsible for every line you submit, and **I may ask you to explain your `remove` or your rotations in person**. Your analysis must be about your data and in your words.

## Grading

| Part                                                              |  Points |
| :---------------------------------------------------------------- | ------: |
| Tree passes all 29 checks in `test_trees.cpp`                     |      30 |
| Comparison, rotation, and removal counts match the rules          |      10 |
| Experiments run and produce both tables and both CSV files        |      20 |
| Analysis questions (5 points each)                                |      30 |
| Program headers, comments, and formatting                         |      10 |
| **Total**                                                         | **100** |
| Bonus: AVL remove                                                 |     +10 |

A program that does not compile earns no credit for Parts 1 and 2 (see the syllabus: your programs must work).
