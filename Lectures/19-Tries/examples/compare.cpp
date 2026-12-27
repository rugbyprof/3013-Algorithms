// Memory and time for several ways to store the same dictionary.
#include <algorithm>
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <memory>
#include <new>
#include <random>
#include <set>
#include <unordered_map>
#include <unordered_set>
#include "trie.hpp"
using namespace std;

// Count the bytes that new hands out.
long long asked = 0;
void *operator new(size_t n) { asked += n; if (void *p = malloc(n)) return p; throw bad_alloc(); }
void operator delete(void *p) noexcept { free(p); }
void operator delete(void *p, size_t) noexcept { free(p); }

// The version in the older notes: a hash table in every node.
struct MapTrie {
    struct Node { unordered_map<char, unique_ptr<Node>> child; bool isWord = false; };
    Node root;
    void insert(const string &w) { Node *n = &root; for (char c : w) { auto &next = n->child[c]; if (!next) next = make_unique<Node>(); n = next.get(); } n->isWord = true; }
    bool contains(const string &w) const { const Node *n = &root; for (char c : w) { auto it = n->child.find(c); if (it == n->child.end()) return false; n = it->second.get(); } return n->isWord; }
};
struct SortedArray {
    vector<string> v;
    bool contains(const string &w) const { return binary_search(v.begin(), v.end(), w); }
};

double ms(chrono::steady_clock::time_point from) { return chrono::duration<double, milli>(chrono::steady_clock::now() - from).count(); }

template <typename Build, typename Find>
void row(const char *name, const vector<string> &look, Build build, Find find) {
    long long before = asked;
    auto s = build();
    long long bytes = asked - before;
    double best = 1e18;
    long long found = 0;
    for (int t = 0; t < 5; t++) {
        auto start = chrono::steady_clock::now();
        for (const string &w : look) found += find(*s, w);
        best = min(best, ms(start));
    }
    printf("  %-24s %7.1f MB   %5.0f ns per lookup%s\n", name, bytes / 1e6, best * 1e6 / look.size(), found == 5LL * (long long)look.size() ? "" : "  MISSING WORDS");
}

int main() {
    ifstream in("../dictionary.txt");
    if (!in) { puts("Can't open ../dictionary.txt"); return 1; }
    set<string> unique;
    for (string w; in >> w;) if (all_of(w.begin(), w.end(), [](char c) { return c >= 'A' && c <= 'Z'; })) unique.insert(w);
    vector<string> words(unique.begin(), unique.end()), look = words;
    shuffle(look.begin(), look.end(), mt19937(3013));
    printf("%zu words, looked up in random order. A trie node with 26 links is %zu bytes.\n", words.size(), Trie::nodeBytes());

    auto contains = [](const auto &s, const string &w) { return s.contains(w); };
    auto count = [](const auto &s, const string &w) { return s.count(w) > 0; };
    row("trie, 26 links", look, [&] { auto t = make_unique<Trie>(); for (auto &w : words) t->insert(w); return t; }, contains);
    row("trie, map in each node", look, [&] { auto t = make_unique<MapTrie>(); for (auto &w : words) t->insert(w); return t; }, contains);
    row("std::set", look, [&] { auto t = make_unique<set<string>>(); for (auto &w : words) t->insert(w); return t; }, count);
    row("std::unordered_set", look, [&] { auto t = make_unique<unordered_set<string>>(); for (auto &w : words) t->insert(w); return t; }, count);
    row("sorted array", look, [&] { auto t = make_unique<SortedArray>(); t->v = words; return t; }, contains);

    // Every word that starts with each of these.
    Trie t;
    for (auto &w : words) t.insert(w);
    unordered_set<string> hash(words.begin(), words.end());
    puts("Find every word with a prefix");
    for (string p : {"TAO", "ALG", "CON"}) {
        auto a = chrono::steady_clock::now();
        size_t n1 = t.complete(p).size();
        double trie = ms(a);
        a = chrono::steady_clock::now();
        vector<string> found;
        for (auto it = lower_bound(words.begin(), words.end(), p); it != words.end() && it->compare(0, p.size(), p) == 0; ++it) found.push_back(*it);
        double sorted = ms(a);
        size_t n2 = found.size();
        a = chrono::steady_clock::now();
        found.clear();
        for (auto &w : hash) if (w.compare(0, p.size(), p) == 0) found.push_back(w);
        double hashed = ms(a);
        printf("  %s: %4zu words   trie %.4f ms   sorted array %.4f ms   hash table %.4f ms%s\n", p.c_str(), n1, trie, sorted, hashed, n1 == n2 && n2 == found.size() ? "" : "  DIFFERENT");
    }
}
