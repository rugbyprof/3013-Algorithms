---
marp: true
theme: msu
size: 16:9
paginate: true
title: Stacks
description: Last in, first out: matching brackets, undo, and arithmetic.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-stacks-queues-dark.png)

<!-- _class: title -->

### CMPS 3013 / STACKS AND QUEUES 1 OF 3

## Stacks

You can only touch the top. Why would you want that?

<!-- First of three decks. Students wrote a stack and a queue for worksheet 1, so this moves quickly past the basics and spends its time on what stacks are good for. make stacks runs every example. -->

---

<!-- _class: walk -->

## Two ways to wait

![A stack adds and removes C at the same end. A queue adds after C and removes A from the other end.](../images/ends.svg)

- **Stack:** last in, first out. The newest item leaves first.
- **Queue:** first in, first out. The oldest item leaves first.

Both do **less** than an array or a list. That's the point: with fewer things you can do, there are fewer ways to get it wrong.

<!-- A stack of plates, and a line at the store. This deck is about stacks, the next one about queues, and the third is about what happens when you swap one for the other. -->

---

## You've been using one all along

```cpp
void c() { }
void b() { c(); }
void a() { b(); }
```

`a` calls `b`, and `b` calls `c`. Which one finishes first?

The **last** one called. That's why function calls live on a stack: the newest frame is always the next to go.

<!-- This is the call stack from the stack and heap lecture. Come back to it at the end of the deck, because the next lecture is recursion. -->

---

## Which end is the top?

| Built on | Put the top at | Why |
| --- | --- | --- |
| Array | The **back** | At the front, every push shifts everything |
| Linked list | The **front** | At the back, a pop needs the node before it |

Same stack, opposite ends. Put the top wherever the structure is **quick to change**.

<!-- Ask before showing the table. The costs come up on worksheet 3, so let them work out the Big-O there. The reason for the choice is what matters here. -->

---

<!-- _class: compact -->

## A stack in an array

```cpp
int items[100];
int count = 0;

void push(int x) {
    if (count == 100) throw overflow_error("stack is full");
    items[count++] = x;
}

int pop() {
    if (count == 0) throw underflow_error("stack is empty");
    return items[--count];
}
```

Why not just print a message and `return 0`?

<!-- Because 0 could be a real item. The caller can't tell the difference, and the program carries on with a wrong answer. The older notes did it that way. For P01 they build one that grows, so don't go further into resizing here. -->

---

<!-- _class: compact -->

## In C++, look before you pop

```cpp
#include <stack>

stack<int> s;
s.push(5);
int x = s.top();     // look at it
s.pop();             // remove it, returns nothing
```

- `pop()` doesn't return the item. Call `top()` first.
- On an **empty** stack, both are undefined behavior. There's no error message, so check `empty()` yourself.

<!-- This is a common surprise for people coming from Python or Java. The queue works the same way, with front() in place of top(). -->

---

<!-- _class: dark -->

## Do the brackets match?

Which of these are fine?

1. `(a[i] + b)`
2. `(a[i)]`
3. `(a + b`
4. `a + b)`

Would it be enough to **count** them?

<!-- Only the first is fine. Counting catches 3 and 4 but not 2, which has one of each. The order matters: whatever was opened last has to be closed first. Last in, first out. -->

---

<!-- _class: walk -->

## Push what opens

![The stack holds an opening parenthesis.](../images/match-0.svg)

An opening bracket goes on the stack. It's waiting to be closed.

<!-- Letters and operators are skipped. -->

---

<!-- _class: walk -->

## Push what opens

![The stack holds a parenthesis, then a square bracket.](../images/match-1.svg)

The newest one is on top, and it has to be closed **first**.

<!-- Ask the class to say push or pop before you go on. -->

---

<!-- _class: walk -->

## Match the top

![The square bracket closes. The stack holds a parenthesis.](../images/match-2.svg)

A closing bracket has to match the **top**. It does, so pop.

<!-- Ask the class to say push or pop before you go on. -->

---

<!-- _class: walk -->

## Match the top

![The parenthesis closes. The stack is empty.](../images/match-3.svg)

That matches too. We're at the end, and nothing is still open, so it's **balanced**.

<!-- Empty at the end is part of the test. Ask which of the four examples ends with something left over: number 3. -->

---

<!-- _class: walk -->

## One of each, and still wrong

![The closing parenthesis meets a square bracket on top of the stack.](../images/wrong.svg)

The `)` finds `[` on top. The `[` was opened last, so it has to be closed first.

Counting would have missed this one.

<!-- The program can stop right here. A compiler does this too, and that's how it knows which bracket to complain about. -->

---

<!-- _class: compact -->

## Three ways to fail

```cpp
for (char c : text) {
    if (opens(c)) open.push(c);
    if (closes(c)) {
        if (open.empty()) return false;            // nothing to close
        if (!matches(open.top(), c)) return false; // the wrong kind
        open.pop();
    }
}
return open.empty();                               // something left open?
```

One trip through the text: **O(n)**. Which of the three checks do people forget?

<!-- Usually the first or the last. Without the first, top() on an empty stack is undefined behavior. Without the last, (a + b passes. This is a short form; the full version is in stacks.cpp. -->

---

<!-- _class: walk -->

## Undo needs a stack

![The page says: to be or. The undo stack holds blank, to, and to be.](../images/undo-0.svg)

Before each change, push the old page on the **undo** stack.

<!-- Real editors save the change and not the whole page, but the stacks work the same way. -->

---

<!-- _class: walk -->

## Undo

![The page says: to be. The redo stack holds: to be or.](../images/undo-1.svg)

Undo: the page goes on the **redo** stack, and the top of the undo stack becomes the page.

<!-- Ask what's on each stack before you show it. -->

---

<!-- _class: walk -->

## Undo again

![The page says: to. The redo stack holds: to be or, to be.](../images/undo-2.svg)

Undo again. Redo would do the same thing in the other direction.

<!-- Two stacks facing each other, with the page in the middle. -->

---

<!-- _class: walk -->

## Then type something new

![The page says: to sleep. The redo stack is empty.](../images/undo-3.svg)

Type something new, and the redo stack is **emptied**. Why?

<!-- Redo would bring back a page that doesn't follow from this one. Everybody has lost work this way: undo a few times to look at something, press a key by accident, and redo is gone. -->

---

<!-- _class: dark -->

## How does a computer read this?

`20 - (3 + 4) * 2`

You look around for what to do first. A program reads left to right, and when it gets to the `-`, it **can't do it yet**.

**Postfix** puts each operator after its two numbers, so there are no parentheses and nothing to look for:

`20 3 4 + 2 * -`

<!-- Our usual way is called infix. Two steps: turn it into postfix with one stack, then evaluate the postfix with another. Both go left to right, once. -->

---

<!-- _class: compact -->

## Turning it into postfix

Numbers go straight to the output. **Operators wait on a stack.**

| When you read | Do this |
| --- | --- |
| a number | Write it |
| `(` | Push it |
| `)` | Pop and write until you reach the `(`, and drop both |
| an operator | Pop and write any that are **as strong or stronger**, then push it |
| the end | Pop and write everything left |

<!-- This is Dijkstra's shunting-yard algorithm, named after a railroad yard. As strong or stronger, because 9 - 4 - 3 has to work from the left. With only stronger, it would come out as 9 - (4 - 3) = 8, and not 2. -->

---

<!-- _class: walk -->

## An operator waits

![The minus is waiting. The output is 20.](../images/convert-0.svg)

`-` can't happen until we know what comes after it.

<!-- Ask what happens to the stack before you go on. -->

---

<!-- _class: walk -->

## A parenthesis starts over

![Minus, parenthesis, plus are waiting. The output is 20 3.](../images/convert-1.svg)

The `(` sits on the stack and protects the `-` below it. The `+` can't push it out.

<!-- A parenthesis counts as weaker than any operator, so nothing pops past it. -->

---

<!-- _class: walk -->

## Close it

![Minus is waiting. The output is 20 3 4 +.](../images/convert-2.svg)

Pop back to the `(`. The part in parentheses is finished.

<!-- Ask what happens to the stack before you go on. -->

---

<!-- _class: walk -->

## The stronger one goes on top

![Minus and times are waiting. The output is 20 3 4 +.](../images/convert-3.svg)

`-` is weaker than `*`, so it stays. The `*` will come out first.

<!-- If this had been a plus and not a times, the minus would come out now. -->

---

<!-- _class: walk -->

## At the end, empty the stack

![Nothing is waiting. The output is 20 3 4 + 2 * -.](../images/convert-4.svg)

Pop what's left. The numbers never changed order. Only the operators moved.

<!-- Each token is pushed and popped at most once, so it's O(n). -->

---

<!-- _class: compact -->

## Now evaluate it

Now the **numbers** wait on a stack.

- A number: push it.
- An operator: pop two, do the math, push the answer.

```cpp
int right = take();      // take() is top() and then pop()
int left  = take();
values.push(left - right);
```

The first one you pop is the one on the **right**.

<!-- The older number is on the left, and it's underneath. Worksheet 3 asks why this matters, so leave the reason for them if it hasn't been handed in yet. -->

---

<!-- _class: walk -->

## 20 3 4 + 2 * −

![The stack holds 20, 3, 4.](../images/calc-0.svg)

Three numbers, all waiting.

<!-- Ask what's on the stack next. -->

---

<!-- _class: walk -->

## 20 3 4 + 2 * −

![The stack holds 20, 7.](../images/calc-1.svg)

Pop 4 and 3. Push 7.

<!-- Ask what's on the stack next. -->

---

<!-- _class: walk -->

## 20 3 4 + 2 * −

![The stack holds 20, 7, 2.](../images/calc-2.svg)

Another number to wait.

<!-- Ask what's on the stack next. -->

---

<!-- _class: walk -->

## 20 3 4 + 2 * −

![The stack holds 20, 14.](../images/calc-3.svg)

Pop 2 and 7. Push 14.

<!-- Ask what's on the stack next. -->

---

<!-- _class: walk -->

## 20 3 4 + 2 * −

![The stack holds 6.](../images/calc-4.svg)

Pop 14 and 20. **One number is left, and that's the answer.**

<!-- If there aren't two numbers to pop, or more than one is left at the end, the expression was wrong. stacks.cpp checks for both. -->

---

## Your turn

1. Is `{[()]()}` balanced? How tall does the stack get?
2. Turn `8 / (5 - 1) + 6` into postfix, and evaluate it.
3. You push 1, 2, 3 in that order, and pop whenever you like. Can they come out as `2 3 1`? As `3 1 2`?

<!-- 1. Yes, and it reaches three. 2. 8 5 1 - / 6 +, which is 8. 3. 2 3 1 works: push 1, push 2, pop, push 3, pop, pop. 3 1 2 doesn't: for 3 to come out first, 1 and 2 are both on the stack with 2 on top. -->

---

<!-- _class: dark -->

## What to Remember

- A stack fits when the **newest** thing has to be finished first.
- Brackets, undo, and function calls are all **nested**, so they all use one.
- Check for **empty** before you pop.
- Pushing and popping each item once makes the whole job **O(n)**.

Next: the other end of the line.

<!-- If time is short, skip the conversion to postfix and keep the evaluation. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
