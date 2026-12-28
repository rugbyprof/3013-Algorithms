---
marp: true
theme: msu
size: 16:9
paginate: true
title: Saving answers
description: Dynamic programming with Fibonacci numbers and coins. Memoization, tabulation, and why being greedy can fail.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-dynamic-programming-dark.png)

<!-- _class: title -->

### DYNAMIC PROGRAMMING 1 OF 2

## Saving answers

Solve each small problem once, and write it down.

<!-- First of two decks for Wednesday, April 28. This one is about 35 minutes. If time is short, do knapsack or LCS from the second deck, not both: the schedule only promises one of them. -->

---

## Fibonacci, straight from the definition

Each number is the sum of the two before it: 0, 1, 1, 2, 3, 5, 8, ...

```cpp
long long fib(int n) {
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);
}
```

It's short, and it's right. But `fib(40)` makes **331 million** calls.

> What is it doing all that time?

<!-- It took about 0.4 seconds on one Mac. Every time n goes up by 1, the time goes up by about 1.6. So fib(90) would take centuries. Let them guess before the next slide. -->

---

<!-- _class: walk -->

## Every call for fib(4)

![fib(4) calls fib(3) and fib(2), and so on down to fib(1) and fib(0).](../images/fib-0.svg)

**9 calls**, for a number you can find in your head. Do you see anything wasteful?

<!-- It works down the left side first: fib(4), fib(3), fib(2), fib(1), fib(0). -->

---

<!-- _class: walk -->

## The same question, twice

![fib(2) appears twice in the tree.](../images/fib-1.svg)

`fib(2)` gets worked out **from the beginning** both times. In `fib(40)`, that happens **63 million** times.

<!-- You saw this in lesson 8, with paths across a grid. fib(2) is called fib(39) = 63,245,986 times in fib(40). -->

---

## Save every answer

```cpp
long long fib(int n, vector<long long> &memo) {   // memo starts as all -1
    if (n < 2) return n;
    if (memo[n] != -1) return memo[n];            // we already know it
    return memo[n] = fib(n - 1, memo) + fib(n - 2, memo);
}
```

This is **memoization**. There's no **r** in it: you leave yourself a *memo*.

1. Before you work it out, **look**.
2. Before you return it, **save it**.

<!-- -1 means "not known yet." It has to be something that can't be a real answer. The & matters: without it, every call saves into its own copy, and nothing is ever found. -->

---

<!-- _class: walk -->

## Now the second one is free

![The second fib(2) finds a saved answer, so the two calls under it never happen.](../images/fib-2.svg)

**7 calls** in place of 9. That's not much here, but the bigger the tree, the more of it goes away.

<!-- Dashed calls never happen. The second fib(2) is still called, but it returns right away. -->

---

<!-- _class: walk -->

## Or start at the bottom

![fib(0) to fib(5) are filled in. fib(6) is 3 + 5 = 8.](../images/fib-table.svg)

```cpp
table[0] = 0;
table[1] = 1;
for (int i = 2; i <= n; i++)
    table[i] = table[i - 1] + table[i - 2];
```

This is **tabulation**: no recursion, just a table, filled in **smallest first**.

<!-- The order matters. When we get to a box, everything it needs has to be there already. For Fibonacci you only need the last two numbers, so you could throw the rest away. -->

---

## What a difference

|    n |     fib(n) | Calls, the slow way | Calls, saving answers |
| ---: | ---------: | ------------------: | --------------------: |
|   10 |         55 |                 177 |                    19 |
|   20 |      6,765 |              21,891 |                    39 |
|   30 |    832,040 |           2,692,537 |                    59 |
|   40 | 102,334,155 |        331,160,281 |                **79** |

From **exponential** time to **O(n)**. We paid for it with O(n) **memory**.

<!-- Counted by make fib. That trade, memory for time, is the whole idea. A hash table made the same trade. -->

---

## Memoization or tabulation?

|                   | Memoization              | Tabulation                |
| ----------------- | ------------------------ | ------------------------- |
| Looks like        | Recursion                | A loop                    |
| Starts from       | The question you asked   | The smallest problem      |
| Solves            | Only what it needs       | Everything up to n        |
| Can go wrong      | Too deep for the stack   | Filling in the wrong order |

Same answers, and usually the same Big-O.

> Together, they're called **dynamic programming**.

<!-- Richard Bellman named it in the 1950s, at RAND. He said he picked "dynamic" partly because it's impossible to use it in a bad way, and "programming" meant planning, like a TV program. It has nothing to do with writing code. This is the same Bellman as Bellman-Ford. -->

---

<!-- _class: dark -->

## When does it work?

Look for two things:

1. The **same smaller problems** come up again and again.
2. The best answer to the big problem is **made from the best answers** to smaller ones.

Merge sort has smaller problems too. But they're all **different**, so there's nothing to save.

<!-- The book names are overlapping subproblems and optimal substructure. Shortest paths have the second one: part of a shortest path is a shortest path. -->

---

## Making change

A country has coins worth **1**, **5**, and **8** cents. Make **10 cents** with as few coins as you can.

- **Greedy:** take the biggest one that fits. 8, then 1, then 1. That's **3 coins**.
- **Better:** 5 and 5. That's **2 coins**.

Being greedy worked for Kruskal, Prim, and Dijkstra. It doesn't work here.

<!-- Taking the 8 looks good, but it leaves 2 cents, which is expensive. A greedy algorithm never goes back. With 1, 5, 10, and 25, being greedy is always right, which is why nobody notices. With 1, 5, and 8, it's wrong for 47 of the first 100 amounts. -->

---

## Think about the last coin

We don't know which coins to use. But **some** coin goes down last, and it's a 1, a 5, or an 8.

- If it's a **1**, we made a − 1 cents before it.
- If it's a **5**, we made a − 5 cents before it.
- If it's an **8**, we made a − 8 cents before it.

So try all three, and keep the best:

> best[a] = 1 + the smallest of best[a − 1], best[a − 5], and best[a − 8]

<!-- This is the hard part of dynamic programming: say the answer in terms of smaller answers. "What was the last step?" is a good question to start with. Skip a coin if it's worth more than a. -->

---

<!-- _class: walk -->

## Under 5 cents, only 1s fit

![Fewest coins for 0 to 4 cents are 0, 1, 2, 3, 4.](../images/coins-0.svg)

It takes **0** coins to make 0 cents. Everything else is built on that.

<!-- The second row remembers which coin won. We'll need it at the end. -->

---

<!-- _class: walk -->

## 5 cents

![5 cents takes 1 coin. The last coin is a 5.](../images/coins-1.svg)

A 1 comes from 4 cents, which took 4 coins. A 5 comes from **0** cents. That's better.

<!-- Pink boxes are the ones we look at. Gold is the one we fill in. -->

---

<!-- _class: walk -->

## 8 cents

![8 cents takes 1 coin. The last coin is an 8.](../images/coins-2.svg)

Three coins to try now. The **8** wins.

<!-- 6 and 7 are 2 and 3 coins: a 5, and then 1s. -->

---

<!-- _class: walk -->

## 9 cents

![9 cents takes 2 coins. The last coin is an 8.](../images/coins-3.svg)

From 8, a 1 makes **2** coins. From 1, an 8 makes **2** coins. It's a tie, so either one is fine.

<!-- We write down the bigger coin on a tie. It's just a rule for these slides. -->

---

<!-- _class: walk -->

## 10 cents

![10 cents takes 2 coins. The last coin is a 5.](../images/coins-4.svg)

The table never had to guess. It tried the 8, and the **5** was better.

<!-- With an 8: 1 + best[2] = 3. That's the greedy answer. With a 5: 1 + best[5] = 2. -->

---

<!-- _class: walk -->

## Which coins?

![From 10, take a 5 to get to 5. Take a 5 to get to 0.](../images/coins-5.svg)

Start at the end. Take away the **last coin**, look again, and stop at 0.

<!-- It's the same idea as following "previous" back in Dijkstra's algorithm. -->

---

<!-- _class: compact -->

## In code, with memoization

```cpp
int fewest(int amount, const vector<int> &coins, vector<int> &memo) {
    if (amount == 0) return 0;
    if (memo[amount] != -1) return memo[amount];
    int best = NONE;                      // a million: "can't be done"
    for (int coin : coins)
        if (coin <= amount)
            best = min(best, 1 + fewest(amount - coin, coins, memo));
    return memo[amount] = best;
}
```

With **k** kinds of coins, each amount takes k steps. So it's **O(k × amount)**.

<!-- NONE is a million and not INT_MAX, because we add 1 to it. If the coins were only 5 and 8, some amounts couldn't be made at all. Worksheet 11 asks for the table version of this. -->

---

<!-- _class: dark -->

## Your turn

The coins are worth **1**, **6**, and **10** cents.

1. Fill in the fewest coins for 0 to 12 cents.
2. What does the greedy way give for 12 cents?
3. What's the best for 12 cents, and which coins are they?

<!-- 1. 0 1 2 3 4 5 1 2 3 4 1 2 2. 2. 10, 1, 1, for 3 coins. 3. 2 coins: 6 and 6. best[12] is 1 + the smallest of best[11] = 2, best[6] = 1, and best[2] = 2. -->

---

<!-- _class: dark -->

## What to Remember

- If the same small problem keeps coming back, **save the answer**.
- **Memoization** is recursion that looks first. **Tabulation** fills in a table, smallest first.
- To find the rule, ask: **what was the last step?**
- Being **greedy** is faster, but it isn't always right. One bad example proves it.

Next: tables with **rows and columns**.

<!-- The second deck uses the same three steps: find the rule, fill in the table, and walk back to get the choices. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
