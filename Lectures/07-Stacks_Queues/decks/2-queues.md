---
marp: true
theme: msu
size: 16:9
paginate: true
title: Queues
description: First in, first out, in an array that never runs off the end.
footer: CMPS 3013   /   Advanced Structures and Algorithms
---

<!-- _class: cover -->
<!-- _paginate: false -->
<!-- _footer: "" -->

![Midwestern State University, Advanced Structures and Algorithms, CMPS 3013](../images/cmps-3013-header-stacks-queues-dark.png)

<!-- _class: title -->

### CMPS 3013 / STACKS AND QUEUES 2 OF 3

## Queues

Everybody gets a turn. The hard part is fitting it into an array.

<!-- Second of three decks. The main idea is the ring buffer: wrapping around with %, telling empty from full, and growing. make queues and make timing run the examples. -->

---

## First come, first served

- Songs waiting to play
- Keys you've typed that the program hasn't read yet
- Video that has downloaded but hasn't played

One side adds, and the other side removes, and they don't work at the **same speed**. The queue holds what's in between.

> A queue used this way is called a **buffer**.

<!-- Ask what happens if the adding side is always faster. The queue grows forever, or fills up. No queue fixes that; it only smooths out the bumps. -->

---

<!-- _class: walk -->

## In a linked list

![A, B, C. Remove A at the head. Add after C at the tail.](../images/linked.svg)

Add at the **tail**, remove at the **head**.

Why not the other way around?

<!-- Removing at the tail of a singly linked list means finding the node before it, which is a walk. Students did this on worksheet 1. The one special case: when the last item leaves, tail has to become null too. -->

---

<!-- _class: compact -->

## In an array, first try

```cpp
int slots[5];
int front = 0, rear = -1;

void enqueue(int x) { slots[++rear] = x; }
int  dequeue()      { return slots[front++]; }
```

Add at the back, and move `front` along when somebody leaves. Nothing gets shifted.

Add 1, 2, 3, 4, 5, and remove four of them. **Now add 6.**

<!-- Checks for empty and full are left out to keep it short. Let them work it out before the next slide. -->

---

<!-- _class: walk -->

## It's full of empty slots

![Slots 0 to 3 are empty. Slot 4 holds 5. front and rear are both 4.](../images/drift.svg)

`front` and `rear` only ever move **right**. Add one, remove one, five times over, and this queue is "full" with **nothing** in it.

<!-- make queues does exactly that. This is a real bug in programs that have run fine for weeks, because it depends on the total number of items ever added, not on how many are waiting. -->

---

<!-- _class: dark -->

## Could we shift everybody forward?

Like a line at the store: when the first person leaves, everybody takes a step.

It works. But with 100,000 people waiting, that's **100,000 steps** each time somebody leaves.

> What if the people stay put, and the **front of the line** moves?

<!-- That's O(n) for every remove. We'll see the timing at the end of the deck. There are empty slots at the start of the array, so let's go back and use them. -->

---

<!-- _class: walk -->

## Wrap around

![1, 2, 3, 4 in slots 0 to 3. front is 0.](../images/ring-0.svg)

Keep two numbers: where the **front** is, and how many items there are.

```cpp
slots[(front + count) % 5]      // where the next one goes
```

<!-- (0 + 4) % 5 = 4. -->

---

<!-- _class: walk -->

## Remove two

![3 and 4 in slots 2 and 3. front is 2.](../images/ring-1.svg)

```cpp
front = (front + 1) % 5;
count--;
```

Remove twice. The old values may still be in memory, but nobody will look at them.

<!-- Next add: (2 + 2) % 5 = 4. -->

---

<!-- _class: walk -->

## Add 5

![3, 4, 5 in slots 2 to 4. front is 2.](../images/ring-2.svg)

5 goes in the last slot. Where does the next one go?

(2 + 3) % 5 = **0**

<!-- Let them do the arithmetic. -->

---

<!-- _class: walk -->

## Add 6

![6 is in slot 0. 3, 4, 5 are in slots 2 to 4.](../images/ring-3.svg)

6 goes at the **start** of the array. The queue is still 3, 4, 5, 6, in that order.

<!-- Slot order and queue order aren't the same any more. Start at front and read around. -->

---

<!-- _class: walk -->

## Add 7

![All five slots are in use. front is 2.](../images/ring-4.svg)

`count` is 5, so now it really is full.

<!-- The next add would be (2 + 5) % 5 = 2, which is the front. Without a check, it would overwrite 3, the item that has waited longest. -->

---

<!-- _class: split -->

## Think of it as a circle

![Five slots in a ring. 6 is in slot 0, slot 1 is empty, and 3, 4, 5 are in slots 2 to 4.](../images/circle.svg)

The array hasn't changed. We've just agreed that slot 0 comes after slot 4.

`(i + 1) % 5` takes one step around.

This is called a **ring buffer**, or a circular queue.

<!-- Sound cards, network cards, and keyboards all use these. They have a fixed amount of memory and items that never stop coming. -->

---

<!-- _class: compact -->

## Empty or full?

Some versions keep `front` and `rear`, where `rear` is the next free slot. Then:

- Empty: `front == rear`
- Full: `front == rear`

Three ways out:

| Fix | The catch |
| --- | --- |
| Keep a **count** | One more number |
| Always leave one slot empty | Holds one less than you'd think |
| Set `front = -1` when it's empty | Special cases in add **and** remove |

<!-- The older notes used the third one. It works, but each function has an extra if. We use the count, which also makes size() trivial. -->

---

<!-- _class: compact -->

## The code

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

<!-- The whole class is in ring_queue.hpp. Ask where the bugs could hide: forgetting one of the two %, or updating count before it's used. -->

---

<!-- _class: walk -->

## Growing isn't just copying

![Copied as is, there is a gap between 5 and 6. Copied in queue order, 3 4 5 6 7 start at slot 0.](../images/grow.svg)

Start at `front`, copy in **queue order**, and set `front` to 0.

<!-- If you copy slot for slot, then with 10 slots the item after 5 would be slot 5, which is empty. Doubling makes this O(1) amortized, just like the array stack. -->

---

<!-- _class: compact -->

## A deque works at both ends

A ring can also add at the **front**. Take one step back:

```cpp
front = (front - 1 + capacity) % capacity;
slots[front] = item;
```

Why the `+ capacity`?

That's a **deque** (say "deck"), a double-ended queue. It can act as a stack or as a queue.

<!-- In C++, -1 % 5 is -1, not 4, so we'd write outside the array. If capacity is an unsigned type the mistake looks different but it's still a mistake. std::stack and std::queue are both built on std::deque unless you say otherwise. -->

---

<!-- _class: compact -->

## Does it matter?

Time to add one item and remove one, with this many already waiting:

| Waiting | Shift the array | Linked list | Ring |
| ---: | ---: | ---: | ---: |
| 100 | 4 ns | 12 ns | 5 ns |
| 1,000 | 35 ns | 12 ns | 5 ns |
| 10,000 | 360 ns | 14 ns | 5 ns |
| 100,000 | 5,900 ns | 16 ns | 5 ns |

What do you notice about the first row?

<!-- From make timing, on an Apple laptop, rounded. Yours will differ. With 100 items, shifting is as fast as the ring, because moving a small block of memory is something computers do very well. The list is steady but pays for new and delete each time. std::queue was the fastest, about 1.5 ns. -->

---

## Your turn

A ring has 6 slots, `front` is 4, and `count` is 3.

1. Which slots are in use?
2. Where does the next item go?
3. After two removes, what are `front` and `count`?
4. How could you make a queue out of **two stacks**?

<!-- 1. 4, 5, and 0. 2. Slot (4 + 3) % 6 = 1. 3. front is 0 and count is 1. 4. Push onto one stack. To remove, pop from the other, and when that one's empty, pour the first stack into it, which reverses the order. Each item moves once, so it's O(1) amortized. -->

---

<!-- _class: dark -->

## What to Remember

- Move the **front**, not the items.
- `% capacity` wraps around, and a **count** tells empty from full.
- When a ring grows, copy it in **queue order**.
- In real programs, use `std::queue` or `std::deque`.

Next: swap the container in a program, and see what happens.

<!-- The third deck puts both of them to work. -->

---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _footer: "" -->

### CMPS 3013

# Questions?

Thank you
