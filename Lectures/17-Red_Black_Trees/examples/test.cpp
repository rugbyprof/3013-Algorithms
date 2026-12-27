// Random inserts and removals. After each one, check the rules and compare with std::set.
// Give it a file name to also print every tree: ./test trees.txt
#include <fstream>
#include <random>
#include <set>
#include "rb_tree.hpp"
using namespace std;

int main(int argc, char **argv) {
    mt19937 rng(3013);
    long long changes = 0;
    int mostInsert = 0, mostErase = 0;
    for (int round = 0; round < 300; round++) {
        RBTree t;
        set<int> s;
        int range = 5 + rng() % 200;
        for (int i = 0; i < 400; i++) {
            int k = rng() % range;
            long long before = t.rotations;
            bool add = rng() % 2, same = add ? t.insert(k) == s.insert(k).second : t.erase(k) == (s.erase(k) > 0);
            int turned = t.rotations - before;
            (add ? mostInsert : mostErase) = max(add ? mostInsert : mostErase, turned);
            t.check();
            for (int q = 0; q < range; q++) same = same && t.contains(q) == (s.count(q) > 0);
            if (!same) { cout << "different from std::set\n"; return 1; }
            changes++;
        }
    }
    cout << changes << " random changes, and every rule held after each one\n";
    cout << "Most rotations for one insert: " << mostInsert << ", for one removal: " << mostErase << "\n";
    if (argc > 1) {                                          // used to check the pictures
        ofstream out(argv[1]);
        RBTree t;
        for (int i = 0; i < 3000; i++) {
            int k = rng() % 60;
            bool add = rng() % 2;
            add ? t.insert(k) : t.erase(k);
            out << (add ? "+" : "-") << k << " " << t.text() << "\n";
        }
    }
}
