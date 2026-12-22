// Standalone C++17 lecture example. Each owning pointer has exactly one owner.
// The functions use distinct integer keys. Duplicates have no effect.
#include <algorithm>
#include <cassert>
#include <iostream>
#include <memory>
#include <set>
#include <string>
#include <vector>

struct Node;
using Link = std::unique_ptr<Node>;
struct Node {
    int key;
    int height = 1;
    Link left, right;
    explicit Node(int k) : key(k) {}
};
int height(const Link& p) { return p ? p->height : 0; }
int bf(const Link& p) { return height(p->right) - height(p->left); }
void refresh(const Link& p) {
    p->height = 1 + std::max(height(p->left), height(p->right));
}

void rotateRight(Link& root) {
    auto pivot = std::move(root->left);
    root->left = std::move(pivot->right);
    pivot->right = std::move(root);
    refresh(pivot->right);
    refresh(pivot);
    root = std::move(pivot);
}
void rotateLeft(Link& root) {
    auto pivot = std::move(root->right);
    root->right = std::move(pivot->left);
    pivot->left = std::move(root);
    refresh(pivot->left);
    refresh(pivot);
    root = std::move(pivot);
}

void rebalance(Link& p) {
    refresh(p);
    if (bf(p) < -1) {
        const bool inner = bf(p->left) > 0;
        std::cout << (inner ? "  LR" : "  LL") << " at " << p->key;
        if (inner) rotateLeft(p->left);
        rotateRight(p);
    } else if (bf(p) > 1) {
        const bool inner = bf(p->right) < 0;
        std::cout << (inner ? "  RL" : "  RR") << " at " << p->key;
        if (inner) rotateRight(p->right);
        rotateLeft(p);
    }
}
void insert(Link& p, int k) {
    if (!p) {
        p = std::make_unique<Node>(k);
        return;
    }
    if (k == p->key) return;
    insert(k < p->key ? p->left : p->right, k);
    rebalance(p);
}
void erase(Link& p, int k) {
    if (!p) return;
    if (k < p->key) erase(p->left, k);
    else if (k > p->key) erase(p->right, k);
    else if (!p->left || !p->right) {
        auto old = std::move(p);
        p = old->left ? std::move(old->left) : std::move(old->right);
        return;
    } else {
        const Node* next = p->right.get();
        while (next->left) next = next->left.get();
        p->key = next->key;
        erase(p->right, p->key);
    }
    rebalance(p);
}

// These full-tree checks are teaching instrumentation, outside the update algorithm.
int audit(const Link& p, std::vector<int>& out) {
    if (!p) return 0;
    int l = audit(p->left, out);
    out.push_back(p->key);
    int r = audit(p->right, out);
    assert(-1 <= r-l && r-l <= 1);
    assert(p->height == 1 + std::max(l,r));
    return p->height;
}
void run(std::string name, std::vector<int> additions, std::vector<int> removals = {}) {
    Link root;
    std::set<int> expected;
    std::cout << "\n" << name << "\n";
    auto report = [&]() {
        std::vector<int> actual;
        audit(root, actual);
        assert(actual == std::vector<int>(expected.begin(), expected.end()));
        std::cout << "  root=" << (root ? std::to_string(root->key) : "empty")
                  << "  height=" << height(root) << "  inorder";
        for (int k : actual) std::cout << ' ' << k;
        std::cout << '\n';
    };
    for (int k : additions) {
        std::cout << "insert " << k;
        expected.insert(k);
        insert(root,k);
        report();
    }
    for (int k : removals) {
        std::cout << "erase " << k;
        expected.erase(k);
        erase(root,k);
        report();
    }
}
int main() {
    run("LL", {30,20,10});
    run("RR", {10,20,30});
    run("LR", {30,10,20});
    run("RL", {10,30,20});
    run("Extended insertion", {3,2,1,4,5,6,7,16,15,14});
    run("Separate deletion example", {4,2,14,1,3,6,15,5,7,16}, {15,14});
    run("Duplicate, missing key, two children, empty tree", {2,1,3,2}, {8,2,1,3});
}
