# W01 — Arrays vs Linked Lists: Answers

|                 |      |
| :-------------- | :--- |
| **Name**        |      |
| **GitHub user** |      |
| **Date**        |      |

**How to use this file**

1. Copy this file into your course repo as `Worksheets/W01/W01-Answers.md`.
2. Replace every `...` with your answer. Leave the questions and headings alone so your answers are easy to find.
3. Put code answers inside the ` ```cpp ` blocks.
4. Run `git add`, `git commit`, and `git push` by **11:59 p.m. Monday, January 25**. Work that isn't pushed isn't turned in.

---

## Part 1 — Memory Layout

### Question 1 — Fill in the blank

| #   | Blank(s)                                         | Answer          |
| :-: | :----------------------------------------------- | :-------------- |
| 1   | address of `a[0]` · `a[7]` · `a[9]`              | ... · ... · ... |
| 2   | address of `a[i]` = ... + ... × ...              | ... + ... × ... |
| 3   | address of `d[3]`                                | ...             |

### Question 2 — Why?

1. Why array indexes start at 0: ...
2. Can you find the third node's address without following the pointers? Why or why not? ...

### Question 3 — The cost of pointers

| Structure          | Bytes for 1,000 ints | How many times the array? |
| :----------------- | :------------------- | :------------------------ |
| Array              | ...                  | 1×                        |
| Singly linked list | ...                  | ...                       |
| Doubly linked list | ...                  | ...                       |

---

## Part 2 — What Does It Cost?

### Question 4 — Fill in the table

| Operation                            | Array | Singly (head only) | Singly (head + tail) | Doubly (head + tail) |
| :----------------------------------- | :---: | :----------------: | :------------------: | :------------------: |
| Access the k-th item                 |  ...  |        ...         |         ...          |         ...          |
| Insert at the front                  |  ...  |        ...         |         ...          |         ...          |
| Insert at the back                   |  ...  |        ...         |         ...          |         ...          |
| Remove from the front                |  ...  |        ...         |         ...          |         ...          |
| Remove from the back                 |  ...  |        ...         |         ...          |         ...          |
| Search for a value (unsorted)        |  ...  |        ...         |         ...          |         ...          |
| Insert after a spot you already have |  ...  |        ...         |         ...          |         ...          |

### Question 5 — Find the catch

With a tail pointer, which "back" operation stays slow, and why? ...

---

## Part 3 — Count the Work

### Question 6 — Count it

1. Shifts to insert at index 0: ... · at index `i`: ...
2. Shifts to delete at index `i`: ...
3. Total shifts inserting `n` items, always at index 0 (formula): ... · for `n` = 1,000: ...
4. Total shifts inserting 1,000 items, always at the back: ...

---

## Part 4 — Trace and Debug

### Question 7 — Trace

| Line                                    | The list after this line |
| :-------------------------------------- | :----------------------- |
| `Node *head = nullptr;`                 | ...                      |
| `head = new Node(5, head);`             | ...                      |
| `head = new Node(8, head);`             | ...                      |
| `head->next = new Node(3, head->next);` | ...                      |
| `head = new Node(1, head);`             | ...                      |

### Question 8 — Find the bug

1. What is wrong with `popFront`: ...
2. Why `Node *&head` and not `Node *head`, and what goes wrong without the `&`: ...
3. Corrected version:

```cpp
void popFront(Node *&head) {

}
```

---

## Part 5 — Write It

### Question 9 — Array-based stack

```cpp
// capacity 100: push, pop, isEmpty, isFull

```

### Question 10 — List-based queue

```cpp
// front and rear pointers: enqueue, dequeue

```

### Question 11 — Which end?

Which end you add at, which end you remove from, and why it matters for a singly linked list: ...

---

## Part 6 — Pick the Structure

### Question 12 — Choose and justify

|   #   | Situation                                         | Structure | Why |
| :---: | :------------------------------------------------ | :-------- | :-- |
|   a   | Undo history in a text editor                     | ...       | ... |
|   b   | Playlist: skip forward and back, insert anywhere  | ...       | ... |
|   c   | Leaderboard: "who is ranked #k?"                  | ...       | ... |
|   d   | Jobs waiting for a printer                        | ...       | ... |
|   e   | Board game turn order, players can drop out       | ...       | ... |
|   f   | 1,000,000 sensor readings, memory is tight        | ...       | ... |

---

## Part 7 — Looking Ahead

### Question 13 — Count the copies

| When full, grow by… | Total copies for 16 pushes | Total copies for 1,024 pushes |
| :------------------ | :------------------------- | :---------------------------- |
| one slot            | ...                        | ...                           |
| doubling            | ...                        | ...                           |

1. **The pattern:** ...
2. **What doubling costs you instead:** ...

---

## Part 8 — About You (ungraded)

### Question 14 — Self check

Rate yourself from 1 (never heard of it) to 5 (could teach it).

| Topic                                   | 1–5 |
| :-------------------------------------- | :-: |
| Pointers, `new` and `delete`            | ... |
| Classes: constructors and destructors   | ... |
| Recursion                               | ... |
| Binary search tree insert and traversal | ... |
| Big-O notation                          | ... |
| Git and GitHub                          | ... |

**One thing you hope to get out of this course:** ...
