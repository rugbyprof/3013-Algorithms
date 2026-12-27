// A B-tree of ints. Each node has at most `order` children, so at most order - 1 keys.
#pragma once
#include <algorithm>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

class BTree {
    struct Node {
        std::vector<int> keys;
        std::vector<Node *> kids;                // empty in a leaf, otherwise keys.size() + 1
        bool leaf() const { return kids.empty(); }
        ~Node() { for (Node *k : kids) delete k; }
    };
    Node *root = new Node;
    size_t order;
    int count = 0;

    size_t maxKeys() const { return order - 1; }
    size_t minKeys() const { return (order - 1) / 2; }          // ceil(order / 2) children, minus 1
    static size_t find(const Node *n, int key) { return std::lower_bound(n->keys.begin(), n->keys.end(), key) - n->keys.begin(); }

    // Child i has one key too many. Cut it in two, and move the middle key up into n.
    static void split(Node *n, size_t i) {
        Node *left = n->kids[i], *right = new Node;
        size_t mid = (left->keys.size() - 1) / 2;
        int up = left->keys[mid];
        right->keys.assign(left->keys.begin() + mid + 1, left->keys.end());
        left->keys.resize(mid);
        if (!left->leaf()) {
            right->kids.assign(left->kids.begin() + mid + 1, left->kids.end());
            left->kids.resize(mid + 1);
        }
        n->keys.insert(n->keys.begin() + i, up);
        n->kids.insert(n->kids.begin() + i + 1, right);
    }
    bool insert(Node *n, int key) {
        size_t i = find(n, key);
        if (i < n->keys.size() && n->keys[i] == key) return false;
        if (n->leaf()) {
            n->keys.insert(n->keys.begin() + i, key);
            return true;
        }
        if (!insert(n->kids[i], key)) return false;
        if (n->kids[i]->keys.size() > maxKeys()) split(n, i);
        return true;
    }

    // Child i has one key too few. Borrow from a sibling, or merge with one.
    void fix(Node *n, size_t i) {
        Node *c = n->kids[i];
        Node *l = i > 0 ? n->kids[i - 1] : nullptr, *r = i + 1 < n->kids.size() ? n->kids[i + 1] : nullptr;
        if (l && l->keys.size() > minKeys()) {
            c->keys.insert(c->keys.begin(), n->keys[i - 1]);    // parent's key comes down
            n->keys[i - 1] = l->keys.back();                    // sibling's key goes up
            l->keys.pop_back();
            if (!l->leaf()) { c->kids.insert(c->kids.begin(), l->kids.back()); l->kids.pop_back(); }
        } else if (r && r->keys.size() > minKeys()) {
            c->keys.push_back(n->keys[i]);
            n->keys[i] = r->keys.front();
            r->keys.erase(r->keys.begin());
            if (!r->leaf()) { c->kids.push_back(r->kids.front()); r->kids.erase(r->kids.begin()); }
        } else {
            if (l) { i--; r = c; c = l; }                       // merge the pair i, i + 1
            c->keys.push_back(n->keys[i]);
            c->keys.insert(c->keys.end(), r->keys.begin(), r->keys.end());
            c->kids.insert(c->kids.end(), r->kids.begin(), r->kids.end());
            r->kids.clear();
            delete r;
            n->keys.erase(n->keys.begin() + i);
            n->kids.erase(n->kids.begin() + i + 1);
        }
    }
    bool erase(Node *n, int key) {
        size_t i = find(n, key);
        bool here = i < n->keys.size() && n->keys[i] == key;
        if (n->leaf()) {
            if (here) n->keys.erase(n->keys.begin() + i);
            return here;
        }
        if (here) {                                             // copy in the next smaller key, and remove that one
            const Node *p = n->kids[i];
            while (!p->leaf()) p = p->kids.back();
            n->keys[i] = key = p->keys.back();
        }
        if (!erase(n->kids[i], key)) return false;
        if (n->kids[i]->keys.size() < minKeys()) fix(n, i);
        return true;
    }

    static std::string text(const Node *n) {
        std::string s = "[";
        for (size_t i = 0; i < n->keys.size(); i++) s += (i ? " " : "") + std::to_string(n->keys[i]);
        return s + "]";
    }
    // Returns the number of levels. Throws if a rule is broken.
    int check(const Node *n, long long lo, long long hi) const {
        auto need = [](bool ok, const char *what) { if (!ok) throw std::logic_error(what); };
        need(n->keys.size() <= maxKeys(), "too many keys");
        need(n == root || n->keys.size() >= minKeys(), "too few keys");
        need(n == root || !n->keys.empty(), "empty node");
        for (int k : n->keys) { need(lo < k && k < hi, "out of order"); lo = k; }
        if (n->leaf()) return 1;
        need(n->kids.size() == n->keys.size() + 1, "wrong number of children");
        int levels = 0;
        for (size_t i = 0; i < n->kids.size(); i++) {
            int below = check(n->kids[i], i ? n->keys[i - 1] : -(1LL << 40), i < n->keys.size() ? n->keys[i] : 1LL << 40);
            need(i == 0 || below == levels, "leaves at different levels");
            levels = below;
        }
        return levels + 1;
    }

public:
    explicit BTree(size_t order) : order(order) { if (order < 3) throw std::invalid_argument("the order must be at least 3"); }
    ~BTree() { delete root; }
    BTree(const BTree &) = delete;
    BTree &operator=(const BTree &) = delete;

    int size() const { return count; }

    // If visited is given, it's increased by the number of nodes the search looks in.
    bool contains(int key, long long *visited = nullptr) const {
        const Node *n = root;
        while (true) {
            if (visited) ++*visited;
            size_t i = find(n, key);
            if (i < n->keys.size() && n->keys[i] == key) return true;
            if (n->leaf()) return false;
            n = n->kids[i];
        }
    }
    bool insert(int key) {
        if (!insert(root, key)) return false;
        if (root->keys.size() > maxKeys()) {                    // the only way the tree gets taller
            Node *top = new Node;
            top->kids.push_back(root);
            root = top;
            split(root, 0);
        }
        count++;
        return true;
    }
    bool erase(int key) {
        if (!erase(root, key)) return false;
        if (root->keys.empty() && !root->leaf()) {              // the only way it gets shorter
            Node *old = root;
            root = old->kids[0];
            old->kids.clear();
            delete old;
        }
        count--;
        return true;
    }
    int height() const { return check(root, -(1LL << 40), 1LL << 40); }

    // One line for each level.
    std::string levels() const {
        std::string s;
        for (std::vector<const Node *> row = {root}, next; !row.empty(); row = next) {
            next.clear();
            for (const Node *n : row) { s += text(n) + " "; next.insert(next.end(), n->kids.begin(), n->kids.end()); }
            s += "\n";
        }
        return s;
    }
};
