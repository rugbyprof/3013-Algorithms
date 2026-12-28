# W03 — Linked Lists, Stacks & Queues: Answers

|                 |      |
| :-------------- | :--- |
| **Name**        |      |
| **GitHub user** |      |
| **Date**        |      |

**How to use this file**

1. Copy this file into your course repo as `Worksheets/W03/W03-Answers.md`.
2. Replace every `...` with your answer. Leave the questions and headings alone so your answers are easy to find.
3. Put code answers inside the ` ```cpp ` blocks.
4. Run `git add`, `git commit`, and `git push` by **11:59 p.m. Monday, February 8**. Work that isn't pushed isn't turned in.

---

## Part 1 — The Textbook's SLList

### Question 1 — Trace

Start with an empty `SLList`. Write the list head to tail like `4 -> 7`, or `empty`. For head and tail, write the value in that node, or `null`.

|   #   | Call       | List (head → tail) | head  | tail  |   n   | Returns |
| :---: | :--------- | :----------------- | :---: | :---: | :---: | :-----: |
|   1   | `push(4)`  | 4                  |   4   |   4   |   1   |         |
|   2   | `add(7)`   | ...                |  ...  |  ...  |  ...  |   ...   |
|   3   | `push(2)`  | ...                |  ...  |  ...  |  ...  |   ...   |
|   4   | `remove()` | ...                |  ...  |  ...  |  ...  |   ...   |
|   5   | `pop()`    | ...                |  ...  |  ...  |  ...  |   ...   |
|   6   | `remove()` | ...                |  ...  |  ...  |  ...  |   ...   |
|   7   | `add(9)`   | ...                |  ...  |  ...  |  ...  |   ...   |
|   8   | `push(1)`  | ...                |  ...  |  ...  |  ...  |   ...   |

1. The three rows with an empty-list special case, and which pointer needed extra care in each: ...

### Question 2 — Find the bug

1. What happens on `add(5)` with an empty list, and which line goes wrong: ...
2. The pointer that never gets set: ...
3. Corrected `add(x)`:

```cpp

```

---

## Part 2 — The DLList and Its Dummy Node

### Question 3 — Count the steps

`n = 10`.

| Call          | Walks from (front / back) | Steps | Node returned |
| :------------ | :------------------------ | :---: | :------------ |
| `getNode(2)`  | ...                       |  ...  | item 2        |
| `getNode(4)`  | ...                       |  ...  | item 4        |
| `getNode(5)`  | ...                       |  ...  | item 5        |
| `getNode(8)`  | ...                       |  ...  | item 8        |
| `getNode(10)` | ...                       |  ...  | ...           |

- Most steps any call takes when n = 10: ...
- For any n, about ..., which is still O(...)

### Question 4 — Find the bug

The list is `A B C`; the call is `addBefore(node C, 'X')`.

1. What `u->prev` and `u->next` point to after the call: ...
2. What front-to-back prints, and what back-to-front prints: ...
3. The four pointer lines in an order that works:

```cpp

```

### Question 5 — Why the dummy?

1. Three cases where the two unlink lines break without a dummy, and what goes wrong in each:
   - ...
   - ...
   - ...
2. What the dummy node costs: ...

---

## Part 3 — Circular Lists

### Question 6 — Fill in the blank

1. With only a `tail` pointer, the front node is: ...
2. Costs:

   | Insert at the front | Insert at the back | Remove from the front | Remove from the back |
   | :-----------------: | :----------------: | :-------------------: | :------------------: |
   |         ...         |        ...         |          ...          |         ...          |

3. The extra step for inserting at the back: ...

### Question 7 — Trace the circle

Seven players, count off three.

| Out, in order |  1st  |  2nd  |  3rd  |  4th  |  5th  |  6th  | Survivor |
| :------------ | :---: | :---: | :---: | :---: | :---: | :---: | :------: |
| Player        |   3   |   6   |  ...  |  ...  |  ...  |  ...  |   ...    |

1. Why a circular list fits, and what an ordinary list would make you do: ...
2. Which node you must hold to unlink in O(1), and why: ...

---

## Part 4 — Stack, Queue, Deque, Priority Queue

### Question 8 — Fill in the table

Write **O(1)\*** for O(1) amortized.

|   #   | Interface      | Built on                                 |   Add    |  Remove  |
| :---: | :------------- | :--------------------------------------- | :------: | :------: |
|   a   | Stack          | `ArrayStack`, working at the back        |   ...    |   ...    |
|   b   | Stack          | `SLList`, working at the head            |   ...    |   ...    |
|   c   | Queue          | `ArrayDeque`                             |   ...    |   ...    |
|   d   | Queue          | `SLList`: add at tail, remove at head    |   ...    |   ...    |
|   e   | Deque          | `DLList` with a dummy, either end        |   ...    |   ...    |
|   f   | Priority queue | Unsorted array (add at the back)         |   ...    |   ...    |
|   g   | Priority queue | Array sorted largest to smallest         |   ...    |   ...    |
|   h   | Priority queue | Sorted linked list, smallest at the head |   ...    |   ...    |
|   i   | Priority queue | Binary heap (week 7)                     | O(log n) | O(log n) |

1. Which of f, g, h for a million adds and ten `removeMin`s, and why: ...

### Question 9 — A stack at work

`6 2 3 + * 4 2 / -`, the stack after each token, bottom to top:

| Token       |   6   |   2   |   3   |   +   |   *   |   4   |   2   |   /   |   −   |
| :---------- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Stack after |   6   |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |  ...  |

- Value of the expression: ...
- Why the order of the two pops matters for `/` and `−` but not `+` and `*`: ...

### Question 10 — Trace a priority queue

|   #   | Call          | List after (head first) | Comparisons | Returns |
| :---: | :------------ | :---------------------- | :---------: | :-----: |
|   1   | `insert(5)`   | 5                       |      0      |         |
|   2   | `insert(2)`   | ...                     |     ...     |         |
|   3   | `insert(8)`   | ...                     |     ...     |         |
|   4   | `insert(5)`   | ...                     |     ...     |         |
|   5   | `removeMin()` | ...                     |      —      |   ...   |
|   6   | `insert(6)`   | ...                     |     ...     |         |
|   7   | `removeMin()` | ...                     |      —      |   ...   |

1. Does the new 5 go before or after the old one, and why that's fair: ...

### Question 11 — Pick the interface

|   #   | Situation                                                  | Interface | Why  |
| :---: | :--------------------------------------------------------- | :-------- | :--- |
|   a   | A web browser's Back button                                | ...       | ...  |
|   b   | Web server requests, answered in arrival order             | ...       | ...  |
|   c   | An emergency room, most urgent patient first               | ...       | ...  |
|   d   | Undo that keeps only the last 100 actions                  | ...       | ...  |
|   e   | Checking that every `(`, `[`, `{` is closed in order       | ...       | ...  |
|   f   | A simulation that handles the earliest event next          | ...       | ...  |
