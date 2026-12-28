---
marp: true
theme: msu
size: 16:9
paginate: true
title: Backtracking
description: Choose, explore, and undo. Subsets, adding up to a target, and N queens.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-backtracking-dark.png)

<!-- _class: title -->

### BACKTRACKING 1 OF 2

## Backtracking

Try something. If it doesn't work out, take it back.

<!-- First of two decks for Monday, May 3. This one is about 50 minutes, and the comparison of strategies is about 25. Worksheet 11 is due tonight, and it isn't about backtracking. -->

---

## You already do this

You're solving a Sudoku. A square could be a 3 or a 7.

1. **Try the 3.** Keep going.
2. Six squares later, nothing fits. So the 3 was wrong.
3. **Erase** everything since then, and try the 7.

A maze is the same: at a dead end, walk back to the **last place** you had a choice.

> That's backtracking. It's a depth-first search through **choices**.

<!-- In lesson 22, DFS went as deep as it could and then came back. The graph was given to us there. Here we make it up as we go: each vertex is a set of choices so far, and each edge is one more choice. -->

---

<!-- _class: walk -->

## Every subset

![Each level decides one letter. The eight sets are at the bottom.](../images/subsets-0.svg)

Each letter is **in** or **out**. Left is in, and right is out. That's 2 × 2 × 2 = **8** sets at the bottom.

<!-- The empty set counts. With n letters there are 2^n sets at the bottom. How do we visit all of them, without storing the tree? -->

---

## Choose, explore, undo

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

There's only **one** `chosen`. Everyone shares it, so everyone has to **clean up**.

<!-- The & is what makes undo necessary. If we passed a copy, there'd be nothing to undo, but every call would copy the string. Ask what prints if you forget pop_back: ABC, ABC, ABCC, and so on. -->

---

<!-- _class: walk -->

## All the way down

![The path goes from the empty set to A, AB, and ABC.](../images/subsets-1.svg)

A is in, B is in, C is in. We're at the bottom, so print **ABC**.

<!-- Four calls are on the stack now: one for each box on the path. -->

---

<!-- _class: walk -->

## Undo one choice

![After undoing C, the path goes to AB.](../images/subsets-2.svg)

Take **C** back out, and go the other way. Print **AB**.

<!-- pop_back removes C. Then the second call goes on without it. -->

---

<!-- _class: walk -->

## Undo another

![After undoing B, the path goes to A, and then to AC.](../images/subsets-3.svg)

Both ways are done under AB, so go back up. Take out **B**, and then put C **in** again: **AC**.

<!-- Going back up is just a function returning. The rest come out as A, BC, B, C, and the empty set. -->

---

<!-- _class: dark -->

## The pattern

```text
solve(what's left):
    if we're done: save it, and return
    for each choice:
        if it's allowed:
            choose it
            solve(what's left now)
            undo it
```

Every backtracking program looks like this. What changes is the **choices**, and what's **allowed**.

<!-- For subsets there were two choices, in and out, and both were always allowed. "If it's allowed" is where all the speed comes from. That's next. -->

---

<!-- _class: walk -->

## Stop early

![Take 6, and 2 are left. Taking 5 or 3 goes below 0, so those stop. Taking 2 leaves 0.](../images/sum.svg)

At **−3**, adding more numbers can't help. So don't even look.

<!-- Without stopping, it would go on below the pink boxes: 6 calls under the first, and 2 under the second. It only works because there are no negative numbers in the list. -->

---

## It's called pruning

Cut off a branch, and **everything under it** goes away too.

| Find a set that adds up to 101 |        Calls |
| ------------------------------ | -----------: |
| Check every set of 24 numbers  |   33,554,431 |
| Stop when it goes over         |   **11,021** |

The **sooner** you can tell that it won't work, the more you save.

> Backtracking is brute force that knows when to give up.

<!-- From make sum. The 24 numbers are 20, 22, 24, up to 66. They're all even, so there's no way to get 101, and both versions have to look everywhere. Someone may point out that you could just check that they're all even. Good: that's an even better way to prune. -->

---

<!-- _class: split -->

## The N queens problem

![A queen attacks its row, its column, and both diagonals.](../images/attack.svg)

Put **n** queens on an n by n board so that **no two attack** each other.

A queen attacks along its **row**, its **column**, and both **diagonals**.

For 8 queens, there are over **4 billion** ways to pick 8 of the 64 squares.

<!-- 64 choose 8 is 4,426,165,368. The puzzle is from 1848, by a chess player named Max Bezzel. Gauss worked on it too. -->

---

## Better choices

Two queens can't share a row. So each row has **exactly one**.

| How we choose              | Ways to place 8 queens |
| -------------------------- | ---------------------: |
| Any 8 squares              |          4,426,165,368 |
| One in each row            |             16,777,216 |
| One in each row, and prune |          **2,056** queens put down |

So go **row by row**, and pick a **column**. That's one number for each row.

<!-- 8 to the 8th is 16,777,216. 2,056 is how many times the program puts a queen down to find all 92 answers. Picking good choices saves work before you even start. -->

---

<!-- _class: walk -->

## Row 0: try column 0

![A queen in row 0, column 0.](../images/queens-0.svg)

Pink squares are attacked. The **×** marks are the ones we can't use in the **next** row.

<!-- On the right is the tree of what we've tried. Which columns are open in row 1? 2 and 3. -->

---

<!-- _class: walk -->

## Row 1: column 2

![Queens in columns 0 and 2. Every square in row 2 is attacked.](../images/queens-1.svg)

Now **nothing** fits in row 2. So the last choice was wrong.

<!-- We never look at row 3. That's the pruning. -->

---

<!-- _class: walk -->

## Go back, and try column 3

![Queens in columns 0 and 3. One square is open in row 2.](../images/queens-2.svg)

Pick up the queen in row 1, and move it to the **next** open square. Now row 2 has one open square.

<!-- The dashed box on the tree is the choice we gave up on. We won't try it again. -->

---

<!-- _class: walk -->

## Row 2: column 1

![Queens in columns 0, 3 and 1. Every square in row 3 is attacked.](../images/queens-3.svg)

One more queen, but now **row 3** is full of ×. Stuck again.

<!-- There's nothing else to try in row 2. There's nothing else in row 1, either. -->

---

<!-- _class: walk -->

## All the way back

![The first queen moves to column 1.](../images/queens-4.svg)

Rows 2 and 1 are out of choices. So the **first** queen has to move, to column 1.

<!-- Everything under column 0 is finished. We'll never look there again. Before the next slide, ask what's open in row 1. Only column 3. -->

---

<!-- _class: walk -->

## This time it works

![Queens in columns 1, 3, 0, 2. None attack each other.](../images/queens-7.svg)

Only one square was open in each row. **8 queens** put down, to find 1, 3, 0, 2.

<!-- Count the boxes in the tree, without the start: 8. The other answer for 4 queens is this one in a mirror: 2, 0, 3, 1. -->

---

## Is it safe?

`column[r]` is where the queen in row r is.

```cpp
bool safe(const vector<int> &column, int row, int col) {
    for (int r = 0; r < row; r++)
        if (column[r] == col || abs(column[r] - col) == row - r)
            return false;
    return true;
}
```

**Same diagonal** means: as many columns across as rows down.

<!-- Example: a queen at row 0, column 0, and we want row 2, column 2. Across 2, down 2, so it's on the diagonal. We only have to look at the rows above, because the ones below are empty. -->

---

<!-- _class: compact -->

## Find an answer

```cpp
bool solve(vector<int> &column, int row) {
    int n = column.size();
    if (row == n) return true;                // every row has one
    for (int col = 0; col < n; col++)
        if (safe(column, row, col)) {         // allowed?
            column[row] = col;                // choose
            if (solve(column, row + 1))       // explore
                return true;
        }
    return false;                             // stuck: go back a row
}
```

Where's the **undo**? The next `col` writes over the old one.

<!-- Returning false is what goes back. The caller's loop goes on to its next column. To find every answer, count them at the bottom and don't return early. That's countAll in examples/queens.cpp. -->

---

## How much does it help?

|  n | Answers | One in each row: nⁿ | Queens put down |
| -: | ------: | ------------------: | --------------: |
|  4 |       2 |                 256 |              16 |
|  6 |       4 |              46,656 |             152 |
|  8 |      92 |          16,777,216 |           2,056 |
| 10 |     724 |      10,000,000,000 |          35,538 |
| 12 |  14,200 |   8,916,100,448,256 |     **856,188** |

That's a lot better. But it's **still exponential**: two more rows can mean 20 times the work.

<!-- From make queens. n = 12 takes about 58 ms. Pruning doesn't change what kind of growth it is, only how fast it grows. For the worst case, we usually say O(n!) for this one. -->

---

## Where you'll see it

| Problem                    | The choices             | What's allowed                     |
| -------------------------- | ----------------------- | ---------------------------------- |
| Sudoku                     | 1 to 9 in a square      | No repeats in a row, column, or box |
| Final exam schedule        | A time for each exam    | Nobody has two at once             |
| Color a map                | A color for each state  | Neighbors are different            |
| Word search                | The next letter over    | It spells the word so far          |

<!-- A word search on a board is where a trie from lesson 19 helps: if no word starts that way, go back. -->

---

<!-- _class: dark -->

## Your turn

1. Try **3 queens** on a 3 by 3 board, one row at a time. What happens?
2. Now try **5 queens**. What's the first answer that our program finds?
3. Someone deletes the `pop_back` line from `subsets`. What prints first? What prints second?

<!-- 1. There's no answer. The program puts down 5 queens and gives up: 0 then 2, 1 (nothing fits in row 1), and 2 then 0. 2. Columns 0, 2, 4, 1, 3, with no backtracking at all. 3. ABC, and then ABC again. C was never taken out. -->

---

<!-- _class: dark -->

## What to Remember

- **Choose, explore, undo.**
- It's a depth-first search through **choices**, and only the current ones are in memory.
- **Prune:** if it can't work, stop now. Everything below it goes away.
- It's usually still **exponential**, but it can be fast enough.

Next: with so many ways to solve a problem, **which one do you use?**

<!-- The second deck compares brute force, divide and conquer, greedy, dynamic programming, and backtracking. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
