// What does it cost to keep things in order, and what do we get for it?
#include <algorithm>
#include <chrono>
#include <forward_list>
#include <iomanip>
#include <iostream>
#include <numeric>
#include <random>
#include <set>
#include <vector>
using namespace std;

volatile long sink;

template <typename F>
double best(F work) {                  // milliseconds, best of three
    double fastest = 1e18;
    for (int run = 0; run < 3; run++) {
        auto start = chrono::steady_clock::now();
        work();
        fastest = min(fastest, chrono::duration<double, milli>(chrono::steady_clock::now() - start).count());
    }
    return fastest;
}

// Insert values one at a time, checking the back first, as ordered_list.hpp
// does. Returns the number of comparisons.
long comparisons(const vector<int> &values) {
    forward_list<int> list;
    auto tail = list.before_begin();
    long count = 0;
    for (int v : values) {
        if (!list.empty() && (++count, !(v < *tail))) {
            tail = list.insert_after(tail, v);
            continue;
        }
        auto prev = list.before_begin();
        for (auto p = list.begin(); p != list.end() && (++count, !(v < *p)); ++p) prev = p;
        auto added = list.insert_after(prev, v);
        if (next(added) == list.end()) tail = added;
    }
    return count;
}

int main() {
    mt19937 random(3013);
    vector<int> values(1000);
    iota(values.begin(), values.end(), 0);
    cout << "Comparisons to insert 1,000 items in order\n";
    cout << "  already in order   " << setw(8) << comparisons(values) << "\n";
    reverse(values.begin(), values.end());
    cout << "  in reverse order   " << setw(8) << comparisons(values) << "\n";
    shuffle(values.begin(), values.end(), random);
    cout << "  in random order    " << setw(8) << comparisons(values) << "\n";

    const int N = 20'000;
    vector<int> data(N), wanted(N);
    for (int &x : data) x = random();
    for (int &x : wanted) x = random();          // nearly all of these are missing

    forward_list<int> list;
    vector<int> array, once;
    set<int> tree;
    double b1 = best([&] {
        list.clear();
        for (int v : data) {
            auto prev = list.before_begin();
            for (auto p = list.begin(); p != list.end() && !(v < *p); ++p) prev = p;
            list.insert_after(prev, v);
        }
    });
    double b2 = best([&] {
        array.clear();
        for (int v : data) array.insert(upper_bound(array.begin(), array.end(), v), v);
    });
    double b3 = best([&] { once = data; sort(once.begin(), once.end()); });
    double b4 = best([&] { tree.clear(); tree.insert(data.begin(), data.end()); });

    double f1 = best([&] {
        long found = 0;
        for (int w : wanted) {
            auto p = list.begin();
            while (p != list.end() && *p < w) ++p;
            found += p != list.end() && *p == w;
        }
        sink = found;
    });
    double f2 = best([&] { long found = 0; for (int w : wanted) found += binary_search(array.begin(), array.end(), w); sink = found; });
    double f4 = best([&] { long found = 0; for (int w : wanted) found += tree.count(w); sink = found; });

    cout << fixed << setprecision(1);
    cout << "\n20,000 items, in milliseconds       build   20,000 searches\n";
    auto row = [](const char *name, double b, double f) { cout << "  " << left << setw(32) << name << right << setw(7) << b << setw(18) << f << "\n"; };
    row("ordered linked list", b1, f1);
    row("sorted array, insert each", b2, f2);
    row("array, sort once at the end", b3, f2);
    row("balanced tree (std::set)", b4, f4);
}
