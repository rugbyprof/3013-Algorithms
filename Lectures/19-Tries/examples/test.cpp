// Random changes to short words, compared with std::set after each one.
#include <iostream>
#include <random>
#include <set>
#include "trie.hpp"
using namespace std;

int main() {
    mt19937 rng(3013);
    auto randomWord = [&](int most) { string w(rng() % (most + 1), 'A'); for (char &c : w) c += rng() % 3; return w; };
    int changes = 0;
    for (int round = 0; round < 200; round++) {
        Trie t;
        set<string> s;
        for (int i = 0; i < 300; i++, changes++) {
            string w = randomWord(5), q = randomWord(3), p = randomWord(5);
            bool same = rng() % 2 ? t.insert(w) == s.insert(w).second : t.erase(w) == (s.erase(w) > 0);
            for (char &c : p) if (rng() % 3 == 0) c = '.';

            vector<string> begins, fits;
            string longest;
            set<string> paths = {""};                        // every prefix of every word: one node each
            for (const string &x : s) {
                if (x.compare(0, q.size(), q) == 0) begins.push_back(x);
                bool ok = x.size() == p.size();
                for (size_t k = 0; ok && k < p.size(); k++) ok = p[k] == '.' || p[k] == x[k];
                if (ok) fits.push_back(x);
                if (w.compare(0, x.size(), x) == 0 && x.size() > longest.size()) longest = x;
                for (size_t k = 1; k <= x.size(); k++) paths.insert(x.substr(0, k));
            }
            int nodes = 0;
            for (int n : t.shape()) nodes += n;
            same = same && t.size() == (int)s.size() && t.contains(q) == (s.count(q) > 0) && t.complete(q) == begins
                && t.match(p) == fits && t.longestPrefix(w) == longest && nodes == (int)paths.size();
            if (!same) { cout << "different from std::set\n"; return 1; }
        }
    }
    Trie t;
    if (t.insert("DON'T") || t.contains("DON'T") || t.erase("DON'T") || !t.complete("A'").empty()) { cout << "apostrophe\n"; return 1; }
    cout << changes << " random changes, and every answer matched\n";
}
