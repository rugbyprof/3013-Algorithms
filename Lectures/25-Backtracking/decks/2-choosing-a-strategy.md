---
marp: true
theme: msu
size: 16:9
paginate: true
title: Choosing a strategy
description: Brute force, divide and conquer, greedy, dynamic programming, and backtracking, compared on the same problem.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-backtracking-dark.png)

<!-- _class: title -->

### BACKTRACKING 2 OF 2

## Choosing a strategy

Five ways to solve a problem. Which one do you need?

<!-- Second of two decks for Monday, May 3. It's short, about 25 minutes, and it's good review for the final. -->

---

## Five strategies

| Strategy            | The idea                                    | You've seen it in          |
| ------------------- | ------------------------------------------- | -------------------------- |
| Brute force         | Try everything                              | Linear search              |
| Divide and conquer  | Split it, solve the parts, put them together | Binary search, quicksort  |
| Greedy              | Take the best thing now, and never look back | Prim, Huffman codes       |
| Dynamic programming | Solve each small problem once, and save it  | Coins, common subsequence  |
| Backtracking        | Choose, explore, undo                       | N queens                   |

<!-- Before you show the last column, ask for examples. Binary search only solves one of its two halves, so some books call it decrease and conquer. Either name is fine here. -->

---

## One problem, four ways

The knapsack again: **28 things**, and a bag that holds **200 pounds**.

| Strategy            | Answer |       Steps |
| ------------------- | -----: | ----------: |
| Brute force         |   $802 | 268,435,456 |
| Greedy              |   $746 |          28 |
| Dynamic programming |   $802 |       5,628 |
| Backtracking        |   $802 |         836 |

- **Greedy** is the fastest, and it's **wrong**.
- The other three are right, but they don't cost the same.

<!-- From make strategies. A step is a set for brute force, an item for greedy, a box for the table, and a call for backtracking. The backtracking steps are bigger, because each one also works out the most it could still get. Greedy goes by dollars per pound. -->

---

## Backtracking had help

It gives up on a set when:

- it **doesn't fit**, or
- even with luck, it **can't beat** the best one so far

"With luck" means: fill the rest of the bag as if you could **cut up** the last thing. The real answer can't be better than that.

> A guess is safe if it's too **hopeful**. That was the rule for A*, too.

<!-- This is called branch and bound. The greedy answer for things you can cut up is the best possible one, so it's a safe limit. A bad limit means less pruning, but never a wrong answer, as long as it's never lower than the truth. In A*, being hopeful means guessing that the rest of the trip is short. If you skipped A* in week 14, skip that line. -->

---

## Can you be greedy?

| Being greedy works         | It doesn't                        |
| -------------------------- | --------------------------------- |
| Kruskal and Prim           | The knapsack                      |
| Dijkstra, with no negatives | Coins worth 1, 5, and 8          |
| Huffman codes              | The fewest colors for a map       |
| 1, 5, 10, and 25 cent coins | N queens                         |

If it works, use it: it's simple and fast. But "it looks right" isn't enough.

> You need a **proof** to trust it. You need **one bad example** to rule it out.

<!-- For minimum spanning trees, the proof was that the lightest edge across any split has to be in the tree. For coins, the bad example was 10 cents: 8, 1, 1 against 5, 5. -->

---

## Three that split up a problem

|                       | Divide and conquer | Dynamic programming | Backtracking           |
| --------------------- | ------------------ | ------------------- | ---------------------- |
| The smaller problems  | All different      | The same ones, again and again | Too many different ones to save |
| So it                 | Solves each one    | Saves each one      | Gives up on bad ones early |
| You get               | An answer          | The best, or how many | One that works, or all of them |

All three are **recursive** ideas. The question is what the smaller problems look like.

<!-- In N queens, almost every board is different, so there's nothing useful to look up later. In coins, there are only as many small problems as there are cents. -->

---

## How to choose

Ask these, in this order:

1. **Is it small?** Then try everything, and go home.
2. **Can you prove that greedy works?** Use it.
3. **Does it split into separate parts?** Divide and conquer.
4. **Do the same small problems come back?** Dynamic programming.
5. **None of those?** Backtracking, and prune as much as you can.

<!-- It's not a law, but it's a good place to start. Number 1 is serious: brute force on 20 things takes a few milliseconds, and it's easy to get right. It's also the best way to test a faster program. -->

---

<!-- _class: compact -->

## What it costs

| Strategy            | Usually          | Example                      |
| ------------------- | ---------------- | ---------------------------- |
| Brute force         | O(2ⁿ) or O(n!)   | Every set, or every order    |
| Divide and conquer  | O(n log n) or O(log n) | Quicksort on average, binary search |
| Greedy              | O(n log n)       | Sort, and then go down the list |
| Dynamic programming | Boxes × work for each | Common subsequence: O(nm) |
| Backtracking        | Still exponential, with less of it | N queens |

For dynamic programming, count the **boxes**. For backtracking, **run it** and see.

<!-- "Usually" matters. Greedy is O(n log n) because most greedy algorithms start with a sort, or use a heap. -->

---

## The question matters too

Same coins, worth 1, 5, and 8 cents. Different questions:

| Question                                        | Strategy            |
| ----------------------------------------------- | ------------------- |
| What's the **fewest** coins for 10 cents?       | Dynamic programming |
| **How many** ways are there to make 10 cents?   | Dynamic programming |
| **List** every way to make 10 cents             | Backtracking        |

If you have to **print** every answer, you can't do less work than the number of answers.

<!-- There are 4 ways to make 10 cents, if the order doesn't matter: ten 1s; five 1s and a 5; two 5s; and two 1s and an 8. A table can count to billions without listing anything. -->

---

<!-- _class: dark -->

## Your turn

Which strategy would you use, and why?

1. Seat 30 guests so that nobody is next to someone they can't stand.
2. A bike lock has 3 digits, and you forgot them.
3. The fewest stamps that make exactly 62 cents, with stamps worth 10, 21, and 32.
4. Find where a name goes in a sorted list of 100,000.
5. One room, and a list of meetings. Hold as many as you can.

<!-- 1. Backtracking: choose a guest for each seat, and stop when two neighbors don't get along. 2. Brute force: there are only 1,000. 3. Dynamic programming. Greedy takes 32 and 21, and then it's stuck, because it can't make the last 9. But 32, 10, 10, 10 works, with 4 stamps. 4. Divide and conquer: binary search. 5. Greedy: always take the meeting that ends first. This one can be proved. -->

---

<!-- _class: dark -->

## What to Remember

- **Brute force** is right, simple, and slow. Use it when n is small, and to check your work.
- **Greedy** is fast. Prove it, or find an example that breaks it.
- **Divide and conquer** splits into separate problems. **Dynamic programming** is for ones that repeat.
- **Backtracking** tries choices, and prunes.

Next: the **final review**, and then the final on Wednesday, May 12.

<!-- P03 is due Wednesday, May 5, too. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
