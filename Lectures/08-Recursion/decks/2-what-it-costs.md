---
marp: true
theme: msu
size: 16:9
paginate: true
title: What recursion costs
description: Stack space, hidden copies, and doing the same work twice.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-recursion-dark.png)

<!-- _class: title -->

### CMPS 3013 / RECURSION 2 OF 3

## What recursion costs

Two functions, the same answer. One takes 16 steps, and the other takes 1,000.

<!-- Second of three decks. The exam topics here are simple recurrences and counting calls. make frames and make cost run the examples. -->

---

<!-- _class: compact -->

## Two things to count

|           | Ask                                                   |
| --------- | ----------------------------------------------------- |
| **Time**  | How many calls **in all**, and how much work in each? |
| **Space** | How many calls are waiting **at once**?               |

For `factorial(n)`, both are O(n).

They aren't always the same. Later in this deck, a function makes **310 million** calls and is never more than 30 deep.

<!-- Total calls is time. Deepest chain is space. Lecture 2 made the same point with sumSquares. The 310 million is paths(15, 15), which is at most 15 + 15 = 30 calls deep, counting the first. -->

---

## How deep can you go?

In `frames.cpp`, one small call uses about **32 bytes** of stack.

The usual stack is 8 MB, so about **260,000** calls fit. With more local variables, far fewer do.

- Going through a list of 1,000 items: fine
- Going through 10 million: **crash**
- Cutting the problem in half each time: always fine. A million items is about **20** calls deep.

<!-- Measured without optimization, on an Apple laptop. With optimization, compilers can sometimes turn simple recursion into a loop, and then it uses no extra stack. C++ doesn't promise that, so don't count on it. A loop would have no trouble with 10 million. -->

---

<!-- _class: compact -->

## Find the hidden cost

```cpp
bool isPalindrome(string str, int left, int right) {
    if (left >= right) return true;
    if (str[left] != str[right]) return false;
    return isPalindrome(str, left + 1, right - 1);
}
```

It gives the right answer. But for 40,000 letters it takes **58 ms**, and with one character added it takes less than **0.01 ms**.

What's missing?

<!-- An &. The string is passed by value, so every call copies all of it: n/2 calls times n letters is O(n squared). All those copies are alive at the same time, too. The older notes have this in reverseString and isPalindrome. With const string & the compiler can also turn it into a loop, which accounts for some of the difference. -->

---

<!-- _class: compact -->

## Two ways to raise a power

```cpp
long long slowPower(long long base, int exp) {
    if (exp == 0) return 1;
    return base * slowPower(base, exp - 1);
}
```

To get 2<sup>10</sup>, it multiplies 10 times.

But 2<sup>10</sup> = 2<sup>5</sup> × 2<sup>5</sup>. If you know 2<sup>5</sup>, that's **one** multiplication.

<!-- Ask what to do about an odd exponent. 2 to the 5 is 2 to the 2, squared, times one more 2. -->

---

<!-- _class: walk -->

## Cut it in half

![2 to the 10 asks for 2 to the 5, then 2, then 1, then 0.](../images/power-0.svg)

Each call hands off **half** the exponent, rounded down. If it was odd, multiply by the base one more time.

<!-- 10, 5, 2, 1, 0. Five calls. -->

---

<!-- _class: walk -->

## Build the answer coming back

![The answers come back: 1, 2, 4, 32, 1024.](../images/power-1.svg)

```cpp
long long half = fastPower(base, exp / 2);
long long square = half * half;
return exp % 2 ? square * base : square;
```

Why save `half`? Why not call `fastPower` twice?

<!-- Calling it twice does all the work below it twice, at every level, and we'd be back to about n multiplications. One variable makes the difference. -->

---

## It adds up

Multiplications needed for 2<sup>n</sup>:

|      n | One at a time | In half |
| -----: | ------------: | ------: |
|     10 |            10 |       6 |
|  1,000 |         1,000 |      16 |
| 10,000 |        10,000 |      19 |

Ten times bigger, and only **3 more** steps. That's O(log n).

<!-- Counted by make cost, which works modulo a large prime so the numbers stay small. For n = 10 the count includes multiplying by 1 at the bottom. Encryption uses this with exponents that are hundreds of digits long, where one at a time would never finish. -->

---

<!-- _class: compact -->

## Writing down the cost

A **recurrence** says what a call costs, using the cost of the smaller call.

`slowPower` does a little work, say **c**, and then calls itself on n − 1:

- T(n) = T(n − 1) + c
- T(n) = T(n − 2) + c + c
- T(n) = T(n − 3) + c + c + c
- ... after n steps: T(0) + **n × c**

Expand it a few times, and look for the pattern. This one is **O(n)**.

<!-- That's all there is to simple recurrences: replace T by its own definition until you see the pattern, then ask how many steps it takes to reach the base case. -->

---

<!-- _class: dark -->

## Your turn: the fast one

`fastPower` does a little work, and then calls itself on **n / 2**:

T(n) = T(n / 2) + c

1. Expand it twice.
2. How many times can you cut n in half before you get to 1?
3. So what's the total?

<!-- T(n/4) + 2c, then T(n/8) + 3c. About log2 n times. So c times log n, which is O(log n). Worksheet 4 has more of these to expand. -->

---

<!-- _class: split -->

## How many ways across?

![From S, one path goes right, down, right, down to E.](../images/grid-0.svg)

Go from `S` to `E`, moving only **right** or **down**.

The first step is one or the other, so add them up:

```cpp
if (down == 0 || right == 0)
    return 1;
return paths(down - 1, right)
     + paths(down, right - 1);
```

<!-- Along an edge there's only one way to go, straight. Here down and right are both 2. Ask them to count the ways by hand: 6. -->

---

<!-- _class: walk -->

## Two calls each time

![paths(2,2) calls paths(1,2) and paths(2,1). Each of those calls paths(1,1).](../images/tree-0.svg)

11 calls to find 6 paths. Do you see anything wasteful?

<!-- Give them a moment. The tree grows quickly: every level can have twice as many calls as the one above it. -->

---

<!-- _class: walk -->

## The same question, twice

![paths(1,1) appears twice in the tree.](../images/tree-1.svg)

`paths(1,1)` gets worked out **from the beginning** both times. In a bigger grid, some squares are asked about **millions** of times.

<!-- In Fibonacci the same thing happens. That's on worksheet 4, so don't draw that tree here. -->

---

<!-- _class: split -->

## Write it down

![Ways to reach the end from each square: 6 3 1, 3 2 1, 1 1 1.](../images/grid-1.svg)

Each number is the ways to get to `E` from that square.

There are only **9 squares**, so there are only 9 different questions.

```cpp
if (known[down][right] == 0)
    known[down][right] = /* work it out */;
return known[down][right];
```

<!-- Each square is the sum of the one to its right and the one below it. This is called memoization, without an r. It's the start of dynamic programming, which gets its own lecture near the end of the course. Zero can mean unknown here because every real answer is at least 1. -->

---

<!-- _class: compact -->

## What a difference

| Grid |       Paths |       Calls | Calls, remembering |
| ---: | ----------: | ----------: | -----------------: |
|    2 |           6 |          11 |                  9 |
|    5 |         252 |         503 |                 51 |
|   10 |     184,756 |     369,511 |                201 |
|   15 | 155,117,520 | 310,235,039 |            **451** |

The last row took 372 ms. Remembering the answers, it took less than **0.001 ms**.

<!-- From make cost. Grid means that many steps down and that many right. Recursion isn't slow. Asking the same question over and over is slow. -->

---

<!-- _class: dark -->

## What to Remember

- Time is **all** the calls. Space is the **deepest** chain.
- One call on **n − 1**: O(n) deep. One call on **n / 2**: O(log n) deep.
- Pass big things by **reference**.
- If the same call keeps coming back, **save the answer**.

Next: problems that are hard to do any **other** way.

<!-- Binary search is next in the course, and it's the same shape as fastPower. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
