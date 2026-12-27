---
marp: true
theme: msu
size: 16:9
paginate: true
title: Thinking recursively
description: Folders, towers, and a paint bucket.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-recursion-dark.png)

<!-- _class: title -->

### CMPS 3013 / RECURSION 3 OF 3

## Thinking recursively

For a list, a loop is fine. What about a folder full of folders?

<!-- Third of three decks. All three examples branch, so a plain loop doesn't fit. make shapes runs them. -->

---

## When is it worth it?

Most of the first deck could have been loops, and loops would use less memory.

Recursion pays off when the problem is **made of smaller copies of itself**:

- a folder holds folders
- a comment has replies, and the replies have replies
- half of a sorting problem is a sorting problem

<!-- Ask for more: family trees, web pages with nested boxes, the brackets from the last lecture. Trees fill all of unit 2. -->

---

<!-- _class: split -->

## How big is this folder?

![Only the files have sizes. The four folders are unknown.](../images/folders-0.svg)

How big is `course`?

- A file knows its size.
- A folder is **everything in it**, added up.

How many levels deep can it go? We don't know, and it **doesn't matter**.

<!-- A loop inside a loop only handles two levels. -->

---

<!-- _class: split -->

## Finish the first folder

![images is 30.](../images/folders-1.svg)

`images` has only files in it:

10 + 20 = **30**

<!-- The call for course is still waiting, with 4 so far. -->

---

<!-- _class: split -->

## A folder in a folder

![old is 5, so code is 8.](../images/folders-2.svg)

`code` has to wait for `old`.

`old` is 5, so `code` is 3 + 5 = **8**.

<!-- Same rule at every level. -->

---

<!-- _class: split -->

## Add them up

![course is 42.](../images/folders-3.svg)

4 + 30 + 8 = **42**

Every folder waited for the ones inside it.

<!-- This is a tree, and we've just done a postorder traversal: the children before the parent. -->

---

<!-- _class: compact -->

## Four lines

```cpp
int totalSize(const Item &item) {
    int total = item.size;                  // 0 for a folder
    for (const Item &child : item.inside)
        total += totalSize(child);
    return total;
}
```

There's a loop **and** recursion. The loop goes across, and the recursion goes down.

Where's the base case?

<!-- It's hidden. A file has nothing inside, so the loop doesn't run and there are no more calls. An empty folder works for the same reason, and gives 0. -->

---

<!-- _class: dark -->

## Towers of Hanoi

Move the whole stack from **A** to **C**.

- One disk at a time
- Never put a bigger disk on a smaller one

Try it with three disks, or three coins. Then think about ten.

> Suppose a friend can move **nine**. What would **you** have to do?

<!-- Trust the smaller call. Your friend moves nine out of the way, you move the big one, and your friend moves the nine back on top. Quarters, nickels, and dimes work well for this. -->

---

<!-- _class: walk -->

## Get two out of the way

![Towers of Hanoi with three disks, at the start.](../images/hanoi-0.svg)

Disk 3 can't move until 1 and 2 are out of the way, on **B**.

<!-- That's the same puzzle, with two disks and a different target. -->

---

<!-- _class: walk -->

## Get two out of the way

![Towers of Hanoi with three disks, after move 1.](../images/hanoi-1.svg)

Disk 1 to C.

<!-- To move two, first move one. -->

---

<!-- _class: walk -->

## Get two out of the way

![Towers of Hanoi with three disks, after move 2.](../images/hanoi-2.svg)

Disk 2 to B.

<!-- The bigger of the two. -->

---

<!-- _class: walk -->

## Get two out of the way

![Towers of Hanoi with three disks, after move 3.](../images/hanoi-3.svg)

Disk 1 on top of it. **That's the first call finished.**

<!-- hanoi(2, A, B, C) just returned. -->

---

<!-- _class: walk -->

## Move the big one

![Towers of Hanoi with three disks, after move 4.](../images/hanoi-4.svg)

Disk 3 to C. It never has to move again.

<!-- The only line that isn't a call. -->

---

<!-- _class: walk -->

## Put the two back on top

![Towers of Hanoi with three disks, after move 5.](../images/hanoi-5.svg)

The same puzzle again, from **B** to C. Disk 1 to A.

<!-- Now A is the spare. -->

---

<!-- _class: walk -->

## Put the two back on top

![Towers of Hanoi with three disks, after move 6.](../images/hanoi-6.svg)

Disk 2 to C.

<!-- Ask for the last move. -->

---

<!-- _class: walk -->

## Put the two back on top

![Towers of Hanoi with three disks, after move 7.](../images/hanoi-7.svg)

Disk 1 to C. **7 moves.**

<!-- Ask how many four disks would take. They'd do this whole thing twice, and one more move. Worksheet 4 asks for the pattern, so let them find it there. -->

---

<!-- _class: compact -->

## Almost nothing to write

```cpp
void hanoi(int n, char from, char to, char spare) {
    if (n == 0) return;
    hanoi(n - 1, from, spare, to);
    cout << "disk " << n << ": " << from << " to " << to << endl;
    hanoi(n - 1, spare, to, from);
}
```

The three pegs **change jobs** in each call. Try writing this with a loop.

<!-- It can be done, but the loop doesn't look anything like the problem. The base case is zero disks: nothing to do. -->

---

<!-- _class: compact -->

## The paint bucket

Click on a square, and the color spreads until it hits a wall.

```cpp
void fill(vector<string> &picture, int r, int c) {
    if (outside(picture, r, c)) return;
    if (picture[r][c] != '.') return;     // a wall, or already painted
    picture[r][c] = '*';
    fill(picture, r, c + 1);              // right
    fill(picture, r + 1, c);              // down
    fill(picture, r, c - 1);              // left
    fill(picture, r - 1, c);              // up
}
```

What happens if you paint **after** the four calls?

<!-- It never ends. The right neighbor calls back to this square, which still looks unpainted. So mark first, then go on. This is a common mistake with graphs too. outside() is written out in shapes.cpp. -->

---

<!-- _class: split -->

## Watch it spread

![The first four squares go right along the top.](../images/fill-0.svg)

Start at **1** and go right as long as you can.

**Gold** squares have calls that haven't finished.

<!-- Right is tried first, every time. -->

---

<!-- _class: split -->

## Watch it spread

![After 13 squares, some calls have returned and others are waiting.](../images/fill-1.svg)

At a dead end, a call returns, and the one before it tries its **next** direction.

Nobody wrote any code to go back.

<!-- Compare with the maze from the last lecture. This is depth-first search again. -->

---

<!-- _class: split -->

## Watch it spread

![Every square connected to the start is painted. Three closed-off areas are not.](../images/fill-2.svg)

Finished. The closed-off squares were never touched.

<!-- Every call has returned, so nothing is gold. -->

---

<!-- _class: compact -->

## Where did the stack go?

In the last lecture, the maze search used a `stack` that we made. This one doesn't have any.

**The waiting calls are the stack.**

| | Recursion | Your own stack |
| --- | --- | --- |
| Code | Shorter | Longer |
| Where it's kept | Call stack: small | Heap: large |

An empty 100 by 100 picture goes **10,000** calls deep. What about a photo?

<!-- All 10,000 squares: every new square is reached from the one before. A 12-megapixel photo could go millions deep and crash. So real paint programs keep their own stack or queue. Any recursion can be rewritten this way. -->

---

## Your turn

For each one: what's the smallest problem, and how do you use the smaller answer?

1. How many **files** are in a folder, at any depth?
2. How **deep** do the folders go?
3. Print a number in binary.
4. How many squares did the paint bucket paint?

<!-- 1. A file is 1. A folder is the sum over what's in it. 2. A file is 0. A folder is 1 plus the largest of what's in it, or 1 if it's empty. 3. If n < 2, print n. Otherwise do n / 2 first, and then print n % 2. 4. Return 0 for a wall or a painted square, otherwise 1 plus the four calls. -->

---

<!-- _class: dark -->

## What to Remember

- Use recursion when the problem is **made of smaller copies** of itself.
- Trust the smaller call, and most of the code disappears.
- Mark where you've been **before** you go on.
- If it might go very deep, keep **your own** stack.

Next: **binary search**, which throws away half every time.

<!-- Come back to this deck when you start trees in unit 2. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
