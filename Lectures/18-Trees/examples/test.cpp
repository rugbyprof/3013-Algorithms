// Random changes to small trees. After each one, check every rule and compare with a plain list.
#include <iostream>
#include <map>
#include <random>
#include <set>
#include "btree.hpp"
#include "rtree.hpp"
using namespace std;

int main() {
    mt19937 rng(3013);
    int changes = 0;
    for (int order = 3; order <= 12; order++)
        for (int round = 0; round < 10; round++) {
            BTree t(order);
            set<int> s;
            for (int i = 0; i < 1000; i++, changes++) {
                int key = rng() % 150, look = rng() % 150;
                bool add = rng() % 10 < (i % 400 < 200 ? 7u : 3u);         // grow, then shrink
                bool same = add ? t.insert(key) == s.insert(key).second : t.erase(key) == (s.erase(key) > 0);
                t.height();                                               // throws if a rule is broken
                if (!same || t.size() != (int)s.size() || t.contains(look) != (s.count(look) > 0)) { cout << "B-tree is wrong\n"; return 1; }
            }
        }
    cout << "B-tree: " << changes << " random changes, and every rule held\n";

    changes = 0;
    for (int most = 3; most <= 10; most++)
        for (int round = 0; round < 10; round++) {
            RTree t(most, max(1, most * 2 / 5));
            map<int, Rect> s;
            auto randomRect = [&](int size) { double x = rng() % 100, y = rng() % 100; return Rect{x, y, x + rng() % size, y + rng() % size}; };
            for (int i = 0; i < 1000; i++, changes++) {
                if (s.empty() || rng() % 10 < (i % 400 < 200 ? 7u : 3u)) { Rect r = randomRect(12); t.insert(r, i); s[i] = r; }
                else {
                    auto it = next(s.begin(), rng() % s.size());
                    if (!t.erase(it->second, it->first) || t.erase(it->second, it->first)) { cout << "R-tree erase is wrong\n"; return 1; }
                    s.erase(it);
                }
                t.height();
                Rect window = randomRect(30);
                vector<int> found = t.search(window), want;
                sort(found.begin(), found.end());
                for (auto &[id, r] : s) if (r.overlaps(window)) want.push_back(id);
                if (found != want || t.size() != (int)s.size()) { cout << "R-tree is wrong\n"; return 1; }
            }
        }
    cout << "R-tree: " << changes << " random changes, and every rule held\n";
}
