---
marp: true
theme: msu
size: 16:9
paginate: true
title: Find the bugs
description: An ordered list program that prints the right answer, and what is wrong with it.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-ordered-list-dark.png)

<!-- _class: title -->

### CMPS 3013 / ORDERED LISTS 3 OF 3

## Find the bugs

It compiles. It prints the right answer. Would you turn it in?

<!-- Third of three decks. It uses find_the_bugs.cpp in the examples folder, the older program for this lecture. Have students open it on their own machines. Every bug here was confirmed by running the program. Let them look for ten minutes before you go on. -->

---

## It looks fine

[find_the_bugs.cpp](../examples/find_the_bugs.cpp) reads names and ages from `data.txt` and inserts them in order:

```text
Abby->Chuck->Daphne->Donnie->Echo->Gerald->MarkyMark->Raphael->NULL
```

That's the right answer. There are at least **five** things wrong.

> A program that works on one input has been tested on **one input**.

<!-- Ask them to list what they'd test. Good answers: duplicates, an empty file, a missing file, a new first name, and a new last name. -->

---

<!-- _class: compact -->

## Bug 1: reading the file

```cpp
fin >> person_count;
Person *PArray = new Person[person_count];
int i = 0;
while (!fin.eof()) {
    fin >> PArray[i].Name;
    fin >> PArray[i].Age;
    ++i;
}
```

Two questions:

1. What if the count at the top of the file is **too small**?
2. What if `data.txt` **isn't there**?

<!-- Give them time. For the second one, a file that failed to open never reaches the end of the file, because it never read anything. -->

---

<!-- _class: walk -->

## What happens

![The array has two slots, 0 and 1. Items 2 and 3 are written into memory after it.](../images/overflow.svg)

- **The count says 2, and there are 4 people:** it uses memory past the end of the array. AddressSanitizer reports a heap-buffer-overflow.
- **No file:** `eof()` is never true, so it loops **forever**.

`eof()` only becomes true **after** a read has hit the end. It can't tell you whether the next read will work.

<!-- We ran both of these. With the original data file, the loop also runs one extra time, because of the spaces at the end of the last line, and it reaches for PArray[8] in an array of 8. That read fails, so it does no harm. It's only luck. -->

---

<!-- _class: compact -->

## The fix: test the read itself

```cpp
ifstream in("data.txt");
if (!in) {
    cerr << "Can't open data.txt\n";
    return 1;
}

Person person;
while (in >> person.name >> person.age)
    people.insert(person);
```

The loop runs only when **both** reads worked. And since we insert each person right away, we don't need the array, or the count.

<!-- A comment in the original asks the same thing: it seems like we could have just inserted right into the list. Yes. This version also stops at a bad line, such as an age that isn't a number. -->

---

<!-- _class: compact -->

## Bug 2: a second Abby

```cpp
if (Temp->Data.Name < Head->Data.Name) {
    FrontSert(Temp);
} else if (Temp->Data.Name > Tail->Data.Name) {
    EndSert(Temp);
} else {
    OrderedSert(Temp);       // somewhere in the middle... right?
}
```

The first person in the list is Abby. Insert **another Abby**.

Which function gets called? Trace `OrderedSert` by hand.

<!-- The new Abby isn't less than the head, and isn't greater than the tail, so that node goes to OrderedSert, which assumes it belongs after the first node. Show them the function on the next slide. -->

---

<!-- _class: compact -->

## Trace it

```cpp
void OrderedSert(Node *x) {
    Node *Current = Head;
    Node *Previous = Head;             // not null!
    while (Current && Current->Data.Name < x->Data.Name) {
        Previous = Current;
        Current = Current->Next;
    }
    Previous->Next = x;
    x->Next = Current;
}
```

Abby < Abby is **false**, so the loop never runs. `Current` and `Previous` are both `Head`.

What do the last two lines do?

<!-- Previous->Next = x makes the first Abby point to the new one. x->Next = Current makes the new one point back to the first. -->

---

<!-- _class: walk -->

## The list is a circle

![Abby 67 points to Abby 21, which points back to Abby 67. Nothing points to Chuck.](../images/loop.svg)

It prints `Abby->Abby->Abby->` **forever**, and everyone else is lost.

Starting `Previous` at `Head` hides the mistake. If it started at **null**, the program would crash right here, and you'd find the bug the first time.

<!-- Slow and fast pointers from the linked list lecture would catch this. The fix is to handle all the cases with one walk, as in the first deck: start prev at null, and check it. -->

---

<!-- _class: compact -->

## Bugs 3 and 4: memory

```cpp
~OrderedList() {
    // needs implementing. Good practice of deleting a list via a traversal.
}
```

- **The destructor is empty**, so every node leaks. `PArray` is never deleted either. The `leaks` tool counts 9 leaked blocks.
- **There's no copy constructor or assignment operator.** Once you write the destructor, copying a list will delete its nodes twice.

Fixing the first one **exposes** the second.

<!-- Nine is the eight nodes and the array. This is the rule of three again. If you don't want to support copying, you can turn it off: OrderedList(const OrderedList &) = delete; -->

---

<!-- _class: compact -->

## Bug 5: Size and Tail

```cpp
OrderedList() {
    Size = 0;
    Head = NULL;
}
```

- `Size` is set to 0 and **never changes**.
- `Tail` is **never set** here. It works only because nothing reads it while the list is empty.

Give every member a starting value where you declare it:

```cpp
Node *head = nullptr;
Node *tail = nullptr;
int count = 0;
```

<!-- A pointer that isn't initialized holds garbage, not null, so checking it with if (Tail) wouldn't help. Nothing in the program shows Size, so nobody would notice it was wrong until they added a size function and trusted it. -->

---

<!-- _class: compact -->

## How would you have caught these?

| Try this                                     | It finds               |
| -------------------------------------------- | ---------------------- |
| A duplicate of the **first** item            | The circle             |
| A count that's too small, and a missing file | The reading loop       |
| `-fsanitize=address`                         | The overflow           |
| `leaks` on a Mac, or the sanitizer on Linux  | The missing destructor |
| `-Wall`                                      | None of these          |

> Test the edges, and let the tools do the rest.

<!-- Compiled with -Wall on Apple clang, the program gives no warnings at all. The commands for the tools are in the stack and heap lecture. -->

---

## Your turn

Fix `find_the_bugs.cpp` without looking at `ordered_list.hpp`. Then test it with:

1. A second Abby, and a second Raphael
2. A new first name, and a new last name
3. A file with no people in it, and no file at all
4. A copy of the list, where you change one and print both

When it passes, compare it with [ordered_list.hpp](../examples/ordered_list.hpp).

<!-- This makes a good lab. Have them write the tests first, and watch them fail. -->

---

<!-- _class: dark -->

## What to Remember

- The right answer on one input doesn't mean the program is **right**.
- Test the **read**, not `eof()`.
- Try **duplicates**, and try them at both ends.
- If you write a destructor, write the **copy** functions too.

Next: **stacks and queues**.

<!-- Ask everyone to name one test they'll add to their own first program. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
