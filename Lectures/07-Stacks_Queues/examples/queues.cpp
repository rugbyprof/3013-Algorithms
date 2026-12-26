// Two queues in an array: one that runs out of room, and one that wraps around.
#include <iostream>
#include <stdexcept>
#include "ring_queue.hpp"
using namespace std;

// front and rear only ever move to the right.
class DriftingQueue {
    static const int SIZE = 5;
    int slots[SIZE] = {};
    int front = 0, rear = -1;

public:
    int size() const { return rear - front + 1; }
    bool enqueue(int value) {
        if (rear >= SIZE - 1) return false;
        slots[++rear] = value;
        return true;
    }
    int dequeue() {
        if (front > rear) throw underflow_error("dequeue from an empty queue");
        return slots[front++];
    }
};

int main() {
    cout << "Drifting queue, 5 slots. Add one, remove one, and repeat:\n";
    DriftingQueue d;
    int added = 0;
    while (d.enqueue(added)) { added++; d.dequeue(); }
    cout << "  after " << added << " adds it says it's full, and it holds " << d.size() << " items\n";

    cout << "Ring queue, 5 slots, doing the same thing 1,000,000 times:\n";
    RingQueue<int> r(5);
    long long sum = 0;
    for (int i = 0; i < 1000000; i++) { r.enqueue(i); sum += r.dequeue(); }
    cout << "  capacity is still " << r.capacity() << ", and the sum is " << sum << "\n";

    cout << "Growing in the middle of a wrap:\n";
    RingQueue<int> g(5);
    for (int i = 1; i <= 4; i++) g.enqueue(i);
    g.dequeue(); g.dequeue();
    for (int i = 5; i <= 8; i++) g.enqueue(i);
    cout << "  capacity " << g.capacity() << ", items in order: ";
    while (!g.empty()) cout << g.dequeue() << " ";
    cout << "\n";

    try { g.dequeue(); } catch (const exception &e) { cout << "  " << e.what() << "\n"; }
}
