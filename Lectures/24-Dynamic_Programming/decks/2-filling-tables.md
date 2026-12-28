---
marp: true
theme: msu
size: 16:9
paginate: true
title: Filling in tables
description: Two classic problems with rows and columns. The knapsack problem and the longest common subsequence.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-dynamic-programming-dark.png)

<!-- _class: title -->

### DYNAMIC PROGRAMMING 2 OF 2

## Filling in tables

What should you pack? What do two words have in common?

<!-- Second of two decks for Wednesday, April 28. The knapsack is the first half, and the longest common subsequence is the second. They don't depend on each other, so you can do just one. -->

---

## What should you pack?

Your bag holds **5 pounds**. You can take each thing **once**, or leave it.

| Item   | Pounds | Worth | Per pound |
| ------ | -----: | ----: | --------: |
| Watch  |      1 |    $6 |        $6 |
| Camera |      2 |   $10 |        $5 |
| Laptop |      3 |   $12 |        $4 |

**Greedy:** take the best deal per pound. Watch, then camera, for **$16**. The laptop doesn't fit now.

> Can you do better?

<!-- Camera and laptop weigh exactly 5 pounds and are worth $22. If you could cut the laptop in pieces, being greedy per pound would be right. That's called the fractional knapsack. -->

---

## Try everything?

Each thing is in or out, so n things make **2ⁿ** sets.

| Things |                      Sets |
| -----: | ------------------------: |
|      3 |                         8 |
|     10 |                     1,024 |
|     20 |                 1,048,576 |
|     60 | 1,152,921,504,606,846,976 |

At a billion sets a second, 60 things would take **36 years**.

<!-- That's brute force. It's always right, and it's fine for 20 things. 2^60 is about 1.15 times 10^18. Divide by a billion a second: 1.15 billion seconds, or about 36.5 years. -->

---

## Think about the last thing

Look at the laptop, with 5 pounds of room. There are only two choices:

- **Skip it.** Use the best you can do **without** it, in 5 pounds.
- **Take it.** That's $12, and now there are only 2 pounds left for **everything else**.

Take the larger one. So we need two numbers for every small problem: **which things** we can use, and **how much room** there is.

> That's a table with rows and columns.

<!-- Coins needed one number, the amount, so it was a row. Here a row is "the first i things," and a column is "w pounds of room." -->

---

<!-- _class: walk -->

## Row by row

![With nothing, every box is 0. With the watch, every box from 1 pound on is 6.](../images/bag-0.svg)

Each row lets us use **one more thing**. With only the watch, we have $6 as soon as there's 1 pound of room.

<!-- The top row is all zeros: nothing to take. It saves us from writing special cases. -->

---

<!-- _class: walk -->

## Add the camera

![Camera row, 2 pounds: skip is 6, take is 10 + 0 = 10.](../images/bag-1.svg)

**Skip:** the number straight above. **Take:** its price, plus the row above, **2 pounds to the left**.

<!-- With 0 or 1 pound of room, the camera doesn't fit, so those boxes just copy the row above. -->

---

<!-- _class: walk -->

## One more pound

![Camera row, 3 pounds: skip is 6, take is 10 + 6 = 16.](../images/bag-2.svg)

Now there's room for **both**. The box for 1 pound already knew that the watch was the best thing to add.

<!-- That's the point of the table: we never ask again what fits in 1 pound. -->

---

<!-- _class: walk -->

## Sometimes you skip

![Laptop row, 3 pounds: skip is 16, take is 12 + 0 = 12.](../images/bag-3.svg)

With 3 pounds, the laptop would fill the whole bag. The watch and the camera are worth **more**.

<!-- Being able to take it doesn't mean you should. -->

---

<!-- _class: walk -->

## The last box

![Laptop row, 5 pounds: skip is 16, take is 12 + 10 = 22.](../images/bag-4.svg)

**$22** is the most you can carry.

<!-- 16 is the greedy answer, and it's right there as one of the two choices. -->

---

<!-- _class: walk -->

## So what do you take?

![Start at 22. The laptop changed it, so go to 10. The camera changed it, so go to 0. The watch did not.](../images/bag-5.svg)

Is it **different from the box above**? Then you took that thing, so go up a row, and left by its weight.

<!-- 22 is not 16, so we took the laptop. Go up and 3 to the left, to 10. That's not 6, so we took the camera. Go up and 2 to the left, to 0. The watch: 0 is the same as the 0 above it, so no watch. Camera and laptop, 5 pounds, $22. -->

---

<!-- _class: compact -->

## In code

```cpp
vector<vector<int>> best(n + 1, vector<int>(room + 1, 0));
for (int i = 1; i <= n; i++) {
    const Item &item = items[i - 1];
    for (int w = 0; w <= room; w++) {
        best[i][w] = best[i - 1][w];                    // skip it
        if (item.pounds <= w)                           // or take it
            best[i][w] = max(best[i][w],
                             item.dollars + best[i - 1][w - item.pounds]);
    }
}
```

- Both choices come from row **i − 1**. This thing isn't in there yet, so it can't be taken twice.
- n rows and W columns, with a little work for each box: **O(nW)**

<!-- items[i - 1] because row 1 is the first item, which is items[0]. Look closely at O(nW): W is a number, not a count of things. A bag that holds a million pounds needs a million columns. So this isn't fast for every knapsack problem, and nobody knows a method that is. -->

---

<!-- _class: dark -->

## What changed?

`git diff` compares two files and shows you only the lines that are different. How does it know?

It finds the most lines that are in **both** files, **in the same order**. Everything else was added or deleted.

That's the **longest common subsequence**. It's also used to compare DNA.

<!-- Diff works on lines, but we'll use letters, because words are short. Git's default method is a faster one by Eugene Myers, from 1986, for the same problem. -->

---

## The longest common subsequence

The letters have to be in the **same order**. They don't have to be **next to each other**.

- `BREAD` and `BEARD` both have B, then E, then D. That's 3.
- Can you find **4**?

Compare the **last letters** of the two words:

- **They match:** keep that letter. It's 1 + the answer for both words without it.
- **They don't:** at least one of them isn't used. Drop one or the other, and keep the better answer.

<!-- BEAD is 4. Don't give it away; the table finds it. A substring has to be in one piece, and a subsequence doesn't. "What was the last step?" is "what do we do with the last letters?" here. -->

---

<!-- _class: walk -->

## The first row

![B and B match, so the first box is 1. The rest of the row is 1.](../images/lcs-0.svg)

Each box compares the **start** of one word with the **start** of the other. Outside the table, it's all 0.

<!-- Row B, column A means: what do B and BEA have in common? Just the B. -->

---

<!-- _class: walk -->

## A match: go diagonal

![E and E match. 1 plus the diagonal 1 is 2.](../images/lcs-1.svg)

Use up **both** letters, so step back in **both** words.

<!-- The common mistake is adding 1 to the box above or to the left. Then one E could match twice. -->

---

<!-- _class: walk -->

## No match: copy the larger one

![A and R don't match. Above is 2 and left is 3, so it's 3.](../images/lcs-2.svg)

Above drops the **A** from BREA. To the left drops the **R** from BEAR.

<!-- BREA and BEA share BEA, which is 3. BRE and BEAR share only 2. -->

---

<!-- _class: walk -->

## The last box

![D and D match. 1 plus the diagonal 3 is 4.](../images/lcs-3.svg)

25 boxes, and each one took a single comparison: **O(nm)** for words with n and m letters.

<!-- There are 2^5 = 32 ways to pick letters from a 5-letter word, but for two files with 1,000 lines, it's 2^1000 against a million boxes. -->

---

<!-- _class: walk -->

## Which letters?

![Walking back from the last box, the matches are D, A, E, B.](../images/lcs-4.svg)

Walk back the way you came. Every **match** that you use is a letter of the answer.

<!-- When above and left are the same, either way is fine. You might get a different answer of the same length. -->

---

## In code

```cpp
vector<vector<int>> best(a.size() + 1, vector<int>(b.size() + 1, 0));
for (size_t i = 1; i <= a.size(); i++)
    for (size_t j = 1; j <= b.size(); j++)
        if (a[i - 1] == b[j - 1])
            best[i][j] = 1 + best[i - 1][j - 1];
        else
            best[i][j] = max(best[i - 1][j], best[i][j - 1]);
```

The extra row and column of zeros mean we never have to check for the edge.

<!-- Same shape as the knapsack: two loops, and every box comes from boxes we've already filled in. The full program, with the walk back, is examples/lcs.cpp. -->

---

## Every time, the same steps

|                | Coins                   | Knapsack            | Common subsequence      |
| -------------- | ----------------------- | ------------------- | ----------------------- |
| A small problem | An amount              | Some things, some room | The starts of two words |
| The last step  | Which coin was last?    | Skip it or take it? | Do the last letters match? |
| Size of the table | amount + 1           | (n + 1) × (W + 1)   | (n + 1) × (m + 1)       |
| Walk back for  | The coins               | The things          | The letters             |

> Find the rule first. The code is the easy part.

<!-- If they can fill in this table for a new problem, they can solve it. Ask them where Fibonacci would go: a small problem is one number, the last step is adding, and there's no walk back because there are no choices. -->

---

<!-- _class: dark -->

## Your turn

1. Your bag holds **4 pounds**. A book is 1 pound and $3. A radio is 2 pounds and $4. A drone is 3 pounds and $8. Fill in the table. What do you take?
2. Fill in the table for **PLANT** and **PANTS**. How many letters do they share, and which ones?

<!-- 1. Rows, for 0 to 4 pounds. Nothing: 0 0 0 0 0. Book: 0 3 3 3 3. Radio: 0 3 4 7 7. Drone: 0 3 4 8 11. Take the book and the drone, for $11. 2. P: 1 1 1 1 1. L: 1 1 1 1 1. A: 1 2 2 2 2. N: 1 2 3 3 3. T: 1 2 3 4 4. PANT, 4 letters. Both are checked by the programs in examples. -->

---

<!-- _class: dark -->

## What to Remember

- Each box is a **small problem**. Its answer comes from boxes you've already filled in.
- **Knapsack:** skip it (straight up), or take it (up, and left by its weight). O(nW).
- **Common subsequence:** match (diagonal + 1), or copy the larger one. O(nm).
- **Walk back** from the last box to find the choices.

Next: **backtracking**, for when there's no table to save you.

<!-- Backtracking is Monday, May 3. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
