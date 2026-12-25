<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L01-AVL_Trees
name: L01-AVL_Trees
title: AVL Trees
description: Trace rotations in C++ and compare tree heights with real word lists.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# AVL trees

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

[Lecture PDF](./slides.pdf) · [Offline presentation](./slides.html) · [Marp source with speaker notes](./slides.md) · [C++ lab](#run-the-lab) · [Original file guide](#original-file-guide)

How tall is a binary search tree containing 235 animal names? With the supplied file, the answer was **232 levels for the ordinary BST and 8 for the AVL tree**. Both received the same keys in the same order. The difference came from how the trees handled new arrivals.

Try the smaller version below. Insert 1, 2, 3, 4 and 5. Count the comparisons required to find 5, including the successful comparison.

![A five-level chain and a three-level AVL tree built from the same five keys](./images/shape.svg)

By the end of the lesson you should be able to calculate a balance factor, choose and trace a rotation, explain why a subtree changes parents, and check whether a C++ implementation actually maintains the AVL invariant.

## Lecture map

| Slides | Focus | Question to answer |
|---|---|---|
| 1–7 | [Order and height](#two-invariants) | Can a balanced root hide an invalid subtree? |
| 8–16 | [Single and double rotations](#choosing-a-rotation) | Which link takes ownership of the middle subtree? |
| 17–23 | [Ten insertions and lookup](#trace-ten-insertions) | Which ancestor needs the first repair? |
| 24–26 | [Deletion](#deletion-can-propagate) | What happens when the taller child has a factor of zero? |
| 27–31 | [Complexity](#why-height-is-logarithmic), [lab](#run-the-lab) and [Graphviz](#reading-the-graphviz-files) | Where does the implementation spend its time? |
| 32–33 | [Practice](#check-your-understanding) | Can you defend every link after an LR repair? |

Download the folder and open `slides.html` in a browser for offline presentation. Use the arrow keys to advance. The PDF works well for GitHub viewing and omits presenter comments. The last slide contains the practice solution.

## Two invariants

An AVL tree takes its name from Adelson-Velsky and Landis. It is a binary search tree with a local height rule. Both rules must hold at **every node** when an update finishes.

1. **Search order.** With distinct keys, every key in the left subtree is smaller than the node’s key. Every key in the right subtree is larger.
2. **Height balance.** The heights of the two child subtrees differ by at most one.

A height of zero means the subtree is empty. A leaf has height one. This lesson uses the convention in the supplied [C++ height function](./original/integer/avlTree.cpp#L245) and [balance factor function](./original/integer/avlTree.cpp#L286).

For a nonempty node $p$, compute its height and balance factor using its children.

$$
h(p)=1+\max(h(p_{L}), h(p_{R})),\qquad BF(p)=h(p_{R})-h(p_{L}).
$$

![A negative factor means taller on the left, zero means equal heights and a positive factor means taller on the right](./images/factors.svg)

| Convention | Empty | Leaf | Formula | Left side taller by two |
|---|---:|---:|---|---:|
| This lesson and both C++ versions | 0 | 1 | right − left | −2 |
| Original PowerPoint overview | −1 | 0 | left − right | +2 |

Counting levels instead of edges adds one to both heights and cancels in the subtraction. Reversing the subtraction flips the sign. **The physical direction of the repair stays the same.** Keep one convention throughout a trace.

![The root at 40 passes its own test while node 30 is unbalanced](./images/hidden.svg)

At 40 the left height is 3 and the right height is 2. The difference is legal. At 30 the left height is 2 and the right height is 0. The tree fails there. A whole-tree check must visit both children recursively.

## Choosing a rotation

Insert as in a BST. On the return path, update each height before testing that node’s balance. Let **z** be the first unbalanced ancestor you encounter going upward and **y** its taller child. The first letter names the direction from z to y. For insertion, the second letter gives the next turn on the path to the new key.

| Case and diagram | Example insertion order | BF(z) | BF(y) | Repair in execution order |
|---|---|---:|---:|---|
| [LL](./images/LL.svg) | 30, 20, 10 | −2 | ≤ 0 | Right at z |
| [RR](./images/RR.svg) | 10, 20, 30 | +2 | ≥ 0 | Left at z |
| [LR](./images/LR.svg) | 30, 10, 20 | −2 | > 0 | Left at y, then right at z |
| [RL](./images/RL.svg) | 10, 30, 20 | +2 | < 0 | Right at y, then left at z |

The zero entries matter after deletion. In all four three-key examples, 20 becomes the root, with 10 on the left and 30 on the right.

### Where does the middle subtree go?

![A right rotation moves N from the right of M to the left of Q](./images/transfer.svg)

The order is **A, M, N, Q, Z** before and after the rotation. M rises. Q becomes M’s right child. N is greater than M and smaller than Q, so it fits on the left of Q. If N represents a whole subtree, every one of its keys lies in that same interval.

The following excerpt isolates the pointer changes in [rotateRight](./original/integer/avlTree.cpp#L356). Assume the left child exists.

```cpp
node* Temp = SubRoot->left;    // Save M before changing any links.
SubRoot->left = Temp->right;   // Q takes N as its left subtree.
Temp->right = SubRoot;         // M takes Q as its right subtree.
SubRoot = Temp;                // Replace the caller's link with M.
```

The parameter `node*& SubRoot` is a reference to a pointer. Assigning to it changes the incoming link, whether that link is the entire tree’s root or a parent’s child pointer. A cached-height implementation refreshes Q before M because M’s new height depends on Q. An implementation that stores parent pointers also needs to repair those links.

### Why a single rotation can fail

Insert P under N in the letter example. Q is left heavy and its left child M is right heavy.

![One right rotation at Q only moves the imbalance to M](./images/letter-trap.svg)

Now restart from the original shape. Rotate **left at M**, which is Q’s left child. Then rotate **right at Q**. The first step straightens the path and the second restores balance.

![Two rotations promote N and place P to the left of Q](./images/letter-fix.svg)

## Trace ten insertions

Use the extended sequence from the original slides. Cover the repair column and predict each row before checking the [recorded C++ output](./examples/trace.txt).

| Insert | First violation | Repair | Root after insertion | Height |
|---:|---|---|---:|---:|
| 3 | None | Start the tree | 3 | 1 |
| 2 | None | Attach left of 3 | 3 | 2 |
| 1 | LL at 3 | Right at 3 | 2 | 2 |
| 4 | None | Attach right of 3 | 2 | 3 |
| 5 | RR at 3 | Left at 3 | 2 | 3 |
| 6 | RR at 2 | Left at 2 | 4 | 3 |
| 7 | RR at 5 | Left at 5 | 4 | 3 |
| 16 | None | Attach right of 7 | 4 | 4 |
| 15 | RL at 7 | Right at 16, left at 7 | 4 | 4 |
| 14 | RL at 6 | Right at 15, left at 6 | 4 | 4 |

Follow the [first five keys](./images/first-five.svg) and [insertions of 6 and 7](./images/six-seven.svg). Now [predict the repair for 15](./images/predict.svg) before viewing [the two rotations](./images/fifteen.svg).

![Inserting 14 puts node 6 out of balance. A right rotation at 15 and left rotation at 6 promote 7](./images/fourteen.svg)

After inserting 14, walk upward from 14 to 7, then 15, then 6. Both 7 and 15 are within the permitted range. Node 6 has balance factor +2. From 6 the path turns right to 15 and left to 7. That identifies the RL case, even though the path makes another turn toward 14.

A repair after insertion restores the old height of the affected subtree. Higher ancestors can finish updating their cached fields without another repair.

### Lookup

[Compare searches for 14 and 13](./images/lookup.svg). Both compare against 4, 7, 15 and 14. The first search succeeds. The second follows 14’s empty left link and fails. Neither search changes the tree.

## Deletion can propagate

Remove a leaf by clearing its incoming link. Replace a one-child node with its child. For a two-child node, one option is to copy the smallest key from the right subtree and remove the original occurrence there. Check heights from the physical removal point back toward the root.

**Start a separate example** with `4, 2, 14, 1, 3, 6, 15, 5, 7, 16`. This reproduces the starting shape of the deletion section in the original PowerPoint. The previous ten-key trace has a different shape.

![Remove 15 by promoting its only child, 16](./images/delete15.svg)

After removing 15, node 14 has a left subtree of height 2 and a right subtree of height 1. Its factor is −1.

![Remove 14 by replacing it with 16. A right rotation promotes 6 and transfers 7](./images/delete14.svg)

Now remove 14. Its successor is 16. The replacement has factor −2, and its left child 6 has factor **0**. A single right rotation promotes 6. Key 7 transfers to the left of 16. In this example, the repaired subtree retains height 3. In other deletions a repair can leave a shorter subtree, so another ancestor can require repair too.

## Why height is logarithmic

Let $N(h)$ be the minimum number of nodes in an AVL tree of height $h$. A tree of height $h$ needs one subtree of height $h-1$. The smallest legal sibling has height $h-2$. Add one for the root.

$$
N(0)=0,\quad N(1)=1,\quad N(h)=1+N(h-1)+N(h-2)\quad(h\ge2).
$$

| Height | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Minimum nodes | 0 | 1 | 2 | 4 | 7 | 12 | 20 | 33 | 54 |
| Maximum nodes | 0 | 1 | 3 | 7 | 15 | 31 | 63 | 127 | 255 |

The minimum at least doubles every two levels. A tree of $n$ nodes therefore has height $O(\log n)$. With constant-time key comparisons and cached heights, lookup, insertion and deletion each take $O(\log n)$ worst-case time. A single rotation changes a constant number of links. Deletion can require repairs along the path.

The original implementation [walks the whole tree](./original/integer/avlTree.cpp#L302) after inserting and recursively computes heights at many nodes. Its balanced result does **not** imply logarithmic insertion time. The [new reference demonstration](./examples/avl_demo.cpp) limits maintenance to the search path. Its separate audit and inorder printout intentionally visit all nodes for teaching.

## Run the lab

Use a terminal in this directory with a C++17 compiler. The lab does not require Marp, Node.js or Graphviz.

```bash
bash examples/run_lab.sh
```

The [lab script](./examples/run_lab.sh) compiles the [rotation demo](./examples/avl_demo.cpp), checks the output against [trace.txt](./examples/trace.txt), then builds [compare.cpp](./examples/compare.cpp) twice. The comparison uses the two original word-tree implementations. Only generated files under `build/` change.

To run the steps individually, use these commands.

```bash
mkdir -p build
c++ -std=c++17 examples/avl_demo.cpp -o build/demo
./build/demo
c++ -std=c++17 examples/compare.cpp -o build/bst
c++ -std=c++17 -DUSE_AVL examples/compare.cpp original/words/avlTree.cpp -o build/avl
words=original/words/word_files/animals.txt
./build/bst "$words" file
./build/avl "$words" file
./build/bst "$words" sorted
./build/avl "$words" sorted
```

The demo uses `std::unique_ptr` so each node has one owner. It ignores duplicates. After each operation it independently checks the inorder sequence against `std::set`, verifies the cached heights and checks the balance bound. Keep assertions enabled while experimenting.

### Compare input orders

The comparison driver keeps the first 235 distinct, case-sensitive tokens in file order. In sorted mode it sorts that same selection before insertion. This isolates the effect of insertion order and avoids duplicate-policy differences between the original classes.

| Dataset | Order | BST height | AVL height |
|---|---|---:|---:|
| Animals | File | 232 | 8 |
| Animals | Sorted | 235 | 8 |
| Adjectives | File | 23 | 9 |
| Adjectives | Sorted | 235 | 8 |

These are measured heights, not elapsed times. Try `bash examples/run_lab.sh original/words/word_files/adjectives.txt`. Why does sorting change the ordinary adjective BST so much more than the ordinary animal BST? Inspect the first twenty entries of each file before answering.

## Original file guide

The 20 supplied AVL files are preserved under [original](./original/). The upload flattened the directory names. The arrangement below restores the two header and implementation pairs by matching their parameter types and the drivers’ include paths. The archived files retain their original contents, including their older relative links. Use this index for the corrected paths.

### Lecture and integer example

| File | How to use it |
|---|---|
| [Original overview](./original/README.md) | The short starting outline uploaded as `README(2).md`. This expanded guide replaces it as the entry point. |
| [Original PowerPoint](./original/avl_trees.ppt) | Terry Griffin and Tina Johnson’s 111-slide MSU lecture. Slides 14–48 explore rotations, 49–86 trace insertion, 87–104 cover deletion, and 105–111 address implementation. The original attributes its overview and operations material to [Wikipedia’s AVL tree article](https://en.wikipedia.org/wiki/AVL_tree). |
| [Integer directory notes](./original/integer/README.md) | Uploaded as `README(3).md`. Its old header link points to a graph file. Use the header link below. |
| [Integer header](./original/integer/avlTree.h) | Defines the integer node, its child and parent pointers, the stored balance factor and the public `avlTree` interface. |
| [Integer implementation](./original/integer/avlTree.cpp) | Follow recursive insertion into `computeAvlValues`, then compare the two rotation functions with the diagrams. |
| [Random integer driver](./original/integer/avl_test.cpp) | Seeds from the clock, inserts 150 values from 0 through 4999 and writes `viz.txt`. A fresh run will usually produce a different tree. |
| [Saved integer graph](./original/integer/viz.txt) | An AVL graph fragment containing 150 keyed declarations but only 147 distinct key-based IDs. See the graph lab below. |

### Word trees

The uploaded files named `avlTree(1).h` and `avlTree(1).cpp` use strings. They now live together in [original/words](./original/words/) under the filenames expected by the includes. The unnumbered originals are the integer pair. Compile the integer and string variants as separate programs because both define `node` and `avlTree`.

| File | How to use it |
|---|---|
| [Word directory notes](./original/words/README.md) | Uploaded as `README(4).md`. Describes the planned word-list folder and two drivers. |
| [String AVL header](./original/words/avlTree.h) | The string-valued node and method declarations for the word lab. |
| [String AVL implementation](./original/words/avlTree.cpp) | Applies the original rotation logic to lexicographic comparisons. Compare its `insert` signature with the integer version. |
| [AVL word driver](./original/words/avlTree_main.cpp) | Reads `./word_files/adjectives.txt`, prints tokens and writes the AVL graph fragment. |
| [BST implementation](./original/words/bsTree.cpp) | Implements an ordinary word BST with height, count, deletion and DOT export. The driver includes this file directly. |
| [BST word driver](./original/words/bsTree_main.cpp) | Reads the same adjective path and writes a wrapped DOT graph. Compile this driver by itself. |
| [Saved AVL word graph](./original/words/avlTree_viz.txt) | Contains 15,571 keyed declarations and balance labels. It omits the outer graph declaration. |
| [Saved BST word graph](./original/words/bsTree_viz.txt) | Contains 15,571 keyed declarations and the outer graph declaration. Compare the edge statements with those in the AVL snapshot. |

### Word files

Counts use whitespace-separated tokens and case-sensitive matching. An entry on the last line counts even if the line lacks a trailing newline.

| File | Tokens | Distinct | Suggested investigation |
|---|---:|---:|---|
| [animals.txt](./original/words/word_files/animals.txt) | 235 | 235 | Compare this nearly sorted list with its sorted copy. |
| [adjectives.txt](./original/words/word_files/adjectives.txt) | 15,571 | 11,789 | This is the original drivers’ input. Compare the first 235 distinct words with the animal list. |
| [adverbs.txt](./original/words/word_files/adverbs.txt) | 3,237 | 2,696 | Inspect capitalization and predict string comparison order. |
| [nouns.txt](./original/words/word_files/nouns.txt) | 53,737 | 40,527 | Sample a fixed prefix before trying a larger workload. |
| [verbs.txt](./original/words/word_files/verbs.txt) | 12,018 | 6,064 | Consider storing repeated words with a frequency counter. |

### Reading the original C++ critically

| What to inspect | Consequence or exercise |
|---|---|
| [Input loop](./original/words/avlTree_main.cpp) in both word drivers | A failed extraction can reuse the previous token. A missing file can leave the loop running. Check that the file opened and use `while (fin >> word)`. The commented-out `break` does not cap the input. |
| [Insertion](./original/integer/avlTree.cpp#L29) and [BST insertion](./original/words/bsTree.cpp#L46) | The unrotated AVL insertion initially sends equal keys left. The BST sends them right. Rotations can move equal keys across a parent. Choose a consistent duplicate policy before checking strict order. |
| [Removal](./original/integer/avlTree.cpp#L139) | The original AVL code performs BST removal without a balancing pass. Use the new demo for AVL deletion. |
| [Rotations](./original/integer/avlTree.cpp#L327) | They change child links without repairing all parent pointers. Trace the links from the root before relying on the debug dump. |
| [Traversal methods](./original/integer/avlTree.cpp#L84) | The preorder and postorder routines recurse using `inorder`. Test them on an asymmetric tree and identify which calls should change. |
| [AVL destructor](./original/integer/avlTree.cpp#L14) and [BST destructor](./original/words/bsTree.cpp#L274) | Neither releases all remaining nodes at destruction. Compare this ownership model with the reference demo. |

## Reading the Graphviz files

The three graph files store DOT text. The AVL files need an enclosing `digraph` block. The BST file already has one. An `nnode` entry represents a missing child and a keyed `node` entry represents a data item.

Graphviz identifies nodes by ID. The saved integer edge `node185->node185` illustrates the problem with constructing IDs solely from keys. Different nodes containing 185 can collapse into one drawing. Wrapping a fragment fixes syntax only. It cannot recover lost identity. Use unique IDs and display the key in the label for new exports.

### Render a small example safely

These commands leave the archived graphs untouched. Run them from the lecture root with Graphviz installed. The four-word input deliberately ends at the last letter to accommodate the original drivers’ EOF loops.

```bash
mkdir -p build/graphs/word_files
c++ -std=c++17 original/integer/avl_test.cpp original/integer/avlTree.cpp -o build/graphs/numbers
c++ -std=c++17 original/words/avlTree_main.cpp original/words/avlTree.cpp -o build/graphs/avl_words
c++ -std=c++17 original/words/bsTree_main.cpp -o build/graphs/bst_words
(
  cd build/graphs || exit 1
  printf 'moribund\nable\nunable\nabaxial' > word_files/adjectives.txt
  ./numbers
  ./avl_words
  ./bst_words
  { echo 'digraph AVL {'; cat avlTree_viz.txt; echo '}'; } > avl.dot
  dot -Tsvg avl.dot -o avl.svg
  dot -Tsvg bsTree_viz.txt -o bst.svg
)
```

Open `build/graphs/avl.svg` and `build/graphs/bst.svg`. Their shapes may match because this small input needs no rotation. Try three strictly ascending words and repeat the two word programs and rendering steps. Keep the test small so each change is visible.

## Check your understanding

![Insert 25 into the tree rooted at 50 and identify the first unbalanced node](./images/quiz.svg)

1. Which node first violates the height rule on the way up?
2. What two rotations repair it?
3. Which node becomes the parent of 25? Verify the final inorder sequence.

<details>
<summary>Reveal the repair</summary>

Node 50 has factor −2. Its left child 20 has factor +1. Rotate left at 20 and right at 50. The new root is 30. Key 25 becomes the right child of 20. Inorder gives 10, 20, 25, 30, 50, 70.

![The LR repair promotes 30 and transfers 25 to the right of 20](./images/solution.svg)

</details>

## Editing and rebuilding the slides

Open the lecture folder in VS Code. The [workspace settings](./.vscode/settings.json) register the [MSU theme](./themes/msu.css) and the [extension recommendations](./.vscode/extensions.json) identify Marp for VS Code. Edit [slides.md](./slides.md). Slide comments are presenter notes. The [course banner](./images/cmps-3013-header-dark.png) and [editable SVGs](./images/) stay with this folder.

With Node.js, npm and a local browser installed, run these commands in the lecture root.

```bash
npm ci
npm run build
```

The [package scripts](./package.json) use [locked dependencies](./package-lock.json). Run `npm run preview` for live editing or `npm run html` for HTML alone. The [embedding script](./tools/embed.mjs) includes the local figures in the HTML for offline playback. PDF generation allows local images, so build only trusted decks. The [ignore file](./.gitignore) excludes dependencies and lab binaries.

To regenerate the figures, edit [diagrams.mjs](./tools/diagrams.mjs), run `node tools/diagrams.mjs`, then rebuild. The generator verifies node ordering and checks the balance of diagrams marked as repaired. It replaces the SVGs it generates, including any manual edits to those files.
