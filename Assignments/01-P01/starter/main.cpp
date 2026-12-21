/*****************************************************************************
*
*  P01 starter: main.cpp
*
*  Replace this comment with your own program header (see the assignment).
*
*  Build and run:
*        g++ -std=c++17 -O2 -Wall -o main main.cpp
*        ./main
*****************************************************************************/
#include "ArrayStack.hpp"

#include <chrono>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <vector>

using namespace std;
using Clock = chrono::steady_clock;

// Milliseconds since `start`. Usage:
//     auto start = Clock::now();
//     ... do work ...
//     double ms = msSince(start);
double msSince(Clock::time_point start) {
    return chrono::duration<double, milli>(Clock::now() - start).count();
}

// Experiment 1: for each growth rule and each n in {1000, 10000, 100000, 1000000}:
//   - make an ArrayStack<int> with that rule and shrinkAt 0.25
//   - push n items, record the capacity (max capacity), then pop n items
//   - print one table row and write one CSV row:
//       rule,n,resizes,copies,copies_per_op,max_capacity,ms
//     where copies_per_op = copies / (2 * n)
//   - SKIP ADD_ONE at n = 1,000,000 (you will estimate it instead)
void growthExperiment() {
    ofstream csv("growth.csv");
    csv << fixed;
    csv << "rule,n,resizes,copies,copies_per_op,max_capacity,ms\n";

    // TODO
}

// Experiment 2: for shrinkAt 0.5 and then 0.25:
//   - make an ArrayStack<int> with DOUBLE and that shrinkAt
//   - push until size() >= 10000 AND size() == capacity() (exactly full)
//   - call resetCounters()
//   - do 100,000 rounds of: push one item, pop one item
//   - print one table row and write one CSV row:
//       shrink_at,start_size,rounds,resizes,copies,ms
void thrashExperiment() {
    ofstream csv("thrash.csv");
    csv << fixed;
    csv << "shrink_at,start_size,rounds,resizes,copies,ms\n";

    // TODO
}

// Bonus (optional): push 1,000,000 ints into a std::vector<int> and print
// capacity() every time it changes.
void vectorBonus() {
    // TODO (optional)
}

int main() {
    growthExperiment();
    thrashExperiment();
    vectorBonus();
    return 0;
}
