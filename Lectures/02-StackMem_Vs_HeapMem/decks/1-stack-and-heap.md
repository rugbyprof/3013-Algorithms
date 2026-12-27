---
marp: true
theme: msu
size: 16:9
paginate: true
title: Stack memory and heap memory
description: Where variables live, how long they last, and who cleans up, traced step by step in C++.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-stack-heap-dark.png)

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

## Stack memory and heap memory

Where do your variables live, and who cleans up after them?

<!-- Almost every structure in this course is built from pointers and new. Before we compare arrays and linked lists, everyone needs the same picture of memory. Students have used new and delete in earlier courses, but many have never seen where things go. -->

---

<!-- _class: compact -->

## This compiles and runs. Find three mistakes.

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

<!-- Give them two minutes in pairs, and don't give the answers yet. We fix this program near the end. The mistakes: it prints an address instead of the salary, the double made in multiplyByTwo is never deleted, and myList needs delete[]. This example was in the older version of these notes, so it's a real mistake that got published. -->

---

## Two questions about every variable

|                            | Stack                | Heap                  |
| -------------------------- | -------------------- | --------------------- |
| How do I get it?           | Declare it: `int x;` | Ask for it: `new int` |
| **How long does it last?** | Until its block ends | Until you `delete` it |
| **Who cleans up?**         | The compiler         | You                   |
| How big can it be?         | A few MB in total    | Most of your memory   |

> The stack is automatic. The heap is up to you.

<!-- C++ calls these automatic and dynamic storage duration. Avoid saying "statically declared" for local variables, because static means something else in C++. "Until its block ends" means the closing brace, which may come before the end of the function. -->

---

<!-- _class: split -->

## A program in memory

![From high addresses to low: the stack, growing down; free space; the heap, growing up; static variables; and code.](../images/layout.svg)

### Four regions

The **stack** and the **heap** change size while the program runs.

**Static** variables and globals exist once, for the whole run.

This is the traditional picture. Real systems move the pieces around, but the idea holds.

<!-- We draw high addresses at the top, so the stack grows down the page. Many books draw it the other way up. Modern systems randomize where each region starts, as a defense against attacks, and there are also regions for shared libraries. Each thread gets its own stack, and all threads share one heap. -->

---

## See it for yourself

`make map` prints where some variables live:

```text
Stack
  a   (main)       0x16f652278
  p   (main)       0x16f652270
  b   (outer)      0x16f65221c      main calls outer
  c   (inner)      0x16f6521fc      outer calls inner
Heap
  *p               0x100f19420
  *q               0x100f19430
Static
  counter          0x1007b4000
```

> Each call goes to a **lower** address. The stack grows down.

<!-- Run it live from the examples folder. The addresses change every run, but the groups stay together. These came from a Mac, with the call notes added on the slide. Point out p and *p: p itself is on the stack, and the int it points to is on the heap. Ask how far apart *p and *q are. 16 bytes, for a 4-byte int, because the allocator rounds up. -->

---

<!-- _class: dark -->

## The stack

Every function call gets a **frame**: space for its parameters and local variables.

A call pushes a frame. A return pops it.

The last function called is the first to finish: **last in, first out**.

<!-- Cafeteria trays: each call puts a new tray on top with everything that function needs, and returning takes the whole tray away. The frame also holds the return address, which says where to continue in the caller. Compilers keep some variables in registers instead, but the picture still works. -->

---

<!-- _class: split -->

## Start in main

![main holds a, 3; b, 4; and total, not set yet.](../images/calls-1.svg)

```cpp
int square(int n) {
    return n * n;
}
int sumSquares(int x, int y) {
    return square(x)
         + square(y);
}
int main() {
    int a = 3, b = 4;
    int total = sumSquares(a, b);
}
```

**How many frames** will there be at most?

<!-- Take guesses. There are four calls counting main, but never more than three frames at once. New frames are drawn below, to match the addresses we just saw. -->

---

<!-- _class: split -->

## Call sumSquares

![A frame for sumSquares appears below main, holding copies of a and b.](../images/calls-2.svg)

```cpp
int total = sumSquares(a, b);
```

A new frame holds the parameters. `x` and `y` are **copies** of `a` and `b`.

`main` is paused. Its variables are still there, but `sumSquares` can't see them by name.

<!-- Ask what happens to a if sumSquares changes x. Nothing: x is a separate variable in a separate frame. If the parameter were int &x, it would refer to a in main's frame instead. -->

---

<!-- _class: split -->

## Call square(3)

![A third frame holds n, 3.](../images/calls-3.svg)

```cpp
return square(x) + square(y);
```

Three frames, one for each function that has started and not finished.

`square` returns 9, and its frame is popped.

<!-- This list of unfinished calls is the call stack that a debugger shows. C++ doesn't say which of the two calls to square happens first. We assume left to right. -->

---

<!-- _class: split -->

## Call square(4)

![The second call to square uses the same spot, and n is now 4.](../images/calls-4.svg)

```cpp
return square(x) + square(y);
```

The new frame goes **in the same place** as the old one.

> Popping a frame doesn't erase it. The space just gets reused.

<!-- Nothing wipes the old value of n. It stays until something overwrites it. Remember this, because it explains why a dangling pointer sometimes seems to work. -->

---

<!-- _class: split -->

## Back in main

![Both other frames are gone and total is 25.](../images/calls-5.svg)

```cpp
int total = sumSquares(a, b);  // 25
```

Two functions came and went. We never cleaned up anything.

At most **three** frames existed at once, for four calls.

<!-- Compare with their guesses. The space a program needs depends on the deepest chain of calls, not on how many calls there are. We'll use that when we analyze recursion. -->

---

## Why is the stack so fast?

The CPU keeps the address of the end of the stack in a register, the **stack pointer**.

- **Push a frame:** subtract from the stack pointer.
- **Pop a frame:** add to it.

One instruction makes room for every local variable at once, whether there are 2 or 200.

> There's nothing to search for, because the next free space is always at the end.

<!-- The number of variables doesn't matter, because the compiler already knows the size of the frame. An object with a constructor still has to be constructed, and that takes time. -->

---

<!-- _class: compact -->

## The stack can run out

```cpp
void dive(int depth) {
    volatile char buffer[1024];     // a little over 1 KB per frame
    buffer[0] = 'x';
    if (depth % 1000 == 0) cout << "depth " << depth << endl;
    dive(depth + 1);                // no base case
    buffer[1] = 'y';
}
```

With an 8 MB stack, it crashes soon after `depth 7000`. That's a **stack overflow**.

Main stacks are usually **8 MB** on Linux and macOS, and **1 MB** on Windows. One big array can do it too:

```cpp
int big[10'000'000];                // 40 MB. Crash!
```

<!-- Build it with make overflow, then run ./overflow. Ask for a prediction first: 8 MB divided by about 1 KB is about 8,000. ulimit -s prints the limit in KB on Linux and Mac. Volatile stops the compiler removing the buffer. The big array may appear to work if the program never touches it. A vector of ten million ints is fine, because its items are on the heap. -->

---

<!-- _class: dark -->

## The heap

What if a function makes something that has to **outlive** it?

What if you don't know how big it is until the program runs?

Ask for memory with `new`. It's yours **until you give it back** with `delete`.

<!-- Rented shelves in a storage building: you can have any size, for as long as you like, but you have to return the key. The heap manager keeps track of which pieces are in use and which are free. -->

---

<!-- _class: split -->

## Trace: main calls makeScores

![Two frames on the stack. The heap is empty.](../images/trace-1.svg)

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

<!-- Have students draw this on paper with two columns, stack and heap, and update it at each step. The question marks are uninitialized values. In real code, initialize the pointer where you declare it. It's split here so each step fits on its own line. -->

---

<!-- _class: split -->

## new makes the array

![scores points to three ints on the heap.](../images/trace-2.svg)

```cpp
int *scores = new int[n];
```

There are **two things** here:

- `scores`, a pointer, **on the stack**
- three ints, **on the heap**

`new` returns the address of the first one. The array has no name, so the pointer is the only way to reach it.

<!-- The most common confusion is saying that the pointer is on the heap. Ask how many bytes are on the stack for scores: 8, whether the array has 3 items or 3 million. The ints aren't initialized. new int[n]() would set them to zero. -->

---

<!-- _class: split -->

## Write through the pointer

![The first item is now 90. The pointer did not change.](../images/trace-3.svg)

```cpp
scores[0] = 90;
```

Follow the arrow, then change what's there.

`scores[0]` means the same as `*scores`.

The pointer itself **didn't change**.

<!-- Ask what cout << scores would print. An address. That's the first mistake in the opening program, so see if anyone makes the connection. -->

---

<!-- _class: split -->

## makeScores returns

![Its frame is gone. The array is still on the heap, and mine points to it.](../images/trace-4.svg)

```cpp
mine = makeScores(count);
```

The frame is popped, and `scores` goes with it.

**The array stays.** We returned a copy of the address, so `main` can still reach it.

> The pointer and the thing it points to have different lifetimes.

<!-- This is the key slide. Ask what would happen if main ignored the return value. The array would still be there, and nobody could ever delete it. That's a leak. -->

---

<!-- _class: split -->

## delete[] gives it back

![The array has been given back, but mine still holds the old address.](../images/trace-5.svg)

```cpp
delete[] mine;
```

`delete` frees **what the pointer points to**, not the pointer.

`mine` still holds the old address. Using it now is a bug.

If you'll keep the pointer around, set it to `nullptr`.

<!-- Students often say "delete the pointer". The pointer is a stack variable and disappears when main ends. Setting it to nullptr helps because delete on nullptr does nothing, and using a null pointer usually crashes right away instead of quietly giving a wrong answer. -->

---

## Scope is not lifetime

**Scope** is where you can use a name. **Lifetime** is how long the thing exists.

|                                   | Scope of the name | Lifetime               |
| --------------------------------- | ----------------- | ---------------------- |
| `int x = 5;`                      | Its block         | Its block              |
| `static int x = 5;` in a function | Its block         | Until the program ends |
| `new int(5)`                      | It has no name    | Until `delete`         |

> Heap memory isn't "global". Only code that has the address can use it.

<!-- You'll often read that heap variables are global. They aren't. They can be used anywhere, but only if somebody passes the pointer along. The static variable is the one that surprises people: the name is local, but the value is still there on the next call. -->

---

<!-- _class: dark -->

## What goes wrong

Forget to delete. **Leak.**

Use it after it's gone. **Dangling pointer.**

Delete it twice. **Double delete.**

Use the wrong delete. **Mismatch.**

<!-- All four compile. That's why they matter. Some of them even run and give the right answer on your machine. -->

---

<!-- _class: split -->

## Leak: nobody has the address

![The function has returned, so its pointer is gone. Nothing points to the heap array.](../images/leak.svg)

```cpp
void leak() {
    int *p = new int[1000];
    p[0] = 1;
}
```

`p` is popped. The array isn't, and we've lost its address.

One leak is 4 KB. Call this a million times and it's **4 GB**.

<!-- The operating system takes everything back when the program ends, so a leak in a short program does little harm. In a server or a game that runs for days, it's a crash waiting to happen. Another way to leak: p = new int[2000] while p still points to the first array. -->

---

<!-- _class: split -->

## Dangling: the frame is gone

![p in main points to x, in a frame that no longer exists.](../images/dangling.svg)

```cpp
int *makeLocal() {
    int x = 42;
    int *p = &x;
    return p;       // x is about to go
}
```

This might print 42. It might print garbage. It might crash.

> "It worked when I ran it" proves nothing.

<!-- This is undefined behavior. Remember that square(4) reused the frame of square(3). The next function call will probably write over x. Compilers usually warn if you write return &x directly. Going through p hides it here, which is why the example does that. Ask for a fix: return the int itself. -->

---

<!-- _class: split -->

## Two pointers, one block

![p and q both hold the address of memory that has been given back.](../images/twice.svg)

```cpp
int *p = new int(42);
int *q = p;     // copies the address
delete p;
cout << *q;     // use after delete
delete q;       // double delete
```

Copying a pointer **doesn't copy** what it points to.

Setting `p` to `nullptr` wouldn't help `q`.

<!-- Both are undefined behavior. This is exactly what happens when you copy an object that owns memory and you haven't written a copy constructor: both objects delete the same array. We'll see it again when we write our own linked list. -->

---

## Match your new and delete

| You wrote                 | Clean up with |
| ------------------------- | ------------- |
| `new int`                 | `delete p;`   |
| `new int[100]`            | `delete[] p;` |
| `malloc(400)` (from C)    | `free(p);`    |
| `int x;` or `int a[100];` | nothing       |

> One `new`, one `delete`. One `new[]`, one `delete[]`.

<!-- Never delete the address of a stack variable. new and delete also run constructors and destructors, and malloc and free don't. With delete on an array, the behavior is undefined, and for an array of objects a likely result is that only the first destructor runs. -->

---

<!-- _class: compact -->

## Let a tool find it

Build with **AddressSanitizer**, then run your program as usual:

```bash
g++ -std=c++17 -g -fsanitize=address bugs.cpp -o bugs
./bugs after
```

```text
ERROR: AddressSanitizer: heap-use-after-free on address 0x602000000970
    #0  in useAfterDelete()  bugs.cpp:27      <- where you used it
    #1  in useAfterDelete()  bugs.cpp:26      <- where you deleted it
```

It gives you the bug, the line, and the line that freed the memory.

For leaks, it works on Linux. On a Mac, use `leaks --atExit -- ./bugs leak`.

<!-- The output is shortened. Run make bug-after, bug-dangling, bug-twice, bug-mismatch, and bug-leak from the examples folder. Encourage students to use this for every program they turn in. Valgrind is another option on Linux. The program runs more slowly, so turn it off for timing. -->

---

## The heap can get full of holes

![Six of twelve blocks are free, but never more than two in a row. A request for four blocks does not fit.](../images/fragments.svg)

Half the heap is free, and the request **still doesn't fit**. That's **fragmentation**.

Heap blocks are freed in any order, so gaps appear. The stack can't have gaps, because only the last frame can leave.

<!-- The allocator can't slide the used blocks together, because pointers all over the program hold their addresses. Real allocators limit the problem by grouping blocks of similar sizes and by asking the operating system for more memory. -->

---

<!-- _class: compact -->

## Is the heap slow?

|                                   |   Stack |      Heap |
| --------------------------------- | ------: | --------: |
| Get 64 bytes and give them back   |    1 ns | **15 ns** |
| Read the next item in an array    | 0.03 ns |   0.03 ns |
| Follow a link to a scattered node |         | **60 ns** |

- **Getting** heap memory is slower. `new` has to find a free block.
- **Using** it isn't. It's all the same RAM.
- **Jumping around** in it is very slow.

> The heap isn't slow. Lots of small, scattered pieces are.

<!-- Rounded results from make timing on an Apple laptop, best of five. Run it on yours, because the numbers will differ. The array figure is far below a nanosecond because the CPU adds several ints per instruction. Many notes, including the older version of these, say that reading the heap is slower because you go through a pointer. The array rows show that isn't the real cost. -->

---

<!-- _class: walk -->

## Together or scattered

![Array items sit side by side. The nodes 5, 8, 2, and 9 are far apart, so following the links jumps around memory.](../images/scatter.svg)

The CPU loads memory in chunks called **cache lines**, often 64 bytes. With an array, the next items arrive along with the first. With scattered nodes, almost every hop is a new trip to RAM.

> Both are O(n). One was over **1,000 times** faster per item.

<!-- This is the bridge to the next lecture, array versus linked list. The benchmark shuffles the nodes, so it's close to the worst case. A list built in one go often has its nodes near each other and does much better. Big O hides constants, and this constant is large. -->

---

## Better: let an object clean up

```cpp
#include <memory>

void work() {
    unique_ptr<int[]> scores = make_unique<int[]>(1000);
    scores[0] = 90;
}   // scores is destroyed here, and it deletes the array
```

The `unique_ptr` is **on the stack**, so C++ always destroys it on time. Its destructor calls `delete[]`.

> Tie heap memory to a stack object, and the cleanup is automatic.

<!-- This pattern is called RAII, resource acquisition is initialization. It works even if the function returns early or throws an exception, which is where hand-written deletes usually get missed. You can't copy a unique_ptr, so the two-pointers bug can't happen by accident. We'll still write new and delete by hand in this course, because building the structures is the point. -->

---

<!-- _class: split -->

## A vector uses both

![The vector object has a pointer, a size, 4, and a capacity, 4. Its four items are on the heap.](../images/vector-1.svg)

```cpp
vector<int> v = {5, 8, 2, 9};
```

The **object** is on the stack, usually 24 bytes: a pointer, a size, and a capacity.

The **items** are on the heap.

What happens if we call `v.push_back(7)`?

<!-- sizeof(v) is 24 whether it holds 4 items or 4 million. make owners prints it. Most implementations store three pointers, not a pointer and two numbers, but it carries the same information. The block is full, so a fifth item has nowhere to go. -->

---

<!-- _class: split -->

## A full vector moves

![The items were copied to a new block with room for eight. The old block was given back.](../images/vector-2.svg)

```cpp
v.push_back(7);
```

1. Get a bigger block.
2. Copy the items over.
3. Add the new item.
4. Give back the old block.

> Pointers to the old items now **dangle**.

<!-- Doubling is common, but some libraries grow by 1.5 times. Copying takes O(n), but it happens rarely enough that push_back is O(1) on average over many calls. That's amortized cost, and we cover it with array resizing. When v goes out of scope, its destructor frees the block. -->

---

<!-- _class: compact -->

## Which one should I use?

| Situation                                    | Use                           |
| -------------------------------------------- | ----------------------------- |
| Small, and only needed in this function      | A local variable              |
| Size known when you compile, and small       | A local array or `std::array` |
| Size known only when it runs, or it can grow | `vector`                      |
| Has to outlive the function                  | Return it by value            |
| Linked structures: lists, trees, graphs      | Nodes on the heap             |

> Start with the stack. Use the heap when you have a reason.

<!-- Returning by value is cheap, even for a big vector. The compiler builds it in the caller or moves it, so the items aren't copied. Nodes have to be on the heap because we make them one at a time and they outlive the function that inserts them. -->

---

<!-- _class: walk -->

## Two different things called a heap

![On the left, blocks of memory in no order. On the right, a min-heap tree with 2 at the root.](../images/two-heaps.svg)

They have **nothing to do with each other**. Heap memory is just a pile of blocks. The heap data structure keeps its smallest (or largest) item at the root.

The *stack*, though, really is a stack: push, pop, last in, first out.

<!-- We cover the data structure in the binary heap lecture. When someone says heap, ask which one. -->

---

<!-- _class: compact -->

## Back to the three mistakes

```cpp
cout << multiplyByTwo(salary);    // 1. prints an address
                                  // 2. nobody can delete the result: a leak
delete myList;                    // 3. needs delete[]
```

We could patch all three. Or we could notice that nothing here needs the heap:

```cpp
double multiplyByTwo(double input) {
    return input * 2.0;
}

int main() {
    double salary = 12345.67;
    cout << "double your salary is " << multiplyByTwo(salary) << "\n";
}
```

<!-- To patch it, save the returned pointer in a variable, print *result, then delete result, and use delete[] for myList. The rewritten version is shorter and faster, and it has nothing to clean up. -->

---

## Your turn

```cpp
int *build(int n) {
    int total = 0;
    int *list = new int[n];
    for (int i = 0; i < n; i++) list[i] = i;
    list = new int[n];
    return list;
}
```

1. Which variables are on the stack? What's on the heap?
2. After `int *a = build(5);`, how many ints are on the heap?
3. How many of them can you still delete?

<!-- 1. n, total, list, and i are on the stack. Two arrays of n ints are on the heap. 2. Ten. 3. Five. The first array leaked when list was given a new address. Follow-up: total is never used and causes no leak, because it's on the stack. -->

---

<!-- _class: dark -->

## What to Remember

- Each call pushes a **frame**, and returning pops it.
- A pointer and what it points to are **two things**, often in two places.
- Every `new` needs exactly **one** matching `delete`.
- Heap memory isn't slow to use. **Scattered** memory is.
- Let `vector` and `unique_ptr` do the cleanup when you can.

Next: **arrays and linked lists**, where all of this starts to matter.

<!-- Exit question: draw the stack and heap for a vector of three ints that's a local variable in main. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
