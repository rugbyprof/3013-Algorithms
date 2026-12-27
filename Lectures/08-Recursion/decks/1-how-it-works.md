---
marp: true
theme: msu
size: 16:9
paginate: true
title: How recursion works
description: Base cases, waiting calls, and what happens on the way back.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-recursion-dark.png)

<!-- _class: title -->

### CMPS 3013 / RECURSION 1 OF 3

## How recursion works

A function that calls itself. Why does it ever stop?

<!-- First of three decks. This one is about reading and writing simple recursive functions. The second is about cost, and the third is about problems where recursion is the natural choice. make basics runs the examples. -->

---

## How many people are in front of you?

You're in a long line, and you can't see the front.

Ask the person ahead of you: **"How many are in front of you?"** They ask the person ahead of **them**, and so on.

- The person at the front says **0**.
- Everybody else adds **1** to the answer they get, and passes it back.

Nobody had to count the whole line.

<!-- Act it out with a row of students. Notice that everyone does the same small job, that everybody has to wait for an answer, and that one person doesn't have to ask. -->

---

## Two parts

```cpp
int factorial(int n) {
    if (n == 0) return 1;              // base case
    return n * factorial(n - 1);       // recursive case
}
```

- **Base case:** small enough to answer right away.
- **Recursive case:** do a little, and hand off a **smaller** problem.

Every call has to move **toward** a base case, and it has to get there.

<!-- 5! is 5 times 4!. Ask them to name both parts in the line of people. -->

---

<!-- _class: walk -->

## factorial(3)

![factorial(3) starts.](../images/calls-0.svg)

It needs `factorial(2)` before it can multiply, so it **waits**.

<!-- Ask what happens next before you go on. -->

---

<!-- _class: walk -->

## factorial(3)

![factorial(2) starts. factorial(3) is waiting.](../images/calls-1.svg)

A second frame, with its **own** `n`. The first one is still there.

<!-- Each call has its own copy of n. That's what makes recursion possible. -->

---

<!-- _class: walk -->

## factorial(3)

![factorial(1) starts. Two calls are waiting.](../images/calls-2.svg)

Three calls have started. How many have finished?

<!-- None. -->

---

<!-- _class: walk -->

## The bottom

![factorial(0) is the base case. Three calls are waiting.](../images/calls-3.svg)

The base case. No more calls. This is as **deep** as it gets.

<!-- Four frames for n = 3, so n + 1 in general. -->

---

<!-- _class: walk -->

## Now go back

![factorial(0) returns 1.](../images/calls-4.svg)

It returns 1, and its frame goes away.

<!-- Ask what happens next before you go on. -->

---

<!-- _class: walk -->

## Now go back

![factorial(1) returns 1.](../images/calls-5.svg)

`factorial(1)` picks up where it left off: 1 × 1.

<!-- Ask what happens next before you go on. -->

---

<!-- _class: walk -->

## Now go back

![factorial(2) returns 2.](../images/calls-6.svg)

2 × 1 is 2. The multiplying all happens on the way **back**.

<!-- Ask what happens next before you go on. -->

---

<!-- _class: walk -->

## Done

![factorial(3) returns 6.](../images/calls-7.svg)

3 × 2 is 6. The newest call always finishes first, so this is a **stack**.

<!-- The same call stack as in lecture 2, and the same idea as the last lecture: last in, first out. -->

---

<!-- _class: dark -->

## Don't trace it. Trust it.

Tracing shows you how it works. It's a bad way to **write** it.

Ask three questions:

1. What's the smallest problem, and what's its answer?
2. **If** the smaller call gives the right answer, how do I use it?
3. Does every call get closer to the smallest problem?

If you can answer all three, it works for every size.

<!-- This is proof by induction. Students who try to hold every frame in their heads get lost at about the third one. The second question is the one to practice: assume the function already works. -->

---

## Add up the digits

`4096` is `409`, and then a `6`.

If somebody gives you the sum of the digits of 409, just add 6.

```cpp
int digitSum(int n) {
    if (n < 10) return n;
    return digitSum(n / 10) + n % 10;
}
```

What are the answers to the three questions?

<!-- 1. One digit: the answer is the digit. 2. Add the last digit. 3. n / 10 has one digit fewer. The older notes stop at n == 0, which works too and makes one more call. sum_digit_print.md builds the text 4 + 0 + 9 + 6 the same way, and basics.cpp has a short version. -->

---

<!-- _class: walk -->

## Before the call, or after it?

![Printing on the way in gives 1 2 3. Printing on the way back gives 3 2 1.](../images/order.svg)

```cpp
cout << p->data << " ";     // swap these two lines,
print(p->next);             // and the list prints backward
```

A singly linked list only points forward. Where does it remember the way back?

<!-- In the waiting calls. Each one has its own p. So printing a singly linked list backward uses O(n) stack space. This comes back with trees, where the three orders are called preorder, inorder, and postorder. -->

---

<!-- _class: compact -->

## Is it a palindrome?

Compare the ends. If they match, ask about **what's between them**.

```cpp
bool isPalindrome(const string &s, int left, int right) {
    if (left >= right) return true;
    if (s[left] != s[right]) return false;
    return isPalindrome(s, left + 1, right - 1);
}
```

There are **two** base cases. When is `left > right`, and not equal?

<!-- With an even number of letters: noon. After o and o, left passes right. With only left == right, an even palindrome would run past the middle. Extra parameters like left and right are common, so give the user a simple version that fills them in. -->

---

## When it never gets there

What does `factorial(-1)` do?

-1, -2, -3, ... It moves **away** from the base case. Every call adds a frame, until there's no stack left, and the program **crashes**.

```cpp
if (n < 0) throw invalid_argument("factorial needs n >= 0");
```

> Having a base case isn't enough. Every call has to **reach** it.

<!-- Confirmed with the version in the older notes: it ends with a segmentation fault. Also, factorial(13) doesn't fit in an int, and prints 1932053504 without any warning. That one isn't recursion's fault, but it surprises people. -->

---

<!-- _class: compact -->

## Your turn

1. What does `f(4)` print?

```cpp
void f(int n) {
    if (n == 0) return;
    cout << n << " ";
    f(n - 1);
    cout << n << " ";
}
```

2. Write `countDigits(n)` with no loop.
3. Write `count(p, x)`: how many nodes in a linked list hold `x`?

<!-- 1. 4 3 2 1 1 2 3 4. 2. If n < 10 return 1, otherwise 1 + countDigits(n / 10). 3. If p is null return 0, otherwise (p->data == x) + count(p->next, x). -->

---

<!-- _class: dark -->

## What to Remember

- A **base case**, and a step that gets **closer** to it.
- Every call has its own variables, and **waits** for the one it made.
- To write one, **trust** the smaller call.
- Work before the call happens going in. Work after it happens coming **back**.

Next: what does all that waiting cost?

<!-- If time is short, this deck and the first half of the next one are enough for binary search and the sorts. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
