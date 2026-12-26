// Is the heap slow? Time two different things: getting memory, and using it.
#include <algorithm>
#include <chrono>
#include <iomanip>
#include <iostream>
#include <numeric>
#include <random>
#include <vector>
using namespace std;

struct Node { int value; Node *next; };

volatile int sink;                     // stops the compiler deleting our work

__attribute__((noinline)) void useStack(int i) {
    volatile int block[16];
    block[i % 16] = i;
    sink = block[i % 16];
}

__attribute__((noinline)) void useHeap(int i) {
    volatile int *block = new int[16];
    block[i % 16] = i;
    sink = block[i % 16];
    delete[] block;
}

__attribute__((noinline)) int sum(const int *a, int n) {
    int total = 0;
    for (int i = 0; i < n; i++) total += a[i];
    return total;
}

__attribute__((noinline)) int sum(const Node *node) {
    int total = 0;
    for (; node; node = node->next) total += node->value;
    return total;
}

// Tells the compiler this memory may have changed, so it can't skip a repeat.
void barrier(const void *p) { asm volatile("" : : "r"(p) : "memory"); }

// Best of five runs, in nanoseconds per item.
template <typename F>
double best(long items, F work) {
    double fastest = 1e18;
    for (int run = 0; run < 5; run++) {
        auto start = chrono::steady_clock::now();
        work();
        chrono::duration<double, nano> t = chrono::steady_clock::now() - start;
        fastest = min(fastest, t.count() / items);
    }
    return fastest;
}

void report(const char *what, double ns) {
    cout << "  " << left << setw(36) << what << right << setw(7) << ns << " ns\n";
}

int main() {
    cout << fixed << setprecision(2);

    const int CALLS = 10'000'000;
    cout << "Get 64 bytes and give them back\n";
    report("stack", best(CALLS, [&] { for (int i = 0; i < CALLS; i++) useStack(i); }));
    report("heap (new and delete)", best(CALLS, [&] { for (int i = 0; i < CALLS; i++) useHeap(i); }));

    const int SMALL = 100'000, REPEAT = 1000;   // 400 KB fits on the stack
    int onStack[SMALL];
    int *onHeap = new int[SMALL];
    iota(onStack, onStack + SMALL, 0);
    iota(onHeap, onHeap + SMALL, 0);
    cout << "Add up 100,000 ints, per int\n";
    report("array on the stack", best((long)SMALL * REPEAT, [&] { for (int r = 0; r < REPEAT; r++) { sink = sum(onStack, SMALL); barrier(onStack); } }));
    report("array on the heap", best((long)SMALL * REPEAT, [&] { for (int r = 0; r < REPEAT; r++) { sink = sum(onHeap, SMALL); barrier(onHeap); } }));
    delete[] onHeap;

    // Linked list nodes, visited in a random order in memory.
    const int BIG = 5'000'000;
    vector<int> array(BIG, 1);
    vector<Node *> nodes(BIG);
    for (Node *&n : nodes) n = new Node{1, nullptr};
    shuffle(nodes.begin(), nodes.end(), mt19937(3013));
    for (int i = 0; i + 1 < BIG; i++) nodes[i]->next = nodes[i + 1];
    cout << "Add up 5,000,000 ints, per int\n";
    report("array on the heap", best(BIG, [&] { sink = sum(array.data(), BIG); barrier(array.data()); }));
    report("linked nodes, scattered on the heap", best(BIG, [&] { sink = sum(nodes[0]); barrier(nodes[0]); }));
    for (Node *n : nodes) delete n;
}
