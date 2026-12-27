// Milliseconds to sort a million ints. The best of three tries.
#include <chrono>
#include <cstdio>
#include <functional>
#include "sorts.hpp"
using namespace std;

double best(const vector<int> &input, function<void(vector<int> &)> f) {
    double ms = 1e18;
    for (int t = 0; t < 3; t++) {
        vector<int> a = input;
        auto start = chrono::steady_clock::now();
        f(a);
        ms = min(ms, chrono::duration<double, milli>(chrono::steady_clock::now() - start).count());
        if (!is_sorted(a.begin(), a.end())) printf("WRONG ");
    }
    return ms;
}

void insertionSort(vector<int> &a) {
    for (int i = 1; i < (int)a.size(); i++) {
        int x = a[i], j = i;
        for (; j > 0 && a[j - 1] > x; j--) a[j] = a[j - 1];
        a[j] = x;
    }
}

int main() {
    auto less = [](int x, int y) { return x < y; };
    mt19937 rng(3013);
    vector<int> big(1000000), small(1000000), little(50000);
    for (int &x : big) x = (int)rng();
    for (int &x : small) x = rng() % 1000;
    for (int &x : little) x = (int)rng();

    auto show = [&](const char *name, const vector<int> &in, function<void(vector<int> &)> f) { printf("  %-30s %8.1f ms\n", name, best(in, f)); };
    printf("50,000 random ints\n");
    show("insertion sort", little, insertionSort);
    show("merge sort", little, [&](vector<int> &a) { mergeSort(a, less); });
    printf("1,000,000 random ints\n");
    show("merge sort", big, [&](vector<int> &a) { mergeSort(a, less); });
    show("quicksort, random pivot", big, [&](vector<int> &a) { quickSort(a, less); });
    show("radix sort", big, radixSort);
    show("std::sort", big, [](vector<int> &a) { sort(a.begin(), a.end()); });
    show("std::stable_sort", big, [](vector<int> &a) { stable_sort(a.begin(), a.end()); });
    printf("1,000,000 ints from 0 to 999\n");
    show("counting sort", small, [](vector<int> &a) { countingSort(a, 1000, [](int x) { return x; }); });
    show("quicksort, random pivot", small, [&](vector<int> &a) { quickSort(a, less); });
    show("std::sort", small, [](vector<int> &a) { sort(a.begin(), a.end()); });
}
