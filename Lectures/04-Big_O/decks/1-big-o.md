---
marp: true
theme: msu
size: 16:9
paginate: true
title: Big O notation
description: Count operations, compare growth rates and analyze C++ examples.
footer: CMPS 3013   /   Big O notation
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-big-o-dark.png)

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

## Big O notation

What happens to the work when the input doubles?

<!-- Adapted from the supplied reading “Big-O - Notation Explained with Examples” by Vineet Choudhary. Start by collecting three guesses about doubling the input. Revisit them with the graph on slide 6. -->

---

## What can a stopwatch tell us?

Run this function with **n = 10,000** on two different machines.

```cpp
void print_values(int n) {
    for (int i = 0; i < n; ++i) {
        std::cout << i << '\n';
    }
}
```

The elapsed times can differ. Both runs execute the output statement exactly 10,000 times.

> If n doubles, which counts double?

<!-- Ask for factors that affect a measurement, such as terminal speed, output buffering, CPU load and compiler settings. Count executions of the output statement, not characters or seconds. Assume n is nonnegative. -->

---

## The loop checks its condition one extra time

| Operation        | When n = 4 | When n = 10,000 | In general |
| ---------------- | ---------: | --------------: | ---------: |
| Initialize i     |          1 |               1 |          1 |
| Test i < n       |          5 |          10,001 |      n + 1 |
| Execute the body |          4 |          10,000 |          n |
| Increment i      |          4 |          10,000 |          n |

Counting each row’s operation as one unit gives **3n + 2** units in total.

Counting only the body gives **n**. Both counts grow linearly.

<!-- Trace i = 0, 1, 2, 3, 4. The final failed test ends the loop. For n = 0 the initialization and first test still occur. This is a cost model, not a count of machine instructions. -->

---

## Big O gives an upper bound

First choose an input size **n** and a resource to count. Let T(n) describe that cost.

| Notation | What it tells us about T(n)                                  |
| -------- | ------------------------------------------------------------ |
| O(g(n))  | Eventually, T(n) is at most a constant times g(n).           |
| Ω(g(n))  | Eventually, T(n) is at least a positive constant times g(n). |
| Θ(g(n))  | Both bounds hold, so the growth rate is tight.               |

**3n + 2** is O(n) and also O(n²). The tighter description is Θ(n).

<!-- The kind of bound and the choice of case are independent. Big O can bound best, average or worst case. Do not equate Omega with best case. Example cost functions here are nonnegative. For n at least 1, 3n ≤ 3n + 2 ≤ 5n. -->

---

<!-- _class: compact -->

## Eight growth rates worth recognizing

| Example function | Growth       | A place to see it                      |
| ---------------- | ------------ | -------------------------------------- |
| 1                | Constant     | Read one array element                 |
| log₂ n           | Logarithmic  | Halve a sorted search range            |
| n                | Linear       | Scan all items                         |
| n log₂ n         | Linearithmic | Merge sort                             |
| n²               | Quadratic    | Visit all ordered pairs                |
| n³               | Cubic        | Visit all ordered triples              |
| 2ⁿ               | Exponential  | Count subsets of n distinct items      |
| n!               | Factorial    | Count permutations of n distinct items |

Each function models growth. Actual costs depend on the work per step.

<!-- Subset and permutation rows count possibilities. Writing a full copy of every result adds output cost. Logarithm bases differ by a constant multiplier, so we can use base 2 for these examples. -->

---

<!-- _class: explorer -->

## How quickly does the work grow?

![Eight example functions on a logarithmic vertical axis, evaluated at input size 10.](../images/growth.svg)

On a logarithmic axis, equal vertical distances represent equal ratios of work.

<!-- In the interactive HTML slide, select Up to n², switch to Linear and double n from 8 to 16. Then switch on all curves. Ask where the lower curves went. Use Logarithmic to see them again. The printed chart gives a separate snapshot at n = 10. The plotted functions are examples, not exact runtimes. -->

---

<!-- _class: compact -->

## Doubling n can mean very different things

| Example work | n = 8 | n = 16 | Change                 |
| ------------ | ----: | -----: | ---------------------- |
| 1            |     1 |      1 | No change              |
| log₂ n       |     3 |      4 | Add 1                  |
| n            |     8 |     16 | Multiply by 2          |
| n log₂ n     |    24 |     64 | Multiply by about 2.67 |
| n²           |    64 |    256 | Multiply by 4          |
| 2ⁿ           |   256 | 65,536 | Multiply by 256        |

> For 2ⁿ, increasing n by **one** doubles the value. Doubling n squares it.

<!-- Ask which model predicts exactly four times the work. Contrast f(2n) with f(n + 1). For n log n, the doubling factor depends on n. -->

---

<!-- _class: figure -->

## Read one item or visit every item?

The same eight-element array supports both operations. Maroon marks the cells we read.

![One visit to the first element versus eight visits to the full array.](../images/visits.svg)

Reading the first item takes **Θ(1)** time. Visiting every item takes **Θ(n)** time.

<!-- In C++, a.front() requires a nonempty container. Assume constant-time access to fixed-size values and a fixed cost per visit. Ask what changes if every value is a variable-length string and we print every character. -->

---

<!-- _class: figure -->

## Halving the search range gives logarithmic growth

Start with 32 candidates. Each step keeps half of the remaining possibilities.

![Five halvings take a candidate range from 32 positions to one. The final position may still need a test.](../images/halve.svg)

Doubling the starting range to 64 adds **one halving step**.

<!-- Binary search uses comparisons on sorted data to discard a range. A successful lookup can stop early. This picture illustrates repeated halving, not an exact comparison count for every search. A sorted array supports constant-time access to the midpoint. -->

---

## How many times does the inner loop run?

```cpp
std::uint64_t pairs = 0;

for (std::size_t i = 0; i < a.size(); ++i)
    for (std::size_t j = 0; j < a.size(); ++j)
        ++pairs;
```

There are **n choices for i** and **n choices for j** for each i.

At n = 10, the counter reaches 100. At n = 1,000, it reaches **1,000,000**.

> What changes if j starts at i + 1?

<!-- These are ordered pairs of indices, including self-pairs. The code counts visits even if two positions store equal values. Have students predict the result for four elements before advancing. -->

---

<!-- _class: figure -->

## Skipping repeated pairs saves work

The full grid includes self-pairs in gold. Starting j at i + 1 keeps only the upper triangle.

![Four inputs give 16 ordered pairs including self-pairs, or six pairs when each distinct pair is counted once.](../images/pairs.svg)

The count falls from **n²** to **n(n − 1)/2**. Both grow as **Θ(n²)**.

<!-- Use A, B, C and D. The second loop visits 3 + 2 + 1 + 0 pairs. Here unique means unordered pairs of distinct indices. Duplicate values in an array do not change that count. -->

---

<!-- _class: compact -->

## Sequential loops add their costs

```cpp
for (int i = 0; i < n; ++i) visit(i);
for (int i = 0; i < n; ++i) visit(i);
```

Two passes give **2n visits**. A fixed multiplier leaves the growth rate linear.

| Another routine      | Visit count |
| -------------------- | ----------: |
| Read the first item  |           1 |
| Visit the first half |     ⌊n / 2⌋ |
| Print “Hi” 100 times |         100 |

For n ≥ 1, the total is **101 + ⌊n / 2⌋**, which is Θ(n).

<!-- Assume visit does constant work. The two loops finish in sequence. The last three rows describe a separate routine from the reading. A factor of two still matters for actual time and resources. -->

---

## Which term dominates as n grows?

Print every element once, then print the sum of every ordered pair.

| Input size | Single visits | Pair visits |     Total |
| ---------- | ------------: | ----------: | --------: |
| 10         |            10 |         100 |       110 |
| 100        |           100 |      10,000 |    10,100 |
| 1,000      |         1,000 |   1,000,000 | 1,001,000 |

For n ≥ 1, **n² ≤ n² + n ≤ 2n²**. The total is Θ(n²).

Try simplifying **n³ + 50n² + 10,000** and **(n + 30)(n + 5)**.

<!-- The cubic term dominates the first expression. Expand the second as n² + 35n + 150, which has a quadratic leading term. In the table the linear share shrinks from about nine percent to one tenth of one percent. -->

---

<!-- _class: figure -->

## Can a quadratic algorithm win on small inputs?

Compare two hypothetical costs, **100n** and **n²**, measured in the same units.

![A 100n model costs more than n squared for positive n below 100, then less for n above 100.](../images/crossing.svg)

At n = 10, n² wins. At n = 150, **100n** wins. The growth classes never changed.

<!-- The positive crossover is 100. At n = 10 the models give 1,000 and 100. At 150 they give 15,000 and 22,500. A smaller growth class does not establish a ranking for every input size. -->

---

## A search can stop early

```cpp
bool contains(const Values& a, int key, Count& probes) {
    for (int value : a) {
        ++probes;
        if (value == key) return true;
    }
    return false;
}
```

Start the counter at zero. Each iteration tests one array element against the key.

> What determines the number of comparisons besides n?

<!-- Values is a vector of integers and Count is an unsigned 64-bit counter. Ask where to put a matching key to make the search as cheap or expensive as possible. -->

---

<!-- _class: figure -->

## The same input size can have different costs

Count comparisons. Gold marks a match. A missing key forces the search to read every item.

![The first match takes one comparison, the middle match takes five and a missing key takes eight.](../images/cases.svg)

Best case **Θ(1)**. Worst case **Θ(n)**. An average needs a probability model.

<!-- For a successful search with each of n positions equally likely and a single match, the expected number of probes is (n + 1)/2. For these eight values that is 4.5. Different distributions or unsuccessful searches change the expectation. Big O can bound any one of these cost functions. -->

---

## Why does recursive Fibonacci get expensive?

```cpp
Count fib(unsigned n, Count& calls) {
    ++calls;
    if (n < 2) return n;
    auto left  = fib(n - 1, calls);
    auto right = fib(n - 2, calls);
    return left + right;
}
```

Each non-base call makes two smaller calls. Many calls ask for the same value.

How many calls to F(3) occur while computing F(5)?

<!-- Here n is the numerical argument and F(0) = 0, F(1) = 1. Count all calls, including the first one. Keep test inputs small so the result and counter fit. -->

---

<!-- _class: figure -->

## F(5) makes 15 calls to return 5

Gold highlights the two calls to F(3). Maroon highlights the three calls to F(2).

![Fibonacci of 5 makes fifteen calls. The subproblem F(3) occurs twice and F(2) three times.](../images/fib.svg)

The call count is **O(2ⁿ)**. A tighter bound is **Θ(φⁿ)**, where φ ≈ 1.618.

<!-- The call tree is not a full tree of depth n. The two branches have different argument sizes. C(0) = C(1) = 1 and C(n) = 1 + C(n − 1) + C(n − 2). Thus C(n) = 2F(n + 1) − 1. This is why doubling at each step is only an upper bound for this Fibonacci implementation. -->

---

## Time and extra space answer different questions

| Fibonacci method   | Work             | Peak extra space     |
| ------------------ | ---------------- | -------------------- |
| Plain recursion    | Θ(φⁿ) calls      | Θ(n) stack frames    |
| Memoized recursion | Θ(n) subproblems | Θ(n) cache and stack |
| Iteration          | Θ(n) updates     | Θ(1) stored values   |

**F(5)** makes 15 calls, but only five are active together on its deepest path.

> What information must survive until the next step?

<!-- Count fixed-width additions, excluding the input and output. The iterative version retains just the previous two values and a temporary. With arbitrary-precision integers the bit cost and space for a value grow with n. The demo uses small inputs. -->

---

<!-- _class: figure -->

## Optional proof. When does the bound hold?

To prove T(n) is O(g(n)), choose c > 0 and n₀ so that 0 ≤ T(n) ≤ c·g(n) for every n ≥ n₀.

![From n equals 50 onward, three n bounds two n plus fifty from above.](../images/bound.svg)

For **2n + 50**, choose c = 3 and n₀ = 50. Then 50 ≤ n, so 2n + 50 ≤ 3n.

<!-- Here g(n) = n. The graph suggests a threshold, and the inequality proves the claim beyond it. For the loop cost 3n + 2, another valid choice is c = 5 and n₀ = 1. -->

---

<!-- _class: mathline -->

## Optional proof. Can n² be O(n)?

Suppose some positive constant c and threshold n₀ make the following true for every n ≥ n₀.

**n² ≤ c · n**

For positive n, divide by n. The proposed bound now requires **n ≤ c**.

Pick any integer n larger than both c and n₀. The proposed inequality fails for that n.

> This argument defeats every possible choice of c and n₀.

<!-- Testing c = 1 alone would reject only that choice. The key step is to choose n after the proposed constants are fixed. For a quadratic upper bound, c = 1 and n₀ = 1 work with g(n) = n². -->

---

<!-- _class: dark -->

## Your turn. Count the visits.

```cpp
for (int i = 0; i < n; ++i) {
    for (int j = 0; j < 5; ++j) visit(i);
}
for (int i = 0; i < n; ++i) visit(i);
```

How many calls occur for n = 100? What happens when n doubles?

**What if the inner loop runs n times instead of five?**

<!-- Pause here. Require an exact expression before accepting a growth class. Assume every visit takes constant time. -->

---

## The inner loop limit changes the answer

| Inner loop limit | Total visits | n = 100 | n = 200 | Tight bound |
| ---------------- | ------------ | ------: | ------: | ----------- |
| Fixed at 5       | 5n + n       |     600 |   1,200 | Θ(n)        |
| Grows with n     | n² + n       |  10,100 |  40,200 | Θ(n²)       |

Count the work inside each loop, then add the cost of the final pass.

> Before naming a growth class, state the input size, the operation you counted and the case you analyzed.

<!-- Return to the opening question. The second count grows by slightly less than four times here because the linear term still contributes. For another exercise, ask about an inner limit of i instead of n. Adapted from the supplied Big O reading credited to Vineet Choudhary. -->

---

<!-- _class: dark -->

## What to Remember

- Count the **work**, not the seconds.
- Keep the term that grows **fastest**, and drop constant factors.
- Loops in a row **add**. Nested loops often **multiply**, but check the limits.
- Say which **case** you mean: best, average, or worst.
- Time and **extra space** are separate questions.

Next: **linked lists**, and what each operation costs.

<!-- Quick check: what happens to the work when n doubles, for n, n squared, and log n? It doubles, it goes up four times, and it grows by one step. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
