---
marp: true
theme: msu
size: 16:9
paginate: true
title: Choosing one
description: The same search with a queue and a stack, and a trick with a deque.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-stacks-queues-dark.png)

<!-- _class: title -->

### CMPS 3013 / STACKS AND QUEUES 3 OF 3

## Choosing one

The container decides who goes next, and that changes the answer.

<!-- Third of three decks. The maze gives them an early look at breadth-first and depth-first search, which come back with graphs in unit 3. make maze and make window run the examples. -->

---

<!-- _class: dark -->

## Get out of the maze

Keep a collection of squares **to visit**. Start with `S`.

1. Take one out. If it's the exit, stop.
2. Put in each open neighbor you haven't seen before.
3. Repeat.

Which one should you take out? The **oldest**, or the **newest**?

<!-- Take a guess from the class: which finds a shorter path, and which finds the exit sooner? Neighbors go in right, down, left, up. -->

---

<!-- _class: split -->

## With a queue: the oldest

![The first six squares visited with a queue spread out in both directions.](../images/maze-queue-0.svg)

**Gold** squares are waiting. Numbers show the order of the visits.

It takes turns, a step this way and a step that way.

<!-- The queue holds squares in order of their distance from S. -->

---

<!-- _class: split -->

## With a queue: the oldest

![After twenty squares, the search has spread in every direction.](../images/maze-queue-1.svg)

It spreads out like water. Everything 3 steps away is visited before anything 4 steps away.

<!-- This is why the first path it finds has to be a shortest one. -->

---

<!-- _class: split -->

## With a queue: the oldest

![The path from S to E takes 13 steps along the top and down the right side.](../images/maze-queue-2.svg)

**13 steps.** Nothing shorter exists.

It visited 39 squares to find it.

<!-- This is breadth-first search, or BFS. To get the path back, each square remembers which square put it in the collection. -->

---

<!-- _class: split -->

## With a stack: the newest

![The first six squares visited with a stack.](../images/maze-stack-0.svg)

Same maze, same code, but now we take the **newest**.

It picks one way and keeps going.

<!-- Down went in after right, so down comes out first. -->

---

<!-- _class: split -->

## With a stack: the newest

![After twenty squares, the search has followed one long path.](../images/maze-stack-1.svg)

It goes as deep as it can. The gold square near the start has been waiting **since the beginning**.

<!-- When it hits a dead end, the top of the stack is the most recent choice it didn't take. That's backtracking, and nobody had to program it. -->

---

<!-- _class: split -->

## With a stack: the newest

![The path from S to E takes 27 steps, winding through the left side.](../images/maze-stack-2.svg)

**27 steps**, about twice as long.

It visited 33 squares, a few less than the queue.

<!-- This is depth-first search, or DFS. It found a way out, but not a good one. In another maze it could be luckier, or much worse. Strictly, a recursive DFS marks squares when it visits them, not when they're added, so its order can differ a little from this one. -->

---

<!-- _class: compact -->

## What changed in the code?

```cpp
queue<Cell> todo;       // or:  stack<Cell> todo;

while (!todo.empty()) {
    Cell now = todo.front();        // or:  todo.top();
    todo.pop();
    // ... put in the neighbors we haven't seen
}
```

|       | Search        | Path it finds    |
| ----- | ------------- | ---------------- |
| Queue | Breadth-first | The **shortest** |
| Stack | Depth-first   | Just a path      |

<!-- In maze.cpp it's one template that runs with both. Marking squares as seen is what keeps it from walking in circles forever. We'll do both again on graphs in unit 3. -->

---

## The largest in every window

The highest temperature over the last 3 days, every day:

`4 2 7 3 5 1 6`   gives   `7 7 7 5 6`

Looking at every item in every window takes **n × k** steps. For a million readings and a window of 1,000, that's a billion.

When the 7 arrives, could the 4 or the 2 ever be the answer again?

<!-- No. The 7 is larger, and it will stay in the window longer than they will. That's the whole idea: throw away anything that can't win. -->

---

<!-- _class: walk -->

## Keep the ones that could win

![The deque holds 4, 2.](../images/window-0.svg)

The deque holds the ones that **could still win**, largest first. After the 4 goes, the 2 might be the largest.

<!-- Ask what's going to happen to the deque before you go on. -->

---

<!-- _class: walk -->

## Remove from the back

![The deque holds 7. The 4 and 2 are gone.](../images/window-1.svg)

4 and 2 are smaller **and** older. Take them off the **back**.

<!-- Ask what's going to happen to the deque before you go on. -->

---

<!-- _class: walk -->

## Add at the back

![The deque holds 7, 3.](../images/window-2.svg)

3 is smaller, but newer. It gets its chance once the 7 is gone.

<!-- Ask what's going to happen to the deque before you go on. -->

---

<!-- _class: walk -->

## Remove from the back

![The deque holds 7, 5.](../images/window-3.svg)

The 3 can't win any more. The 7 is still in the window, just barely.

<!-- Ask what's going to happen to the deque before you go on. -->

---

<!-- _class: walk -->

## Remove from the front

![The deque holds 5, 1. The 7 is gone.](../images/window-4.svg)

The 7 is too old. Take it off the **front**. The 5 is already next in line.

<!-- To know when it's too old, the deque stores positions, not values. -->

---

<!-- _class: walk -->

## Done

![The deque holds 6.](../images/window-5.svg)

Both ends get used, so we need a **deque**.

<!-- The answer is always at the front. -->

---

<!-- _class: compact -->

## A loop in a loop, and still O(n)

```cpp
for (int i = 0; i < n; i++) {
    while (!d.empty() && a[d.back()] <= a[i]) d.pop_back();
    d.push_back(i);
    if (d.front() == i - k) d.pop_front();
    if (i >= k - 1) out.push_back(a[d.front()]);
}
```

Each item goes in **once** and comes out **at most once**. With a million items:

| Window | Look at them all | Deque |
| -----: | ---------------: | ----: |
|     10 |             3 ms |  9 ms |
|  1,000 |           246 ms |  9 ms |

<!-- Count the total work, not the worst single step. That's the same argument as for the growing array. For a window of 10, the simple way is faster, because the compiler can do several comparisons at once. From make window; yours will differ. -->

---

<!-- _class: compact -->

## What if somebody is more important?

A **priority queue** takes out the most important item, however long it has been there.

| Take out           | Use            |
| ------------------ | -------------- |
| The newest         | Stack          |
| The oldest         | Queue          |
| Either end         | Deque          |
| The most important | Priority queue |

You could keep a sorted list, or an unsorted one and search it. **Which operation do you want to be slow?**

<!-- The ordered list from the last lecture is one way to build it. Leave the costs for them to work out on worksheet 3. In unit 2 a binary heap makes both operations O(log n). -->

---

## Your turn

Which one would you use, and why?

1. Print the digits of a number, when `n % 10` gives you the last one first.
2. Find the fewest moves to solve a small puzzle.
3. Check whether a word reads the same in both directions, by comparing its ends.
4. Show the last 10 lines of a file that's too big to load.
5. Find your way through a maze, when any way will do.

<!-- 1. Stack, it reverses them. 2. Queue: breadth-first search finds the shortest. 3. Deque. 4. A queue of 10 lines: add the new one, remove the oldest. A ring buffer is ideal, because the size never changes. 5. Either. A stack often needs less memory, because it doesn't hold a whole frontier. -->

---

<!-- _class: dark -->

## What to Remember

- The container decides **who goes next**.
- Queue: spreads out, finds the **shortest** path. Stack: goes deep, and **backtracks**.
- In once and out once means **O(n)**, even with a loop inside a loop.
- Pick by asking: who should leave **first**?

Next: **recursion**, where the language keeps the stack for you.

<!-- To lead into recursion: the maze search with a stack can be written with no stack at all, if the function calls itself. Ask them where the stack went. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
