// Comparisons used by each sort, on easy and hard inputs.
#include <cmath>
#include <cstdio>
#include <functional>
#include <numeric>
#include "sorts.hpp"
using namespace std;

int main() {
    const int N = 10000;
    long long comparisons = 0;
    auto less = [&](int x, int y) { comparisons++; return x < y; };

    vector<int> sorted(N), random, reversed, few(N), same(N, 7);
    iota(sorted.begin(), sorted.end(), 0);
    random = sorted;
    mt19937 rng(3013);
    shuffle(random.begin(), random.end(), rng);
    reversed.assign(sorted.rbegin(), sorted.rend());
    for (int &x : few) x = rng() % 10;

    printf("%d items\n%-18s %12s %14s %14s %14s\n", N, "input", "merge", "quick, first", "quick, random", "skips equals");
    auto row = [&](const char *name, const vector<int> &input) {
        printf("%-18s", name);
        auto run = [&](function<void(vector<int> &)> f) {
            vector<int> a = input;
            comparisons = 0;
            f(a);
            printf(" %13lld%s", comparisons, is_sorted(a.begin(), a.end()) ? "" : " WRONG");
        };
        run([&](vector<int> &a) { mergeSort(a, less); });
        run([&](vector<int> &a) { quickSort(a, 0, N - 1, FIRST, less); });
        run([&](vector<int> &a) { quickSort(a, 0, N - 1, RANDOM, less); });
        run([&](vector<int> &a) { quickSort(a, 0, N - 1, RANDOM, less, true); });
        printf("\n");
    };
    row("random", random);
    row("sorted", sorted);
    row("reversed", reversed);
    row("10 values", few);
    row("all the same", same);

    printf("\nThe fewest any comparison sort can promise, and what merge sort used:\n");
    for (int n : {3, 10, 1000, 1000000}) {
        double bits = lgamma(n + 1.0) / log(2.0);            // log2(n!)
        vector<int> a(n);
        iota(a.begin(), a.end(), 0);
        shuffle(a.begin(), a.end(), rng);
        comparisons = 0;
        mergeSort(a, less);
        printf("  n = %7d: at least %.0f, merge sort %lld\n", n, ceil(bits - 1e-9), comparisons);
    }
}
