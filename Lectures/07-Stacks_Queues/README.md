<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L07-Stacks_Queues
name: L07-Stacks_Queues
title: Stacks and queues
description: Stacks, ring buffers, and deques, and how the one you choose changes
  the answer.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# Stacks and queues

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

Stacks and queues can do less than an array or a list, and that's what makes them useful. A stack gives you the newest item. A queue gives you the oldest. This lesson covers how to build them, what each one is good for, and what happens to a search when you swap one for the other.

## The slides

| Part | Topic | Slides | What moves |
| :---: | --- | --- | --- |
| 1 | [Stacks](#1-stacks) | [HTML](./decks/1-stacks.html) · [PDF](./decks/1-stacks.pdf) · [source](./decks/1-stacks.md) | Brackets, undo, and arithmetic |
| 2 | [Queues](#2-queues) | [HTML](./decks/2-queues.html) · [PDF](./decks/2-queues.pdf) · [source](./decks/2-queues.md) | A queue wrapping around an array |
| 3 | [Choosing one](#3-choosing-one) | [HTML](./decks/3-choosing.html) · [PDF](./decks/3-choosing.pdf) · [source](./decks/3-choosing.md) | Two ways through a maze, and a sliding window |

Step through an animation with the arrow keys, forward or back. **Gold** is what's happening now. GitHub shows HTML files as code, so download those to run them, or use the PDFs.

You should already know [arrays](../03-List_Vs_Array/) and [linked lists](../05-Linked_List/). After this lesson you should be able to:

- choose which end of an array or a list to use for a stack or a queue
- use a stack to match brackets, undo changes, and evaluate an expression
- build a queue in an array that wraps around, and make it grow
- explain how a queue and a stack search a maze differently
- decide which one a problem needs

---

## 1. Stacks

![A stack adds and removes C at the same end. A queue adds after C and removes A from the other end.](./images/ends.svg)

A **stack** is last in, first out. You `push` onto the top, `pop` from the top, and can look only at the top. You've been using one all along: when `a` calls `b` and `b` calls `c`, the last one called finishes first, so function calls live on a stack.

### Which end is the top?

| Built on | Put the top at | Why |
| --- | --- | --- |
| Array | The back | At the front, every push shifts everything |
| Linked list | The front | At the back, a pop needs the node before it |

### In C++

```cpp
#include <stack>

stack<int> s;
s.push(5);
int x = s.top();     // look at it
s.pop();             // remove it, returns nothing
```

On an empty stack, `top()` and `pop()` are **undefined behavior**. There's no error message, so check `empty()` first. If you write your own stack, throw an exception. Don't return 0, because 0 could be a real item.

### Matching brackets

`(a[i)]` has one of each bracket, but it's wrong. The bracket opened **last** has to be closed **first**, so use a stack. Push what opens. When something closes, it has to match the top.

![The closing parenthesis meets a square bracket on top of the stack.](./images/wrong.svg)

There are three ways to fail, and you have to check for all of them:

1. Something closes, and the stack is empty: `a + b)`
2. Something closes, and the top is the wrong kind: `(a[i)]`
3. The text ends, and the stack isn't empty: `(a + b`

### Undo and redo

Use two stacks. Before each change, push the old page on the undo stack. Undo pushes the page on the redo stack, and takes back the top of the undo stack. Redo does the opposite.

![The page says: to. The redo stack holds: to be or, to be.](./images/undo-2.svg)

Typing something new empties the redo stack, because those pages don't follow from this one any more.

### Arithmetic

In `20 - (3 + 4) * 2`, the `-` has to wait until the rest is done. **Postfix** puts each operator after its two numbers, so nothing has to wait and there are no parentheses: `20 3 4 + 2 * -`.

To turn ordinary notation into postfix, write numbers straight to the output and keep operators on a stack:

| When you read | Do this |
| --- | --- |
| a number | Write it |
| `(` | Push it |
| `)` | Pop and write until you reach the `(`, and drop both |
| an operator | Pop and write any that are as strong or stronger, then push it |
| the end | Pop and write everything left |

![Minus and times are waiting. The output is 20 3 4 +.](./images/convert-3.svg)

To evaluate postfix, keep the **numbers** on a stack. For an operator, pop two, do the math, and push the answer. The first one you pop goes on the **right**.

![The stack holds 20, 14.](./images/calc-3.svg)

Both steps read left to right once, and each item is pushed and popped at most once, so they're O(n).

---

## 2. Queues

A **queue** is first in, first out. Queues are often used between two things that work at different speeds, like a download and a video player. A queue used that way is called a **buffer**.

In a linked list, add at the tail and remove at the head:

![A, B, C. Remove A at the head. Add after C at the tail.](./images/linked.svg)

### In an array, it drifts

If `front` and `rear` only move to the right, you run off the end, even when the array is nearly empty:

![Slots 0 to 3 are empty. Slot 4 holds 5. front and rear are both 4.](./images/drift.svg)

Shifting everybody forward would fix it, but then every remove is O(n).

### Wrap around

Leave the items where they are, and move the **front**. When you reach the end of the array, go back to slot 0. Keep the position of the front, and a count:

```cpp
void enqueue(const T &item) {
    if (count == capacity()) grow();
    slots[(front + count) % capacity()] = item;
    count++;
}

T dequeue() {
    if (empty()) throw underflow_error("dequeue from an empty queue");
    T item = slots[front];
    front = (front + 1) % capacity();
    count--;
    return item;
}
```

![6 is in slot 0. 3, 4, 5 are in slots 2 to 4.](./images/ring-3.svg)

The queue is 3, 4, 5, 6. This is called a **ring buffer**, or a circular queue, because slot 0 comes right after slot 4:

<p align="center"><img src="./images/circle.svg" width="420" alt="Five slots in a ring. 6 is in slot 0, slot 1 is empty, and 3, 4, 5 are in slots 2 to 4."></p>

### Empty or full?

If you keep `front` and `rear`, with `rear` as the next free slot, then `front == rear` means the queue is empty, **or** full. You can keep a count, always leave one slot empty, or set `front` to -1 when the queue is empty. The count is the simplest.

### Growing

Copy the items in **queue order**, starting at `front`. If you copy slot for slot, the queue ends up with a gap in the middle.

![Copied as is, there is a gap between 5 and 6. Copied in queue order, 3 4 5 6 7 start at slot 0.](./images/grow.svg)

### Deques

A **deque** (say "deck") adds and removes at both ends. In a ring, adding at the front takes one step back:

```cpp
front = (front - 1 + capacity) % capacity;
slots[front] = item;
```

Without `+ capacity`, `-1 % 5` is -1 in C++, and you'd write outside the array.

### Does it matter?

These are rounded times from [timing.cpp](./examples/timing.cpp) to add one item and remove one, on an Apple laptop. Yours will differ.

| Waiting | Shift the array | Linked list | Ring |
| ---: | ---: | ---: | ---: |
| 100 | 4 ns | 12 ns | 5 ns |
| 1,000 | 35 ns | 12 ns | 5 ns |
| 10,000 | 360 ns | 14 ns | 5 ns |
| 100,000 | 5,900 ns | 16 ns | 5 ns |

For 100 items, shifting is fine. For 100,000, it's over 1,000 times slower than the ring. In a real program, use `std::queue` or `std::deque`.

---

## 3. Choosing one

### The same search, twice

To get out of a maze, keep a collection of squares to visit. Take one out, put in its open neighbors that you haven't seen, and repeat until you reach the exit. The only choice is **which one to take out**.

| Take the oldest: a queue | Take the newest: a stack |
| --- | --- |
| ![With a queue, the path from S to E takes 13 steps.](./images/maze-queue-2.svg) | ![With a stack, the path from S to E takes 27 steps.](./images/maze-stack-2.svg) |
| Spreads out in every direction | Follows one way as deep as it goes |
| Visited 39 squares | Visited 33 squares |
| **13 steps**, the shortest there is | 27 steps |

The queue visits everything 3 steps away before anything 4 steps away, so the first path it finds is a shortest one. That's **breadth-first search**. The stack goes deep, and when it hits a dead end, it goes back to the last choice it didn't take. That's **depth-first search**. You'll see both again with graphs.

### The largest in every window

What was the highest of the last 3 readings, at every point? For `4 2 7 3 5 1 6`, the answer is `7 7 7 5 6`. Checking every window takes n × k steps.

When the 7 arrives, the 4 and the 2 can never be the answer again. They're smaller, and they'll leave sooner. So keep only the items that could still win, largest first:

![The deque holds 7, 5. The 3 was knocked out.](./images/window-3.svg)

Items that can't win come off the **back**. Items that are too old come off the **front**. So it takes a deque:

```cpp
for (int i = 0; i < n; i++) {
    while (!d.empty() && a[d.back()] <= a[i]) d.pop_back();
    d.push_back(i);                              // positions, not values
    if (d.front() == i - k) d.pop_front();
    if (i >= k - 1) out.push_back(a[d.front()]);
}
```

There's a loop inside a loop, but each item goes in once and comes out at most once, so it's **O(n)**. With a million items and a window of 1,000, it took 9 ms, compared with 246 ms for checking every window. With a window of 10, checking every one was faster: 3 ms.

### Who leaves first?

| Take out | Use |
| --- | --- |
| The newest | Stack |
| The oldest | Queue |
| Either end | Deque |
| The most important | Priority queue |

You could build a priority queue from an [ordered list](../06-Ordered_List/). In Unit 2, a heap does it better.

---

## Run the code

You need a C++17 compiler and `make`.

```bash
cd examples
make stacks     # matching brackets, a calculator, and undo
make queues     # a queue that wraps around, and one that can't
make maze       # one search, with a queue and then with a stack
make window     # the largest item in every window, with a deque
make timing     # what different queues cost
```

---

## Practice

1. Is `{[()]()}` balanced? How tall does the stack get?
2. Turn `8 / (5 - 1) + 6` into postfix, and evaluate it.
3. You push 1, 2, 3 in that order, and pop whenever you like. Can they come out as `2 3 1`? As `3 1 2`?
4. A ring has 6 slots, `front` is 4, and `count` is 3. Which slots are in use? Where does the next item go? What are `front` and `count` after two removes?
5. How could you make a queue out of two stacks? What does it cost?
6. Stack, queue, or deque? Why?
   - Print the digits of a number, when `n % 10` gives you the last one first
   - Find the fewest moves to solve a small puzzle
   - Compare the first and last letters of a word, and work inward
   - Show the last 10 lines of a file that's too big to load
7. In the conversion rules, what goes wrong with `9 - 4 - 3` if you pop only the **stronger** operators, and not the equal ones?

<details>
<summary>Answers</summary>

1. Yes. It reaches **3**.
2. `8 5 1 - / 6 +`, which is **8**.
3. `2 3 1` works: push 1, push 2, pop, push 3, pop, pop. `3 1 2` doesn't. For 3 to come out first, 1 and 2 must both be on the stack, with 2 above 1.
4. Slots **4, 5, and 0**. The next goes in slot **1**, since (4 + 3) % 6 = 1. After two removes, `front` is 0 and `count` is 1.
5. Push new items on one stack. To remove, pop from the other. When that one is empty, first pour everything over from the first stack, which reverses the order. Each item is poured only once, so it's O(1) amortized, though a single remove can be O(n).
6. A stack, because it reverses them. A queue, because breadth-first search finds the shortest answer. A deque, because you take from both ends. A queue of 10 lines, because the oldest one leaves when a new one arrives. A ring suits that well, since its size never changes.
7. You get `9 4 3 - -`, which is 9 - (4 - 3) = **8**. The right answer is 2. Operators of equal strength have to go left to right.

</details>

### Try it in code

1. Add `pushFront` and `popBack` to [ring_queue.hpp](./examples/ring_queue.hpp), to make it a deque. Test it while it's wrapped around.
2. Change `balanced` to report the position of the first bracket that's wrong.
3. Change the neighbor order in [maze.cpp](./examples/maze.cpp). Which path changes length, and which can't?

---

## What's in this folder

| Item | What it is |
| --- | --- |
| [decks/](./decks/) | The three slide decks, with speaker notes |
| [examples/stacks.cpp](./examples/stacks.cpp) | Brackets, postfix, and undo |
| [examples/ring_queue.hpp](./examples/ring_queue.hpp) | A queue that wraps around and grows |
| [examples/queues.cpp](./examples/queues.cpp) | Tests it, next to one that drifts |
| [examples/maze.cpp](./examples/maze.cpp) | Breadth-first and depth-first search |
| [examples/window.cpp](./examples/window.cpp) | The largest in every window |
| [examples/timing.cpp](./examples/timing.cpp) | What different queues cost |
| [images/](./images/) | Figures, generated by [tools/figures.mjs](./tools/figures.mjs) |
| [original.md](./original.md) | The earlier version of these notes |

### Rebuilding the slides

```bash
npm ci
npm run figures     # only if you change a figure
npm run build       # writes the HTML and PDF for all three decks
```
