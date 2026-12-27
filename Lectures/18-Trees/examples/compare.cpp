// A million keys in B-trees of different orders, and 100,000 rectangles in an R-tree.
#include <chrono>
#include <cstdio>
#include <numeric>
#include <random>
#include <set>
#include "btree.hpp"
#include "rtree.hpp"
using namespace std;

double ms(chrono::steady_clock::time_point from) { return chrono::duration<double, milli>(chrono::steady_clock::now() - from).count(); }

int main() {
    const int n = 1000000;
    vector<int> keys(n);
    iota(keys.begin(), keys.end(), 0);
    mt19937 rng(3013);
    shuffle(keys.begin(), keys.end(), rng);
    vector<int> look = keys;
    shuffle(look.begin(), look.end(), rng);

    printf("%d keys, inserted and looked up in random order\n", n);
    for (int order : {4, 16, 64, 256}) {
        BTree t(order);
        auto start = chrono::steady_clock::now();
        for (int k : keys) t.insert(k);
        double build = ms(start), best = 1e18;
        long long hits = 0, visited = 0;
        for (int r = 0; r < 3; r++) {
            start = chrono::steady_clock::now();
            for (int k : look) hits += t.contains(k);
            best = min(best, ms(start));
        }
        for (int k : look) t.contains(k, &visited);
        printf("  B-tree, order %3d: %2d levels, %5.2f nodes per lookup, %4.0f ns per insert, %4.0f ns per lookup%s\n", order, t.height(), double(visited) / n, build * 1e6 / n, best * 1e6 / n, hits == 3LL * n ? "" : "  MISSING");
    }
    set<int> s;
    auto start = chrono::steady_clock::now();
    for (int k : keys) s.insert(k);
    double build = ms(start), best = 1e18;
    long long hits = 0;
    for (int r = 0; r < 3; r++) {
        start = chrono::steady_clock::now();
        for (int k : look) hits += s.count(k);
        best = min(best, ms(start));
    }
    printf("  std::set:                                          %4.0f ns per insert, %4.0f ns per lookup%s\n", build * 1e6 / n, best * 1e6 / n, hits == 3LL * n ? "" : "  MISSING");

    const int m = 100000, queries = 1000;
    uniform_real_distribution<double> where(0, 1000), size(0, 2);
    vector<Rect> map;
    RTree t(16, 6);
    for (int i = 0; i < m; i++) {
        double x = where(rng), y = where(rng);
        map.push_back({x, y, x + size(rng), y + size(rng)});
        t.insert(map.back(), i);
    }
    printf("%d small rectangles on a 1000 by 1000 map, R-tree with %d levels and %d leaves\n", m, t.height(), t.leaves());
    for (double side : {10.0, 100.0}) {
        vector<Rect> windows;
        for (int i = 0; i < queries; i++) { double x = where(rng) * (1 - side / 1000), y = where(rng) * (1 - side / 1000); windows.push_back({x, y, x + side, y + side}); }
        long long found = 0, plain = 0, visited = 0;
        start = chrono::steady_clock::now();
        for (Rect &w : windows) found += t.search(w).size();
        double tree = ms(start);
        start = chrono::steady_clock::now();
        for (Rect &w : windows) for (Rect &r : map) plain += r.overlaps(w);
        double all = ms(start);
        for (Rect &w : windows) t.search(w, &visited);
        printf("  %3.0f by %-3.0f window: %6.1f found, %6.1f nodes visited, %7.4f ms with the tree, %7.4f ms checking them all%s\n", side, side, double(found) / queries, double(visited) / queries, tree / queries, all / queries, found == plain ? "" : "  DIFFERENT");
    }
}
