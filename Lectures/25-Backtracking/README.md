<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L25-Backtracking
name: L25-Backtracking
title: Backtracking and choosing a strategy
description: Choose, explore, and undo, with subsets and N queens. Then five strategies,
  compared on the same problem.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# Backtracking and choosing a strategy

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

There are over 4 billion ways to put 8 queens on a chessboard. A short program finds all 92 of the ways where no queen attacks another, and it only puts a queen down 2,056 times. It works the way you solve a Sudoku: **try something, and if it doesn't work out, take it back**. This lesson also looks back at the whole course: five ways to solve a problem, and how to pick one.

## The slides

| Part | Topic | Slides | What moves |
| :---: | --- | --- | --- |
| 1 | [Backtracking](#1-backtracking) | [HTML](./decks/1-backtracking.html) · [PDF](./decks/1-backtracking.pdf) · [PowerPoint](./decks/1-backtracking.pptx) · [source](./decks/1-backtracking.md) | Subsets of A, B, and C, and four queens |
| 2 | [Choosing a strategy](#2-choosing-a-strategy) | [HTML](./decks/2-choosing-a-strategy.html) · [PDF](./decks/2-choosing-a-strategy.pdf) · [PowerPoint](./decks/2-choosing-a-strategy.pptx) · [source](./decks/2-choosing-a-strategy.md) | |

Step through an animation with the arrow keys, forward or back. **Gold** marks what's happening now, and a **dashed** box is a choice we gave up on. GitHub shows HTML files as code, so download those to run them, or use the PDFs.

You should already know [recursion](../08-Recursion/), [depth-first search](../22-Graph_Algorithms/), and [dynamic programming](../24-Dynamic_Programming/). After this lesson you should be able to:

- write a function that chooses, explores, and undoes
- trace N queens on a small board, and say where it goes back
- explain what pruning is, and why it saves so much
- name the strategy an algorithm uses, and pick one for a new problem

---

## 1. Backtracking

### Every subset

Each letter is in or out, so three letters make 2 × 2 × 2 = 8 sets.

```cpp
void subsets(const string &letters, size_t i, string &chosen) {
    if (i == letters.size()) {
        cout << "{" << chosen << "}\n";
        return;
    }
    chosen.push_back(letters[i]);      // choose it
    subsets(letters, i + 1, chosen);   // explore
    chosen.pop_back();                 // undo
    subsets(letters, i + 1, chosen);   // explore without it
}
```

Every call shares one `chosen`, so each one has to clean up after itself. The sets come out in this order: ABC, AB, AC, A, BC, B, C, and the empty set.

### The pattern

```text
solve(what's left):
    if we're done: save it, and return
    for each choice:
        if it's allowed:
            choose it
            solve(what's left now)
            undo it
```

It's a depth-first search. The graph is made of choices, and only the current path is in memory.

### Pruning

If a set can't work, stop. Everything below it goes away too. To look for a set that adds up to 101 in a list of 24 numbers, checking every set takes 33,554,431 calls. Stopping when the total goes over takes 11,021.

### N queens

Put n queens on an n by n board so that no two share a row, a column, or a diagonal. Each row gets exactly one queen, so go row by row and pick a column. If nothing fits in a row, go back to the row before it, and move that queen.

For 4 queens, the program tries column 0 in the first row, and gets stuck twice. Then it tries column 1, and finds columns **1, 3, 0, 2**.

| n | Answers | One in each row: n<sup>n</sup> | Queens put down |
| ---: | ---: | ---: | ---: |
| 4 | 2 | 256 | 16 |
| 6 | 4 | 46,656 | 152 |
| 8 | 92 | 16,777,216 | 2,056 |
| 10 | 724 | 10,000,000,000 | 35,538 |
| 12 | 14,200 | 8,916,100,448,256 | 856,188 |

It's much better, but it's still exponential.

---

## 2. Choosing a strategy

| Strategy | The idea | Examples | It usually costs |
| --- | --- | --- | --- |
| Brute force | Try everything | Linear search | O(2<sup>n</sup>) for sets, O(n!) for orders |
| Divide and conquer | Split it, solve the parts, put them together | Binary search, quicksort | O(log n) or O(n log n) |
| Greedy | Take the best thing now, and never look back | Prim, Huffman codes | O(n log n) |
| Dynamic programming | Solve each small problem once, and save it | Coins, common subsequence | Boxes × work for each |
| Backtracking | Choose, explore, undo | N queens | Exponential, but less of it |

### One problem, four ways

A knapsack with 28 things, and room for 200 pounds:

| Strategy | Answer | Steps |
| --- | ---: | ---: |
| Brute force | $802 | 268,435,456 |
| Greedy | $746 | 28 |
| Dynamic programming | $802 | 5,628 |
| Backtracking | $802 | 836 |

Greedy is the fastest, and it's wrong. The backtracking version gives up when a set can't beat the best one so far.

### How to choose

1. **Is it small?** Try everything.
2. **Can you prove that greedy works?** Use it.
3. **Does it split into separate parts?** Divide and conquer.
4. **Do the same small problems come back?** Dynamic programming.
5. **None of those?** Backtracking, and prune as much as you can.

---

## Run the code

You need a C++17 compiler and `make`. From this lesson's folder:

```bash
cd examples
make subsets      # every set you can make
make sum          # find the numbers that add up to a target, and stop early
make queens       # put n queens on a board, and count the work
make strategies   # one problem, four ways
make clean        # delete the compiled programs
```

The counts in the slides come from these programs. `make strategies` also checks that every strategy except greedy gets the same answer.

## Practice

Each deck ends with a "Your turn" slide, with the answers in the speaker notes.

## Change the slides

The slides are Markdown, built with [Marp](https://marp.app). Edit the `.md` files in `decks`, not the HTML. The figures are drawn by [tools/figures.mjs](./tools/figures.mjs).

```bash
npm install          # once
npm run figures      # redraw the figures
npm run build        # rebuild the HTML and PDF
python3 ../export_pptx.py decks/1-backtracking.md decks/2-choosing-a-strategy.md   # rebuild the PowerPoints
```

## What's in this folder

| Path | What it is |
| --- | --- |
| [decks/](./decks/) | The slides, in four formats |
| [examples/](./examples/) | C++ programs, with a Makefile |
| [images/](./images/) | The figures and the cover |
| [themes/](./themes/), [tools/](./tools/) | The slide theme, and the scripts that draw the figures and pack the HTML |
