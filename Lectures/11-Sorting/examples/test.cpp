// Compare every sort with the library's answer, on thousands of small arrays.
#include <iostream>
#include <string>
#include "sorts.hpp"
using namespace std;

struct Card { int value, order; };
bool operator==(const Card &a, const Card &b) { return a.value == b.value && a.order == b.order; }

int main() {
    auto less = [](int x, int y) { return x < y; };
    mt19937 rng(3013);
    const int TESTS = 5000;
    for (int t = 0; t < TESTS; t++) {
        vector<int> a(rng() % 40);
        int range = 1 + rng() % 50;
        for (int &x : a) x = (int)(rng() % range) - range / 2;
        vector<int> right = a, m = a, q1 = a, q2 = a, q3 = a, r = a;
        sort(right.begin(), right.end());
        mergeSort(m, less);
        quickSort(q1, 0, (int)a.size() - 1, FIRST, less);
        quickSort(q2, 0, (int)a.size() - 1, RANDOM, less);
        quickSort(q3, 0, (int)a.size() - 1, RANDOM, less, true);
        radixSort(r);
        if (m != right || q1 != right || q2 != right || q3 != right || r != right) { cout << "wrong answer\n"; return 1; }

        // Items that are equal have to stay in their original order.
        vector<Card> c;
        for (int i = 0; i < (int)a.size(); i++) c.push_back({(int)(rng() % 5), i});
        vector<Card> stable = c, mc = c, cc = c;
        auto byValue = [](const Card &x, const Card &y) { return x.value < y.value; };
        stable_sort(stable.begin(), stable.end(), byValue);
        mergeSort(mc, byValue);
        countingSort(cc, 5, [](const Card &x) { return x.value; });
        if (!(mc == stable) || !(cc == stable)) { cout << "not stable\n"; return 1; }

        vector<double> d(a.size());
        for (double &x : d) x = rng() / 4294967296.0;
        vector<double> dr = d;
        sort(dr.begin(), dr.end());
        bucketSort(d);
        if (d != dr) { cout << "bucket sort is wrong\n"; return 1; }
    }
    cout << "All sorts passed " << TESTS << " tests\n";
}
