<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L08-Recursion
name: L08-Recursion
title: Recursion
description: How recursive calls work, what they cost, and the problems they fit best.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# Recursion

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

A recursive function solves a problem by calling itself on a smaller one. This lesson covers how that works, how to write one without getting lost, what it costs, and when it's the best tool for the job.

## The slides

| Part | Topic | Slides | What moves |
| :---: | --- | --- | --- |
| 1 | [How recursion works](#1-how-recursion-works) | [HTML](./decks/1-how-it-works.html) · [PDF](./decks/1-how-it-works.pdf) · [source](./decks/1-how-it-works.md) | Calls going in and coming back |
| 2 | [What it costs](#2-what-it-costs) | [HTML](./decks/2-what-it-costs.html) · [PDF](./decks/2-what-it-costs.pdf) · [source](./decks/2-what-it-costs.md) | Halving an exponent, and a tree of repeated calls |
| 3 | [Thinking recursively](#3-thinking-recursively) | [HTML](./decks/3-thinking-recursively.html) · [PDF](./decks/3-thinking-recursively.pdf) · [source](./decks/3-thinking-recursively.md) | Folders, Towers of Hanoi, and a paint bucket |

Step through an animation with the arrow keys, forward or back. **Gold** is what's happening now. GitHub shows HTML files as code, so download those to run them, or use the PDFs.

You should already know the [call stack](../02-StackMem_Vs_HeapMem/) and [stacks](../07-Stacks_Queues/). After this lesson you should be able to:

- find the base case and the recursive case in a function
- trace a small recursive function, and draw its stack frames
- write a recursive function by trusting the smaller call
- work out how much time and stack space it uses
- see when a function is doing the same work over and over
- decide between recursion and a loop

---

## 1. How recursion works

You're in a long line and can't see the front. Ask the person ahead of you how many people are in front of them. They ask the person ahead of them, and so on. The person at the front says 0. Everybody else adds 1 and passes the answer back.

```cpp
int factorial(int n) {
    if (n == 0) return 1;              // base case
    return n * factorial(n - 1);       // recursive case
}
```

- The **base case** is small enough to answer right away.
- The **recursive case** does a little, and hands off a smaller problem.

### Going in

Each call gets its own frame, with its own `n`, and waits for the call it made:

![factorial(0) is the base case. Three calls are waiting.](./images/calls-3.svg)

### Coming back

The newest call finishes first. Each one picks up where it left off:

![factorial(2) returns 2.](./images/calls-6.svg)

### How to write one

Don't try to trace every call in your head. Ask three questions:

1. What's the smallest problem, and what's its answer?
2. **If** the smaller call gives the right answer, how do I use it?
3. Does every call get closer to the smallest problem?

For example, `4096` is `409` and then a `6`. If the smaller call gives you the sum of the digits of 409, just add 6:

```cpp
int digitSum(int n) {                  // n has to be 0 or more
    if (n < 10) return n;
    return digitSum(n / 10) + n % 10;
}
```

[sum_digit_print.md](./sum_digit_print.md) uses the same idea to build the text `1 + 2 + 3 + 4 + 5 = 15`.

### Before the call, or after it

Work done before the call happens on the way in. Work done after it happens on the way back.

![Printing on the way in gives 1 2 3. Printing on the way back gives 3 2 1.](./images/order.svg)

```cpp
void backward(const Node *p) {
    if (!p) return;
    backward(p->next);
    cout << p->data << " ";
}
```

That prints a singly linked list backward. The waiting calls remember the way back.

### When it never gets there

`factorial(-1)` calls `factorial(-2)`, then `factorial(-3)`, and moves away from the base case until the stack is full and the program crashes. Having a base case isn't enough. Every call has to **reach** it.

Watch the size of the answer, too. `factorial(13)` doesn't fit in an `int`, and you get a wrong number with no warning.

---

## 2. What it costs

- **Time:** how many calls in all, and how much work is in each?
- **Space:** how many calls are waiting at once?

### Depth

In [frames.cpp](./examples/frames.cpp), a small call uses about 32 bytes of stack. The usual stack is 8 MB, so about 260,000 of those fit. Recursing once per item is fine for 1,000 items, and crashes for 10 million. Cutting the problem in half each time is always fine, since a million items is only about 20 calls deep.

### A hidden cost

If a function takes a `string` or a `vector` by value, every call copies the whole thing. The palindrome check in [the older notes](./original.md) does that. For 40,000 letters it took 58 ms. With `const string &`, it took less than 0.01 ms.

### Cutting the problem in half

You can get 2<sup>10</sup> with 10 multiplications. But 2<sup>10</sup> is 2<sup>5</sup> × 2<sup>5</sup>, so if you know 2<sup>5</sup>, you need only one more:

![The answers come back: 1, 2, 4, 32, 1024.](./images/power-1.svg)

```cpp
long long fastPower(long long base, int exp) {
    if (exp == 0) return 1;
    long long half = fastPower(base, exp / 2);
    long long square = half * half;
    return exp % 2 ? square * base : square;
}
```

| n | Multiplying one at a time | Cutting n in half |
| ---: | ---: | ---: |
| 10 | 10 | 6 |
| 1,000 | 1,000 | 16 |
| 10,000 | 10,000 | 19 |

### Recurrences

A **recurrence** gives the cost of a call in terms of the smaller call. The one-at-a-time version does a little work, **c**, and then calls itself on n − 1. Expand it and look for the pattern:

```text
T(n) = T(n - 1) + c
     = T(n - 2) + 2c
     = T(n - 3) + 3c
     ...
     = T(0) + n × c          so it's O(n)
```

The fast version is T(n) = T(n / 2) + c. You can cut n in half only about log₂ n times, so it's **O(log n)**.

### Asking the same question twice

How many ways are there to cross a grid, moving only right or down? The first step is one or the other, so add them up:

```cpp
long long paths(int down, int right) {
    if (down == 0 || right == 0) return 1;       // straight along the edge
    return paths(down - 1, right) + paths(down, right - 1);
}
```

![paths(1,1) appears twice in the tree.](./images/tree-1.svg)

`paths(1,1)` is worked out from the beginning both times. In a bigger grid, that gets out of hand. If you save each answer the first time, you never have to work it out again:

| Grid | Paths | Calls | Calls, saving answers |
| ---: | ---: | ---: | ---: |
| 2 | 6 | 11 | 9 |
| 5 | 252 | 503 | 51 |
| 10 | 184,756 | 369,511 | 201 |
| 15 | 155,117,520 | 310,235,039 | 451 |

The last row went from 372 ms to less than 0.001 ms. Saving answers like this is called **memoization**, and it's where dynamic programming starts. Times are from [cost.cpp](./examples/cost.cpp) on an Apple laptop, and yours will differ.

---

## 3. Thinking recursively

If a problem goes straight down a list, a loop is fine, and uses less memory. Recursion is worth it when the problem is **made of smaller copies of itself**.

### A folder full of folders

A file knows its size. A folder is everything in it, added up:

<p align="center"><img src="./images/folders-3.svg" width="480" alt="course is 42: notes 4, images 30, and code 8."></p>

```cpp
int totalSize(const Item &item) {
    int total = item.size;                  // 0 for a folder
    for (const Item &child : item.inside)
        total += totalSize(child);
    return total;
}
```

The loop goes across, and the recursion goes down. The base case is hidden: a file has nothing inside, so the loop doesn't run.

### Towers of Hanoi

Move the stack from A to C, one disk at a time, and never put a bigger disk on a smaller one. The biggest disk can't move until the others are out of the way, and moving those is the same puzzle:

![Three disks on peg A.](./images/hanoi-0.svg)

![Disks 1 and 2 are on B, and disk 3 has moved to C.](./images/hanoi-4.svg)

```cpp
void hanoi(int n, char from, char to, char spare) {
    if (n == 0) return;
    hanoi(n - 1, from, spare, to);          // get the others out of the way
    cout << "disk " << n << ": " << from << " to " << to << endl;
    hanoi(n - 1, spare, to, from);          // put them back on top
}
```

### The paint bucket

Click on a square, and the color spreads until it hits a wall. Paint this square, then do the same for each neighbor:

<p align="center"><img src="./images/fill-1.svg" width="480" alt="After 13 squares, two calls are waiting and the rest have returned."></p>

At a dead end, a call returns, and the one before it tries its next direction. Paint the square **before** the four calls. If you paint it after, its neighbor will call right back to it, forever.

### Recursion or your own stack?

The [maze search](../07-Stacks_Queues/#3-choosing-one) in the last lecture used a stack that we made. Here, the waiting calls **are** the stack.

| | Recursion | Your own stack |
| --- | --- | --- |
| Code | Shorter | Longer |
| Where it's kept | The call stack, which is small | The heap, which is large |

An empty 100 by 100 picture takes this version 10,000 calls deep. A photo could go millions deep and crash, so a real paint program keeps its own stack or queue.

---

## Run the code

You need a C++17 compiler and `make`. `frames` needs macOS or Linux.

```bash
cd examples
make basics     # watch the calls go down and come back
make frames     # how much stack does one call use?
make cost       # the same answer, with very different amounts of work
make shapes     # folders, Towers of Hanoi, and a paint bucket
```

---

## Practice

1. What does `f(4)` print?

   ```cpp
   void f(int n) {
       if (n == 0) return;
       cout << n << " ";
       f(n - 1);
       cout << n << " ";
   }
   ```

2. Write `countDigits(n)` with no loop. Assume n is 0 or more.
3. Write `count(p, x)`, which counts the nodes in a linked list that hold `x`.
4. Print a number in binary, with the digits in the right order.
5. How many calls deep does `fastPower(3, 1000000)` go? How about multiplying one at a time?
6. How many ways are there across a grid that's 2 down and 3 right?
7. How would you find how many levels deep a folder goes?

<details>
<summary>Answers</summary>

1. `4 3 2 1 1 2 3 4`
2. ```cpp
   int countDigits(int n) {
       if (n < 10) return 1;
       return 1 + countDigits(n / 10);
   }
   ```
3. ```cpp
   int count(const Node *p, int x) {
       if (!p) return 0;
       return (p->data == x) + count(p->next, x);
   }
   ```
4. The digits come out last one first, so print **after** the call:
   ```cpp
   void binary(int n) {
       if (n >= 2) binary(n / 2);
       cout << n % 2;
   }
   ```
5. **21**, counting the first call and the base case. One at a time, it's **1,000,001**, which could overflow the stack.
6. **10**. That's `paths(1,3)`, which is 4, plus `paths(2,2)`, which is 6.
7. A file is 0. A folder is 1 plus the deepest thing in it, or just 1 if it's empty.

</details>

### Try it in code

1. Write `reverse(p)`, which reverses a linked list recursively and returns the new head.
2. Change `fill` in [shapes.cpp](./examples/shapes.cpp) to return how many squares it painted.
3. Rewrite `fill` with your own stack, and try it on a 2,000 by 2,000 picture.

---

## What's in this folder

| Item | What it is |
| --- | --- |
| [decks/](./decks/) | The three slide decks, with speaker notes |
| [examples/basics.cpp](./examples/basics.cpp) | Factorial with its calls printed, lists, digits, palindromes |
| [examples/frames.cpp](./examples/frames.cpp) | Measures a stack frame |
| [examples/cost.cpp](./examples/cost.cpp) | Copying, powers, and grid paths |
| [examples/shapes.cpp](./examples/shapes.cpp) | Folders, Hanoi, and the paint bucket |
| [images/](./images/) | Figures, generated by [tools/figures.mjs](./tools/figures.mjs) |
| [sum_digit_print.md](./sum_digit_print.md) | Printing a sum of digits as an expression |
| [original.md](./original.md) | The earlier version of these notes, with more small examples |

### Rebuilding the slides

```bash
npm ci
npm run figures     # only if you change a figure
npm run build       # writes the HTML and PDF for all three decks
```
