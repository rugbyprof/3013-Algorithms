// Heights, rotations, and times: red-black, AVL, and a plain binary search tree.
#include <algorithm>
#include <chrono>
#include <cstdio>
#include <numeric>
#include <random>
#include <vector>
#include "rb_tree.hpp"
using namespace std;

// AVL if BALANCE is true, and a plain search tree if it isn't. No parent pointers.
template <bool BALANCE>
class SearchTree {
    struct Node { int key, height = 1; Node *left = nullptr, *right = nullptr; };
    Node *root = nullptr;
    static int h(Node *n) { return n ? n->height : 0; }
    static void update(Node *n) { n->height = 1 + max(h(n->left), h(n->right)); }
    void rotateLeft(Node *&n) { Node *up = n->right; n->right = up->left; up->left = n; update(n); update(up); n = up; rotations++; }
    void rotateRight(Node *&n) { Node *up = n->left; n->left = up->right; up->right = n; update(n); update(up); n = up; rotations++; }
    void fix(Node *&n) {
        update(n);
        if (!BALANCE) return;
        int lean = h(n->right) - h(n->left);
        if (lean > 1) { if (h(n->right->left) > h(n->right->right)) rotateRight(n->right); rotateLeft(n); }
        if (lean < -1) { if (h(n->left->right) > h(n->left->left)) rotateLeft(n->left); rotateRight(n); }
    }
    void insert(Node *&n, int key) {
        if (!n) { n = new Node{key}; return; }
        if (key == n->key) return;
        insert(key < n->key ? n->left : n->right, key);
        fix(n);
    }
    void erase(Node *&n, int key) {
        if (!n) return;
        if (key != n->key) erase(key < n->key ? n->left : n->right, key);
        else if (n->left && n->right) {
            Node *pred = n->left;
            while (pred->right) pred = pred->right;
            n->key = pred->key;
            erase(n->left, pred->key);
        } else { Node *old = n; n = n->left ? n->left : n->right; delete old; }
        if (n) fix(n);
    }
    static void destroy(Node *n) { if (n) { destroy(n->left); destroy(n->right); delete n; } }

public:
    long long rotations = 0;
    ~SearchTree() { destroy(root); }
    void insert(int key) { insert(root, key); }
    void erase(int key) { erase(root, key); }
    bool contains(int key) const { Node *n = root; while (n && n->key != key) n = key < n->key ? n->left : n->right; return n; }
    int height() const { return h(root); }
};

template <typename Tree>
void row(const char *name, const vector<int> &keys, vector<int> look) {
    Tree t;
    auto time = [](auto f) { auto s = chrono::steady_clock::now(); f(); return chrono::duration<double, milli>(chrono::steady_clock::now() - s).count(); };
    double n = keys.size();
    double add = time([&] { for (int k : keys) t.insert(k); });
    int height = t.height();
    double addTurns = t.rotations / n;
    long long found = 0;
    double find = time([&] { for (int k : look) found += t.contains(k); });
    t.rotations = 0;
    double remove = time([&] { for (int k : look) t.erase(k); });
    printf("  %-10s height %5d   insert %7.1f ms   find %7.1f ms   remove %7.1f ms   rotations: %.2f per insert, %.2f per removal%s\n",
           name, height, add, find, remove, addTurns, t.rotations / n, found == (long long)look.size() ? "" : "  MISSING KEYS");
}

int main() {
    mt19937 rng(3013);
    auto shuffled = [&](vector<int> v) { shuffle(v.begin(), v.end(), rng); return v; };
    vector<int> few(10000), many(1000000);
    iota(few.begin(), few.end(), 0);
    iota(many.begin(), many.end(), 0);

    printf("10,000 keys, inserted in order\n");
    row<SearchTree<false>>("plain", few, shuffled(few));
    row<SearchTree<true>>("AVL", few, shuffled(few));
    row<RBTree>("red-black", few, shuffled(few));
    printf("1,000,000 keys, inserted in order\n");
    row<SearchTree<true>>("AVL", many, shuffled(many));
    row<RBTree>("red-black", many, shuffled(many));
    printf("1,000,000 keys, inserted in random order\n");
    vector<int> mixed = shuffled(many);
    row<SearchTree<false>>("plain", mixed, shuffled(many));
    row<SearchTree<true>>("AVL", mixed, shuffled(many));
    row<RBTree>("red-black", mixed, shuffled(many));
}
