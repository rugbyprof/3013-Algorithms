/**
 * How tall does a binary search tree get?
 *
 * The same values go into a tree in two orders: shuffled, and sorted.
 *
 * Build and run:   make shapes
 */
#include "Bst.hpp"
#include <chrono>
#include <cmath>
#include <cstdio>
#include <numeric>
#include <random>
#include <vector>

using namespace std;

mt19937 rng(3013); // always the same seed, so everyone sees the same trees

vector<int> Values(int n, bool shuffled) {
    vector<int> v(n);
    iota(v.begin(), v.end(), 1); // 1, 2, 3, ... n
    if (shuffled) {
        shuffle(v.begin(), v.end(), rng);
    }
    return v;
}

// How many nodes does Find look at, on average, for a value that's in the tree?
double AverageVisited(const Bst<int> &tree, int n) {
    double total = 0;
    for (int key = 1; key <= n; key++) {
        int visited;
        tree.Find(key, visited);
        total += visited;
    }
    return total / n;
}

double Milliseconds(const vector<int> &values) {
    auto start = chrono::steady_clock::now();
    Bst<int> tree(values);
    return chrono::duration<double, milli>(chrono::steady_clock::now() - start).count();
}

int main() {
    const int trees = 20;
    printf("Height of the tree. Shuffled is the average of %d trees.\n", trees);
    printf("%10s %10s %10s %10s %22s\n", "values", "shortest", "shuffled", "sorted", "find visits, shuffled");
    for (int n : {1000, 10000, 100000}) {
        double height = 0, visited = 0;
        for (int i = 0; i < trees; i++) {
            Bst<int> tree(Values(n, true));
            height += tree.Height();
            visited += AverageVisited(tree, n);
        }
        // Sorted order always gives a chain, so there's no need to build it.
        printf("%10d %10.0f %10.1f %10d %22.1f\n", n, ceil(log2(n + 1)), height / trees, n, visited / trees);
    }

    printf("\nTime to build the tree, in milliseconds\n");
    printf("%10s %10s %10s\n", "values", "shuffled", "sorted");
    for (int n : {5000, 10000, 20000}) {
        printf("%10d %10.1f %10.1f\n", n, Milliseconds(Values(n, true)), Milliseconds(Values(n, false)));
    }
}
