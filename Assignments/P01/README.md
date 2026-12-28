<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: true
id: P01
name: P01
title: Resizing Array Stack
description: Dynamic array resizing costs
category: Assignments
date_due:
  month: 2
  day: 8
  year: 2027
  hour: 2359
```

</details>

## P01 - Resizing Array Stack

#### Assigned: Wed Jan 27, 2027

#### Due: Mon Feb 8, 2027

- **Printout of your README:** turn it in at the **beginning of class** (3:30 p.m.).
- **Code and README:** commit and push them to your course repo by **11:59 p.m.**

## Overview

You already know how to write an array based stack. The catch with an array is that it has a fixed size. When it fills up you have to make a bigger array and copy everything into it. That copying is not free, and **how much bigger** you make the new array decides whether your stack is fast or painfully slow.

In this program you will:

1. Write an array based stack that grows when it is full and shrinks when it gets mostly empty.
2. Make it count its own work: how many times it resized, and how many items it copied.
3. Run experiments comparing four growth rules and two shrink rules.
4. Explain your results using **your own numbers**.

Most of the grade is the analysis (Part 3), not the stack. Anyone (or anything) can write a stack. Explaining what your data shows is the part that proves you understand it.

## Starter Files

Get these from the [starter](./starter/) folder:

| File             | What to do with it                                  |
| :--------------- | :-------------------------------------------------- |
| `ArrayStack.hpp` | Fill in every function marked `TODO`                |
| `main.cpp`       | Write the experiments described in Part 2           |
| `test_stack.cpp` | **Do not modify.** Your stack must pass every check |

## Part 1: The Stack

`ArrayStack<T>` is a template class written entirely in `ArrayStack.hpp`. Your stack must follow these rules **exactly**. If it does, your resize and copy counts will match everyone else's, even though your times will not.

**Starting size**

- A new stack has capacity `INITIAL_CAPACITY` (10).
- The capacity never goes below 10.

**Growing**

- When `push` is called on a full array, grow first, then add the item.
- The new capacity depends on the growth rule the stack was created with:

| Rule           | New capacity  | 10 becomes |
| :------------- | :------------ | ---------: |
| `ADD_ONE`      | `cap + 1`     |         11 |
| `ADD_100`      | `cap + 100`   |        110 |
| `DOUBLE`       | `cap * 2`     |         20 |
| `ONE_AND_HALF` | `cap + cap/2` |         15 |

**Shrinking**

- After `pop` removes an item, check: if `cap > 10` and `count <= cap * shrinkAt`, shrink to `cap / 2` (but never below 10).
- `shrinkAt` is passed to the constructor. The default is `0.25`.

**Counting**

- Every grow or shrink is one **resize**.
- Every item moved into the new array during a resize is one **copy**.

**Errors**

- `pop()` and `top()` on an empty stack throw `std::underflow_error`.

**Memory**

- Your class allocates memory with `new`, so it needs a **destructor**, a **copy constructor**, and an **assignment operator** (the "rule of three").
- A copy must be a *deep* copy. Changing the copy must not change the original.
- `s = s;` must not crash or lose data.

**Testing.** Build and run the test program. It must print `26 passed, 0 failed`.

```bash
g++ -std=c++17 -Wall -o test_stack test_stack.cpp
./test_stack
```

## Part 2: The Experiments

Write these in `main.cpp`. The starter file describes each one in its comments. Build with optimization turned on, so your times are fair:

```bash
g++ -std=c++17 -O2 -Wall -o main main.cpp
./main
```

### Experiment 1: Growth

For each growth rule, and for n = 1,000, 10,000, 100,000 and 1,000,000:

1. Create a stack with that rule and `shrinkAt = 0.25`.
2. Push n items. Record the capacity (the max capacity).
3. Pop all n items.
4. Record resizes, copies, copies per operation (`copies / (2n)`), max capacity, and time in milliseconds.

Print a table, and write the same numbers to `growth.csv`.

**Skip `ADD_ONE` at n = 1,000,000.** You will estimate that one instead.

### Experiment 2: Thrashing

Do this once with `shrinkAt = 0.5` and once with `shrinkAt = 0.25`, using the `DOUBLE` rule both times:

1. Push items until the stack holds at least 10,000 items **and** is exactly full (`size() == capacity()`).
2. Call `resetCounters()`.
3. Do 100,000 rounds of: push one item, then pop one item.
4. Record resizes, copies and time.

Print a table, and write the same numbers to `thrash.csv`.

## Part 3: The Analysis (README.md)

Write a `README.md` in your P01 folder. Paste your two tables, then answer each question in a short paragraph. **Use your numbers in every answer.** Answers that could have been written without running the program will lose points.

1. **Which rules are which?** Look at copies per operation as n grows by 10×. For which rules does it stay about the same, and for which does it grow? Give the Big-O of one push (on average) for each rule.
2. **Predict the one you skipped.** Using your `ADD_ONE` numbers for 1,000, 10,000 and 100,000, predict the copies and the time for `ADD_ONE` at n = 1,000,000. Show how you got your prediction.
3. **100 times better, same Big-O.** `ADD_100` does about 100 times fewer copies than `ADD_ONE`. Why is it still in the same Big-O class?
4. **`DOUBLE` vs `ONE_AND_HALF`.** Which one copies more? Which one wastes more memory at n = 1,000,000 (compare the max capacity to n)? What is the trade-off?
5. **Thrashing.** Walk through exactly what happens during one push/pop round with `shrinkAt = 0.5`: what is the size and capacity before the push, after the push, and after the pop? Then explain why `0.25` fixes it.
6. **Amortized O(1).** In your own words, explain what "push is amortized O(1)" means, using your `DOUBLE` numbers. Why can one push be expensive while pushes are cheap on average?

### Bonus (+5)

Add a function to `main.cpp` that pushes 1,000,000 ints into a `std::vector<int>` and prints `capacity()` every time it changes. In your README, answer:

- What growth rule does your compiler's `vector` use?
- Does `vector` ever shrink on its own when you `pop_back()`?

## Deliverables

- Create a folder called **P01** in the **Programs** folder of your course GitHub repository: `your_repository/Programs/P01`
- Put **all** files for this program in that folder:
  - `ArrayStack.hpp`
  - `main.cpp`
  - `test_stack.cpp` (unchanged)
  - `growth.csv` and `thrash.csv` (from your own run)
  - `README.md` (your tables and answers)
- Both `.cpp` files and `ArrayStack.hpp` need a program header comment like the one below.
- Commit and push your code by **11:59 p.m.** on the due date.
- Turn in a **printout of your README** at the **beginning of class** on the due date.
- Do not upload compiled programs (`main`, `test_stack`, `a.out`, `.exe`).

```cpp
/*****************************************************************************
*
*  Author:           (your name)
*  Email:            (your email address)
*  Label:            P01
*  Title:            Resizing Array Stack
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

## AI Tools

You may use AI tools as the syllabus allows: to explain, debug, or help you understand. You are responsible for every line you submit, and **I may ask you to explain your `resize`, `pop`, or copy constructor in person**. Your analysis must be about your data and in your words.

> [!IMPORTANT]
> Your code should be uploaded to your course repo placed in a **Programs** folder. Example: **`your_repository/Programs/P01`**

## Grading

| Part                                                             |  Points |
| :--------------------------------------------------------------- | ------: |
| Stack passes all 26 checks in `test_stack.cpp`                   |      25 |
| Rule of three done correctly (destructor, copy, assignment)      |      10 |
| Growth rules and shrink rule match the spec (counts are correct) |      10 |
| Experiments run and produce both tables and both CSV files       |      15 |
| Analysis questions (5 points each)                               |      30 |
| Program headers, comments, and formatting                        |      10 |
| **Total**                                                        | **100** |
| Bonus: `std::vector` growth                                      |      +5 |

A program that does not compile earns no credit for Parts 1 and 2 (see the syllabus: your programs must work).
