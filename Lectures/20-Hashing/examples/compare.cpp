// How many slots does a search check as the table fills up? And how does it compare with std::set?
#include <algorithm>
#include <chrono>
#include <cstdio>
#include <memory>
#include <random>
#include <set>
#include <unordered_set>
#include "probe_table.hpp"
using namespace std;

double ms(chrono::steady_clock::time_point from) { return chrono::duration<double, milli>(chrono::steady_clock::now() - from).count(); }

template <typename Make, typename Find>
void row(const char *name, const vector<int> &keys, const vector<int> &look, Make make, Find find) {
    auto start = chrono::steady_clock::now();
    auto t = make();
    for (int k : keys) t->insert(k);
    double build = ms(start), best = 1e18;
    long long found = 0;
    for (int r = 0; r < 3; r++) {
        start = chrono::steady_clock::now();
        for (int k : look) found += find(*t, k);
        best = min(best, ms(start));
    }
    printf("  %-32s %4.0f ns per insert, %4.0f ns per lookup%s\n", name, build * 1e6 / keys.size(), best * 1e6 / look.size(), found == 3LL * (long long)look.size() ? "" : "  MISSING");
}

int main() {
    const int m = 100003;
    mt19937 rng(3013);
    set<int> unique;
    while (unique.size() < 1200000) unique.insert(rng() >> 1);
    vector<int> keys(unique.begin(), unique.end());
    shuffle(keys.begin(), keys.end(), rng);

    printf("Average checks in a table with %d slots\n", m);
    puts("  full   linear: found  missing   double: found  missing   chaining: found  missing");
    for (double load : {0.25, 0.5, 0.75, 0.9, 0.95}) {
        ProbeTable a(m, Probe::Linear, 1), b(m, Probe::Double, 1);
        ChainTable c(m, 100);
        int n = load * m;
        for (int i = 0; i < n; i++) { a.insert(keys[i]); b.insert(keys[i]); c.insert(keys[i]); }
        long long hit[3] = {}, miss[3] = {};
        for (int i = 0; i < n; i++) { a.contains(keys[i], &hit[0]); b.contains(keys[i], &hit[1]); c.contains(keys[i], &hit[2]); }
        const int tries = 100000;
        for (int i = 1100000; i < 1100000 + tries; i++) { a.contains(keys[i], &miss[0]); b.contains(keys[i], &miss[1]); c.contains(keys[i], &miss[2]); }
        printf("  %3.0f%%          %5.2f   %6.2f           %5.2f   %6.2f             %5.2f   %6.2f\n", load * 100, hit[0] / double(n), miss[0] / double(tries), hit[1] / double(n), miss[1] / double(tries), hit[2] / double(n), miss[2] / double(tries));
    }

    keys.resize(1000000);
    vector<int> look = keys;
    shuffle(look.begin(), look.end(), rng);
    puts("A million keys, looked up in random order");
    auto contains = [](const auto &t, int k) { return t.contains(k); };
    auto count = [](const auto &t, int k) { return t.count(k) > 0; };
    row("std::set", keys, look, [] { return make_unique<set<int>>(); }, count);
    row("std::unordered_set", keys, look, [] { return make_unique<unordered_set<int>>(); }, count);
    row("ChainTable, up to 100% full", keys, look, [] { return make_unique<ChainTable>(); }, contains);
    row("ProbeTable, linear, up to 50%", keys, look, [] { return make_unique<ProbeTable>(); }, contains);
}
