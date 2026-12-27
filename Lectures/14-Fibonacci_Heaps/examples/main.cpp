/**
 * main.cpp - the lecture example, one step at a time
 *
 * Build and run:   make run
 *
 * How to read the output:  5 7(23 18*(38)) 30
 *      three trees, with roots 5, 7, and 30
 *      7 has children 23 and 18, and 18 has a child 38
 *      * means the node is marked
 */
#include "fibonacci_heap.hpp"
#include <iomanip>
#include <iostream>
#include <map>

using namespace std;

void Show(const string &step, const FibonacciHeap<int> &heap) {
    cout << left << setw(24) << step << "potential " << setw(4) << heap.potential()
         << heap.toString() << "\n";
}

void LectureExample() {
    cout << "=== The lecture example ===\n";
    FibonacciHeap<int> heap;
    map<int, FibNode<int> *> node; // so we can find nodes for decreaseKey

    for (int key : {23, 7, 21, 3, 17, 24, 18, 52, 38, 30}) {
        node[key] = heap.insert(key);
    }
    Show("insert 10 keys", heap);

    heap.extractMin();
    Show("extractMin", heap);

    heap.decreaseKey(node[52], 40);
    Show("decrease 52 to 40", heap);

    heap.decreaseKey(node[24], 5);
    Show("decrease 24 to 5", heap);

    heap.decreaseKey(node[38], 10);
    Show("decrease 38 to 10", heap);

    heap.extractMin();
    Show("extractMin", heap);
}

// One expensive extractMin pays for all the cheap inserts before it.
void ShowAmortizedCost() {
    cout << "\n=== Roots visited by each extractMin after 1000 inserts ===\n";
    FibonacciHeap<int> heap;
    for (int i = 0; i < 1000; i++) {
        heap.insert((i * 7919) % 1000);
    }
    int total = 0;
    for (int i = 1; !heap.empty(); i++) {
        heap.extractMin();
        if (heap.empty()) {
            break; // nothing left to consolidate
        }
        total += heap.lastRootsVisited();
        if (i <= 6) {
            cout << "extractMin " << i << ": " << heap.lastRootsVisited() << "\n";
        }
    }
    cout << "average over all of them: " << fixed << setprecision(1) << total / 1000.0 << "\n";
}

int main() {
    LectureExample();
    ShowAmortizedCost();
}
