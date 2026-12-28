<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L24-Dynamic_Programming
name: L24-Dynamic_Programming
title: Dynamic programming
description: Solving each small problem once, with Fibonacci numbers, coins, the knapsack
  problem, and the longest common subsequence.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# Dynamic programming

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

Finding the 40th Fibonacci number straight from its definition takes 331,160,281 function calls. If the function writes down each answer the first time it finds it, it takes 79. That's all dynamic programming is: **solve each small problem once, and save the answer**. The hard part is seeing how a big answer is made from smaller ones.

## The slides

| Part | Topic | Slides | What moves |
| :---: | --- | --- | --- |
| 1 | [Saving answers](#1-saving-answers) | [HTML](./decks/1-saving-answers.html) · [PDF](./decks/1-saving-answers.pdf) · [PowerPoint](./decks/1-saving-answers.pptx) · [source](./decks/1-saving-answers.md) | The calls for `fib(4)`, and a table of coins |
| 2 | [Filling in tables](#2-filling-in-tables) | [HTML](./decks/2-filling-tables.html) · [PDF](./decks/2-filling-tables.pdf) · [PowerPoint](./decks/2-filling-tables.pptx) · [source](./decks/2-filling-tables.md) | The knapsack table, and the table for two words |

Step through an animation with the arrow keys, forward or back. **Gold** is the box being filled in, and **pink** marks the boxes it comes from. GitHub shows HTML files as code, so download those to run them, or use the PDFs.

You should already know [recursion](../08-Recursion/) and [Big O](../04-Big_O/). After this lesson you should be able to:

- explain why a recursive function is slow, and fix it by saving its answers
- write the same solution with memoization and with tabulation, and choose between them
- show that a greedy algorithm is wrong, with one example
- fill in a coin, knapsack, or longest common subsequence table by hand
- walk back through a finished table to find the choices that were made

---

## 1. Saving answers

### The same question, again and again

```cpp
long long fib(int n) {
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}
```

`fib(4)` calls `fib(2)` twice, and works it out from the beginning both times. In `fib(40)`, that happens 63,245,986 times.

### Two ways to fix it

**Memoization** is recursion that saves its answers. It looks before it works, and it saves before it returns.

```cpp
long long fib(int n, vector<long long> &memo) {   // memo starts as all -1
    if (n < 2) return n;
    if (memo[n] != -1) return memo[n];
    return memo[n] = fib(n - 1, memo) + fib(n - 2, memo);
}
```

**Tabulation** has no recursion. It fills in a table, smallest problem first.

```cpp
table[0] = 0;
table[1] = 1;
for (int i = 2; i <= n; i++)
    table[i] = table[i - 1] + table[i - 2];
```

| n | Calls, the slow way | Calls, saving answers |
| ---: | ---: | ---: |
| 10 | 177 | 19 |
| 20 | 21,891 | 39 |
| 30 | 2,692,537 | 59 |
| 40 | 331,160,281 | 79 |

Both are O(n). The price is O(n) memory.

|              | Memoization            | Tabulation                 |
| ------------ | ---------------------- | -------------------------- |
| Looks like   | Recursion              | A loop                     |
| Starts from  | The question you asked | The smallest problem       |
| Solves       | Only what it needs     | Everything up to n         |
| Can go wrong | Too deep for the stack | Filling in the wrong order |

### When does it work?

1. The same smaller problems come up again and again. (Merge sort's don't, so there's nothing to save.)
2. The best answer to the big problem is made from the best answers to smaller ones.

### Making change

With coins worth 1, 5, and 8 cents, make 10 cents with as few coins as you can. A greedy algorithm takes the biggest coin that fits, so it uses 8, 1, and 1. But 5 and 5 is better. For these coins, being greedy is wrong for 47 of the amounts from 1 to 100. For 1, 5, 10, and 25, it's never wrong.

To find the rule, ask **what the last step was**. Some coin went down last, so try each one:

> best[a] = 1 + the smallest of best[a − 1], best[a − 5], and best[a − 8]

| Amount       | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| :----------- | - | - | - | - | - | - | - | - | - | - | -- |
| Fewest coins | 0 | 1 | 2 | 3 | 4 | 1 | 2 | 3 | 1 | 2 | 2  |
| Last coin    | – | 1 | 1 | 1 | 1 | 5 | 5 | 5 | 8 | 8 | 5  |

To see which coins to use, start at 10 and take away the last coin: 5, and then 5 again. With k kinds of coins, this is O(k × amount).

---

## 2. Filling in tables

### The knapsack problem

Your bag holds 5 pounds. You can take each thing once: a watch (1 pound, $6), a camera (2 pounds, $10), or a laptop (3 pounds, $12). Taking the best deal per pound first gives you $16. Trying every set works, but n things make 2<sup>n</sup> sets.

Each row lets you use one more thing. For each box, take the larger of these:

- **Skip it:** the number straight above.
- **Take it:** its price, plus the number in the row above, that many pounds to the left.

| Pounds of room | 0 | 1 | 2 | 3 | 4 | 5 |
| :------------- | - | - | -- | -- | -- | -- |
| Nothing        | 0 | 0 | 0  | 0  | 0  | 0  |
| + watch        | 0 | 6 | 6  | 6  | 6  | 6  |
| + camera       | 0 | 6 | 10 | 16 | 16 | 16 |
| + laptop       | 0 | 6 | 10 | 16 | 18 | **22** |

Walk back from the last box. If it's different from the box above, you took that thing. Here that's the laptop and the camera, for $22. With n things and room for W pounds, it's O(nW).

### The longest common subsequence

Which letters are in both words, in the same order? They don't have to be next to each other. This is how `diff` finds the lines that two files share.

- **The letters match:** 1 + the number diagonally up and to the left.
- **They don't:** the larger of the number above and the number to the left.

|       | B | E | A | R | D |
| :---: | - | - | - | - | - |
| **B** | 1 | 1 | 1 | 1 | 1 |
| **R** | 1 | 1 | 1 | 2 | 2 |
| **E** | 1 | 2 | 2 | 2 | 2 |
| **A** | 1 | 2 | 3 | 3 | 3 |
| **D** | 1 | 2 | 3 | 3 | **4** |

BREAD and BEARD share 4 letters: **BEAD**. For words with n and m letters, it's O(nm).

---

## Run the code

You need a C++17 compiler and `make`. From this lesson's folder:

```bash
cd examples
make fib        # the same answer, with very different amounts of work
make coins      # the fewest coins, and why being greedy fails
make knapsack   # what to pack, and which things to take
make lcs        # what two words have in common
make clean      # delete the compiled programs
```

Every number in the slides comes from these programs. `make knapsack` also tries every set, to check that the table is right.

## Practice

Each deck ends with a "Your turn" slide, with the answers in the speaker notes. [Worksheet 11](../../Assignments/W11/) has more, with different numbers.

## Change the slides

The slides are Markdown, built with [Marp](https://marp.app). Edit the `.md` files in `decks`, not the HTML. The figures are drawn by [tools/figures.mjs](./tools/figures.mjs).

```bash
npm install          # once
npm run figures      # redraw the figures
npm run build        # rebuild the HTML and PDF
python3 ../export_pptx.py decks/1-saving-answers.md decks/2-filling-tables.md   # rebuild the PowerPoints
```

## What's in this folder

| Path | What it is |
| --- | --- |
| [decks/](./decks/) | The slides, in four formats |
| [examples/](./examples/) | C++ programs, with a Makefile |
| [images/](./images/) | The figures and the cover |
| [themes/](./themes/), [tools/](./tools/) | The slide theme, and the scripts that draw the figures and pack the HTML |
