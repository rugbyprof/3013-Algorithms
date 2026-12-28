/*****************************************************************************
*
*  P02 starter: SearchTree.hpp
*
*  Fill in every function marked TODO. You may add private helper functions.
*  Do not change the public functions, or how the counters are meant to work:
*  the test program and your experiment numbers depend on them.
*
*  Replace this comment with your own program header (see the assignment).
*****************************************************************************/
#pragma once

#include <algorithm>
#include <cstdlib>
#include <stdexcept>
#include <string>
#include <vector>

// PLAIN: an ordinary binary search tree.   AVL: keeps itself balanced.
enum class TreeKind { PLAIN, AVL };

// Printable name for a tree kind (use it in your tables and CSV files).
inline std::string kindName(TreeKind kind) {
    return kind == TreeKind::PLAIN ? "PLAIN" : "AVL";
}

struct Node {
    std::string key;
    Node *left;
    Node *right;
    int height; // height of the subtree rooted here. A leaf has height 1.

    explicit Node(const std::string &key)
        : key(key), left(nullptr), right(nullptr), height(1) { alive++; }
    ~Node() { alive--; }

    // How many nodes exist right now. The tests use it to find memory leaks.
    inline static int alive = 0;
};

class SearchTree {
private:
    TreeKind kind;
    Node *root;
    int count;             // number of keys in the tree
    long long comparisons; // keys compared (see the counting rules)
    long long rotations;   // single rotations. A double rotation counts as 2.
    long long leafCase;    // removals of a node with no children
    long long oneCase;     // removals of a node with one child
    long long twoCase;     // removals of a node with two children

    // Done for you. The height of an empty subtree is 0.
    static int heightOf(const Node *p) { return p ? p->height : 0; }

    // Done for you. Balance factor: height(right) - height(left).
    static int balanceOf(const Node *p) { return heightOf(p->right) - heightOf(p->left); }

    // TODO: set p->height from the heights of its two children.
    static void updateHeight(Node *p) {
    }

    // TODO: rotate left at p, so p's right child takes p's place.
    // p is a reference to a pointer, so changing p changes the parent's link.
    // Update both heights (the node that moved down first). Add 1 to rotations.
    void rotateLeft(Node *&p) {
    }

    // TODO: the mirror image of rotateLeft.
    void rotateRight(Node *&p) {
    }

    // TODO: update p's height. Then, if this is an AVL tree and p's balance
    // factor is -2 or +2, repair it with one or two rotations.
    void rebalance(Node *&p) {
    }

    // TODO: insert key into the subtree at p. Return false if it is already
    // there. On the way back up, call rebalance(p).
    bool insert(Node *&p, const std::string &key) {
        return false;
    }

    // TODO: remove key from the subtree at p. Return false if it is not there.
    // Count which case it was: leafCase, oneCase, or twoCase.
    // With two children, use the smallest key in the RIGHT subtree.
    bool remove(Node *&p, const std::string &key) {
        return false;
    }

    // TODO: delete every node in the subtree at p.
    void clear(Node *p) {
    }

    // Everything below here is done for you.
    static int measure(const Node *p) {
        return p ? 1 + std::max(measure(p->left), measure(p->right)) : 0;
    }

    static void inorder(const Node *p, std::vector<std::string> &out) {
        if (!p) return;
        inorder(p->left, out);
        out.push_back(p->key);
        inorder(p->right, out);
    }

    static void preorder(const Node *p, std::vector<std::string> &out) {
        if (!p) return;
        out.push_back(p->key);
        preorder(p->left, out);
        preorder(p->right, out);
    }

    // Checks the stored heights and, for an AVL tree, the balance.
    // Returns the real height, or -1 if something is wrong.
    int check(const Node *p) const {
        if (!p) return 0;
        int left = check(p->left);
        int right = check(p->right);
        if (left < 0 || right < 0) return -1;
        int real = 1 + std::max(left, right);
        if (p->height != real) return -1;
        if (kind == TreeKind::AVL && std::abs(right - left) > 1) return -1;
        return real;
    }

public:
    explicit SearchTree(TreeKind kind)
        : kind(kind), root(nullptr), count(0), comparisons(0), rotations(0),
          leafCase(0), oneCase(0), twoCase(0) {}

    ~SearchTree() { clear(root); }

    // This tree can't be copied. (You already did the rule of three in P01.)
    SearchTree(const SearchTree &) = delete;
    SearchTree &operator=(const SearchTree &) = delete;

    // Add a key. Returns false, and changes nothing, if it is already there.
    bool insert(const std::string &key) {
        bool added = insert(root, key);
        if (added) count++;
        return added;
    }

    // TODO: return true if key is in the tree. Use a loop, not recursion.
    bool contains(const std::string &key) {
        return false;
    }

    // Remove a key. Returns false, and changes nothing, if it is not there.
    bool remove(const std::string &key) {
        // BONUS: to try AVL removal, delete the next two lines.
        if (kind == TreeKind::AVL)
            throw std::logic_error("AVL remove is the bonus");
        bool removed = remove(root, key);
        if (removed) count--;
        return removed;
    }

    int size() const { return count; }
    int height() const { return measure(root); }

    std::vector<std::string> inorder() const {
        std::vector<std::string> out;
        inorder(root, out);
        return out;
    }

    std::vector<std::string> preorder() const {
        std::vector<std::string> out;
        preorder(root, out);
        return out;
    }

    // True if the keys are in order, the stored heights are right, and (for
    // an AVL tree) every node is balanced. Handy while you are debugging.
    bool valid() const {
        std::vector<std::string> keys = inorder();
        for (size_t i = 1; i < keys.size(); i++) {
            if (!(keys[i - 1] < keys[i])) return false;
        }
        return (int)keys.size() == count && check(root) >= 0;
    }

    long long comparisonCount() const { return comparisons; }
    long long rotationCount() const { return rotations; }
    long long leafRemovals() const { return leafCase; }
    long long oneChildRemovals() const { return oneCase; }
    long long twoChildRemovals() const { return twoCase; }

    void resetCounters() {
        comparisons = rotations = 0;
        leafCase = oneCase = twoCase = 0;
    }
};
