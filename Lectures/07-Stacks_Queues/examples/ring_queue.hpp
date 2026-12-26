// A queue in an array that wraps around, and grows when it's full.
#pragma once
#include <stdexcept>
#include <vector>

template <typename T>
class RingQueue {
    std::vector<T> slots;
    int front = 0;             // where the oldest item is
    int count = 0;             // how many items there are

    void grow() {
        std::vector<T> bigger(slots.size() * 2);
        for (int i = 0; i < count; i++)
            bigger[i] = slots[(front + i) % slots.size()];
        slots = bigger;
        front = 0;
    }

public:
    explicit RingQueue(int capacity = 8) : slots(capacity > 0 ? capacity : 1) {}

    bool empty() const { return count == 0; }
    int size() const { return count; }
    int capacity() const { return slots.size(); }

    void enqueue(const T &item) {
        if (count == capacity()) grow();
        slots[(front + count) % capacity()] = item;
        count++;
    }

    T dequeue() {
        if (empty()) throw std::underflow_error("dequeue from an empty queue");
        T item = slots[front];
        front = (front + 1) % capacity();
        count--;
        return item;
    }
};
