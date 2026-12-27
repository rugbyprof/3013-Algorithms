// Random changes, compared with std::set.
#include <random>
#include <set>
#include "probe_table.hpp"
using namespace std;

template <typename Table>
bool check(Table &t, mt19937 &rng, int range) {
    set<int> s;
    for (int i = 0; i < 1000; i++) {
        int key = (int)(rng() % range) - range / 2, look = (int)(rng() % range) - range / 2;
        bool add = rng() % 10 < (i % 400 < 200 ? 7u : 3u);
        bool same = add ? t.insert(key) == s.insert(key).second : t.erase(key) == (s.erase(key) > 0);
        if (!same || t.size() != (int)s.size() || t.contains(look) != (s.count(look) > 0)) return false;
        if (i % 100 == 0) for (int k : s) if (!t.contains(k)) return false;
    }
    return true;
}

int main() {
    mt19937 rng(3013);
    int rounds = 0;
    for (int round = 0; round < 50; round++)
        for (int range : {20, 200, 100000}) {
            ChainTable chain(round % 2 ? 5 : 16);
            if (!check(chain, rng, range)) { cout << "chaining is wrong\n"; return 1; }
            rounds++;
            for (Probe kind : {Probe::Linear, Probe::Quadratic, Probe::Double})
                for (double load : {0.5, 0.9, 1.0}) {
                    ProbeTable t(7, kind, load);
                    if (!check(t, rng, range)) { cout << "probing is wrong\n"; return 1; }
                    rounds++;
                }
        }
    cout << rounds * 1000 << " random changes, and every answer matched\n";
}
