<details>
<summary>⚙️ Metadata (auto-managed by <code>readmees</code> — edit values, not structure)</summary>

```yaml
is_due: false
id: L02-StackMem_Vs_HeapMem
name: L02-StackMem_Vs_HeapMem
title: Stack memory and heap memory
description: Where variables live, how long they last, and who cleans up, traced step
  by step in C++.
category: Lectures
date_due:
  month: 12
  day: 25
  year: 2026
  hour: 1400
```

</details>

# Stack memory and heap memory

**CMPS 3013 · Advanced Structures and Algorithms · Midwestern State University**

[Presentation](./slides.html) · [PDF](./slides.pdf) · [Slide source with speaker notes](./slides.md) · [C++ code](./examples/) · [Original notes](./original.md)

Almost everything we build in this course uses pointers and `new`. To use them well, you need a clear picture of where your variables live, how long they last, and who cleans up after them.

After this lesson you should be able to:

- draw the stack and the heap at any point in a short program
- explain what happens to memory when a function is called and when it returns
- tell a pointer apart from the thing it points to
- recognize leaks, dangling pointers, double deletes, and mismatched deletes, and find them with a tool
- choose between a local variable, a `vector`, and `new`

## Contents

1. [The short version](#the-short-version)
2. [A program in memory](#a-program-in-memory)
3. [The stack](#the-stack)
4. [The heap](#the-heap)
5. [Scope is not lifetime](#scope-is-not-lifetime)
6. [What goes wrong](#what-goes-wrong)
7. [Finding memory bugs](#finding-memory-bugs)
8. [Is the heap slow?](#is-the-heap-slow)
9. [Letting objects clean up](#letting-objects-clean-up)
10. [Which one should I use?](#which-one-should-i-use)
11. [Two different things called a heap](#two-different-things-called-a-heap)
12. [Run the code](#run-the-code)
13. [Practice](#practice)
14. [What's in this folder](#whats-in-this-folder)

---

## The short version

| | Stack | Heap |
| --- | --- | --- |
| How do I get it? | Declare it: `int x;` | Ask for it: `new int` |
| How long does it last? | Until its block ends | Until you `delete` it |
| Who cleans up? | The compiler | You |
| How big can it be? | A few MB in total | Most of your memory |
| Cost to get it | Almost nothing | Some work each time |
| Can it have gaps? | No | Yes |

One way to picture it is a big building:

- **The stack is a pile of cafeteria trays.** Each function call puts a new tray on top, holding everything that function needs. When the function returns, its tray is taken away with everything on it.
- **The heap is a room of rented shelves.** You can rent a shelf of any size for as long as you like. You have to remember which shelf is yours, and you have to give it back.

Languages like Java and Python have a *garbage collector*, someone who walks around the room and clears shelves that nobody is using. C++ expects you to do it.

---

## A program in memory

![From high addresses to low: the stack, growing down; free space; the heap, growing up; static variables; and code.](./images/layout.svg)

- **Stack:** parameters and local variables
- **Heap:** anything made with `new`
- **Static:** globals and `static` variables, which exist once, for the whole run
- **Code:** your compiled program

This is the traditional picture. Real systems move the pieces around, partly for security, but the idea holds.

You can see it for yourself. [map.cpp](./examples/map.cpp) prints the addresses of some variables. `main` calls `outer`, and `outer` calls `inner`:

```text
Stack
  a   (main)       0x16f652278
  p   (main)       0x16f652270
  b   (outer)      0x16f65221c
  c   (inner)      0x16f6521fc
Heap
  *p               0x100f19420
  *q               0x100f19430
Static
  counter          0x1007b4000
```

The numbers change every time, but the groups stay together. Each function call goes to a **lower** address, so we say the stack grows down.

---

## The stack

Every function call gets a **frame**, which holds its parameters, its local variables, and a note about where to continue in the function that called it. A call *pushes* a frame, and a return *pops* it. The last function called is the first to finish: last in, first out.

```cpp
int square(int n) {
    return n * n;
}

int sumSquares(int x, int y) {
    return square(x) + square(y);
}

int main() {
    int a = 3, b = 4;
    int total = sumSquares(a, b);
}
```

**1. `main` starts.** It has one frame, and `total` doesn't have a value yet.

![main holds a, 3; b, 4; and total, not set yet.](./images/calls-1.svg)

**2. `main` calls `sumSquares`.** The new frame holds copies of `a` and `b`. Changing `x` wouldn't change `a`.

![A frame for sumSquares appears below main, holding copies of a and b.](./images/calls-2.svg)

**3. `sumSquares` calls `square(3)`.** There are now three frames, one for each function that has started and not finished.

![A third frame holds n, 3.](./images/calls-3.svg)

**4. `square(3)` returns, and `square(4)` starts.** The new frame goes in the same place as the old one.

![The second call to square uses the same spot, and n is now 4.](./images/calls-4.svg)

**5. Everything returns to `main`.**

![Both other frames are gone and total is 25.](./images/calls-5.svg)

There were four calls, counting `main`, but never more than three frames at once. The space a program needs depends on its **deepest** chain of calls, not on how many calls it makes.

Popping a frame doesn't erase it. The old values stay there until something overwrites them, which is why some bugs seem to work.

### Why it's fast

The CPU keeps the address of the end of the stack in a register called the **stack pointer**. Pushing a frame subtracts from it, and popping a frame adds to it. One instruction makes room for every local variable at once. There's nothing to search for, because the next free space is always at the end.

### Stack overflow

The stack has a fixed limit. For the main program it's usually 8 MB on Linux and macOS, and 1 MB on Windows. On Linux and Mac, `ulimit -s` prints yours in KB.

The usual way to run out is recursion that never stops. In [overflow.cpp](./examples/overflow.cpp), each frame takes a little over 1 KB. With an 8 MB stack, it crashes soon after depth 7,000.

One big array can do it too:

```cpp
int big[10'000'000];            // 40 MB on the stack: crash
vector<int> fine(10'000'000);   // the items are on the heap: no problem
```

---

## The heap

Use the heap when something has to outlive the function that made it, or when you don't know how big it will be until the program runs.

- In C++, get memory with `new` and give it back with `delete`.
- In C, those are `malloc` and `free`. Don't mix the two pairs.

```cpp
int *makeScores(int n) {
    int *scores = new int[n];
    scores[0] = 90;
    return scores;
}

int main() {
    int count = 3;
    int *mine;
    mine = makeScores(count);
    cout << mine[0];
    delete[] mine;
}
```

**1. `main` calls `makeScores`.** Nothing is on the heap yet.

![Two frames on the stack. The heap is empty.](./images/trace-1.svg)

**2. `new int[n]` makes the array.** There are two separate things here: `scores`, a pointer on the **stack**, and three ints on the **heap**. The array has no name, so the pointer is the only way to reach it.

![scores points to three ints on the heap.](./images/trace-2.svg)

**3. `scores[0] = 90` writes through the pointer.** The pointer itself doesn't change.

![The first item is now 90. The pointer did not change.](./images/trace-3.svg)

**4. `makeScores` returns.** Its frame is gone, and `scores` with it. The array is still there, and `mine` has a copy of its address.

![Its frame is gone. The array is still on the heap, and mine points to it.](./images/trace-4.svg)

**5. `delete[] mine` gives the array back.** It frees what the pointer points to, not the pointer. `mine` still holds the old address, and using it now would be a bug.

![The array has been given back, but mine still holds the old address.](./images/trace-5.svg)

If you keep a pointer around after deleting, set it to `nullptr`. Deleting `nullptr` does nothing, and using it usually crashes right away, which is easier to fix than a wrong answer.

---

## Scope is not lifetime

**Scope** is where you can use a name. **Lifetime** is how long the thing exists.

| | Scope of the name | Lifetime |
| --- | --- | --- |
| `int x = 5;` | Its block | Its block |
| `static int x = 5;` in a function | Its block | Until the program ends |
| `new int(5)` | It has no name | Until `delete` |

You may read that heap variables are "global". They aren't. Any function can use heap memory, but only if somebody gives it the address.

A `static` variable in a function is an unusual one. Only that function can use its name, but it keeps its value from one call to the next:

```cpp
int nextId() {
    static int id = 0;     // set to 0 once, not on every call
    return ++id;           // 1, then 2, then 3...
}
```

---

## What goes wrong

All of these compile. Some of them even seem to work. All but the leak are **undefined behavior**, which means C++ makes no promises about what will happen.

### Memory leak

![The function has returned, so its pointer is gone. Nothing points to the heap array.](./images/leak.svg)

```cpp
void leak() {
    int *p = new int[1000];
    p[0] = 1;
}                              // p is gone, but the array isn't
```

Nobody has the address any more, so nobody can delete the array. One leak here is 4 KB, and a million of them is 4 GB. The operating system takes the memory back when your program ends, but a server or a game might run for days.

You can also leak by giving a pointer a new address before deleting what it had.

### Dangling pointer

![p in main points to x, in a frame that no longer exists.](./images/dangling.svg)

```cpp
int *makeLocal() {
    int x = 42;
    int *p = &x;
    return p;                  // x is about to go
}
```

A **dangling pointer** holds the address of something that no longer exists. This one might print 42, print garbage, or crash. The next function call will probably write over that spot. Return the `int` itself instead.

### Use after delete, and double delete

![p and q both hold the address of memory that has been given back.](./images/twice.svg)

```cpp
int *p = new int(42);
int *q = p;                    // copies the address, not the int
delete p;
cout << *q;                    // use after delete
delete q;                      // double delete
```

Setting `p` to `nullptr` wouldn't help, because `q` still has the old address. The same thing happens when you copy an object that owns memory without writing a copy constructor.

### Mismatched delete

| You wrote | Clean up with |
| --- | --- |
| `new int` | `delete p;` |
| `new int[100]` | `delete[] p;` |
| `malloc(400)` | `free(p);` |
| `int x;` or `int a[100];` | nothing |

### Fragmentation

![Six of twelve blocks are free, but never more than two in a row. A request for four blocks does not fit.](./images/fragments.svg)

This one isn't a bug, just a cost. Heap blocks are freed in any order, so the free space can end up in small pieces. Half of this heap is free, and a request for four blocks still doesn't fit. The used blocks can't be moved together, because pointers all over the program hold their addresses.

---

## Finding memory bugs

Don't hunt for these by eye. Build with **AddressSanitizer** and run your program as usual:

```bash
g++ -std=c++17 -g -fsanitize=address bugs.cpp -o bugs
./bugs after
```

The report names the bug, the line where you used the memory, and the line where you freed it. Shortened:

```text
ERROR: AddressSanitizer: heap-use-after-free on address 0x602000000970
    #0  in useAfterDelete()  bugs.cpp:27
    #1  in useAfterDelete()  bugs.cpp:26
```

On Linux it reports leaks too. On a Mac, use the `leaks` tool on a program built **without** the sanitizer:

```bash
leaks --atExit -- ./bugs leak
```

---

## Is the heap slow?

You'll often hear that it is. It depends on what you're doing. These are rounded results from [timing.cpp](./examples/timing.cpp) on an Apple laptop. Yours will differ.

| | Stack | Heap |
| --- | ---: | ---: |
| Get 64 bytes and give them back | 1 ns | 15 ns |
| Read the next item in an array | 0.03 ns | 0.03 ns |
| Follow a link to a scattered node | | 60 ns |

- **Getting** heap memory is slower, because `new` has to find a free block and keep track of it.
- **Using** it isn't. The stack and the heap are in the same RAM.
- **Jumping around** in it is very slow.

![Array items sit side by side. The nodes 5, 8, 2, and 9 are far apart, so following the links jumps around memory.](./images/scatter.svg)

The CPU loads memory in chunks called **cache lines**, often 64 bytes. In an array, the next items arrive along with the first one. When nodes are scattered, almost every hop is a new trip to RAM.

Walking an array and walking a linked list are both O(n), but here the array was over 1,000 times faster per item. The test shuffles the nodes, so it's close to the worst case. A list built all at once does much better.

---

## Letting objects clean up

A variable on the stack is always destroyed on time. So put the cleanup in its destructor, and you can't forget it. This idea has an awkward name, **RAII** (resource acquisition is initialization).

### unique_ptr

```cpp
#include <memory>

void work() {
    unique_ptr<int[]> scores = make_unique<int[]>(1000);
    scores[0] = 90;
}   // scores is destroyed here, and it deletes the array
```

This works even if the function returns early or throws an exception. You can't copy a `unique_ptr`, so two of them won't delete the same thing.

### vector

A `vector` uses both kinds of memory. The object is on the stack and is usually 24 bytes. Its items are on the heap.

![The vector object has a pointer, a size, 4, and a capacity, 4. Its four items are on the heap.](./images/vector-1.svg)

This one is full. If we call `v.push_back(7)`, it gets a bigger block, copies the items, adds the 7, and gives back the old block:

![The items were copied to a new block with room for eight. The old block was given back.](./images/vector-2.svg)

Many libraries double the capacity, as in the picture. Any pointer to one of the old items now dangles.

We'll still write `new` and `delete` by hand in this course, because building the structures yourself is the point.

---

## Which one should I use?

| Situation | Use |
| --- | --- |
| Small, and only needed in this function | A local variable |
| Size known when you compile, and small | A local array or `std::array` |
| Size known only when it runs, or it can grow | `vector` |
| Has to outlive the function | Return it by value |
| Linked structures: lists, trees, graphs | Nodes on the heap |

Start with the stack. Use the heap when you have a reason.

---

## Two different things called a heap

![On the left, blocks of memory in no order. On the right, a min-heap tree with 2 at the root.](./images/two-heaps.svg)

Heap memory is a pile of blocks in no particular order. The heap data structure is a tree that keeps its smallest (or largest) item at the root. We cover that one in [binary heaps](../13-Binary_Heap/). They share a name and nothing else.

The *stack*, on the other hand, really is a stack.

---

## Run the code

You need a C++17 compiler and `make`.

```bash
cd examples
make map          # where do variables live?
make owners       # three ways to return a result, and who cleans up
make overflow     # builds it. Then run ./overflow, which is supposed to crash
make bug-after    # also bug-dangling, bug-twice, bug-mismatch, bug-leak
make timing       # how much does the heap cost?
```

---

## Practice

1. This program compiles and runs. Find three mistakes, and then rewrite it so it doesn't need the heap.

   ```cpp
   double *multiplyByTwo(double *input) {
       double *twice = new double;
       *twice = *input * 2.0;
       return twice;
   }

   int main() {
       double *salary = new double;
       *salary = 12345.67;
       double *myList = new double[3];

       cout << "double your salary is " << multiplyByTwo(salary) << "\n";

       delete salary;
       delete myList;
   }
   ```

2. After `int *a = build(5);`, how many ints are on the heap? How many can you still delete?

   ```cpp
   int *build(int n) {
       int total = 0;
       int *list = new int[n];
       for (int i = 0; i < n; i++) list[i] = i;
       list = new int[n];
       return list;
   }
   ```

3. In question 2, which variables are on the stack while `build` is running? Does `total` leak?
4. A recursive function uses 200 bytes per frame. About how deep can it go with a 1 MB stack?
5. A local variable `v` in `main` is a `vector<int>` with a million items. About how much of the stack does it use?
6. Why can the heap become fragmented when the stack can't?

<details>
<summary>Answers</summary>

1. It prints the **address** of the result instead of the result. The `double` made in `multiplyByTwo` is never deleted, so it **leaks**. `myList` was made with `new[]`, so it needs **`delete[]`**. Without the heap:

   ```cpp
   double multiplyByTwo(double input) {
       return input * 2.0;
   }

   int main() {
       double salary = 12345.67;
       cout << "double your salary is " << multiplyByTwo(salary) << "\n";
   }
   ```

2. **Ten** are on the heap, and you can delete **five**. The first array leaked when `list` was given a new address.
3. `n`, `total`, `list`, and `i`, plus everything in `main`. `total` can't leak, because its frame is popped when `build` returns.
4. About **5,000** calls. 1 MB is about 1,000,000 bytes, and 1,000,000 / 200 = 5,000.
5. Usually **24 bytes**. The items are on the heap.
6. Heap blocks are freed in any order, which leaves gaps. On the stack, only the last frame can leave, so all the free space stays in one piece.

</details>

### Try it in code

1. Change the buffer in `overflow.cpp` to 4,096 bytes. Predict where it will crash, then run it.
2. Remove the `shuffle` line in `timing.cpp`. How much faster is the linked list now, and why?
3. Print `v.capacity()` while you push 100 items onto a `vector`. When does it change, and by how much?

---

## What's in this folder

| Item | What it is |
| --- | --- |
| [slides.md](./slides.md) | The lecture, with speaker notes |
| [examples/map.cpp](./examples/map.cpp) | Prints the addresses of stack, heap, and static variables |
| [examples/owners.cpp](./examples/owners.cpp) | Returning a value, a raw pointer, and a smart pointer |
| [examples/overflow.cpp](./examples/overflow.cpp) | Fills up the stack |
| [examples/bugs.cpp](./examples/bugs.cpp) | Five memory bugs to run under AddressSanitizer |
| [examples/timing.cpp](./examples/timing.cpp) | Stack and heap timing |
| [images/](./images/) | Figures, generated by [tools/diagrams.mjs](./tools/diagrams.mjs) |
| [original.md](./original.md) | The earlier version of these notes |

### Rebuilding the slides

```bash
node tools/diagrams.mjs     # only if you change a figure
npm ci
npm run build               # writes slides.html and slides.pdf
```

## Further reading

- [The stack and the heap](http://www.learncpp.com/cpp-tutorial/79-the-stack-and-the-heap/), LearnCpp
- [What and where are the stack and heap?](http://stackoverflow.com/questions/79923/what-and-where-are-the-stack-and-heap), Stack Overflow

<sub>The earlier notes, and the salary example in question 1, are based on Paul Gribble's [Memory: Stack vs Heap](https://gribblelab.org/CBootCamp/7_Memory_Stack_vs_Heap.html).</sub>
