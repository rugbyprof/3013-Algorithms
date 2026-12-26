/**
 * fibonacci_heap.hpp - a min-heap with O(1) amortized insert, merge, and
 * decreaseKey, and O(log n) amortized extractMin
 *
 * The heap is a list of trees. In every tree, a parent is <= its children.
 * There is no other rule about shape, and that is what lets most operations
 * be lazy. extractMin does the cleaning up.
 *
 * T needs < and, for toString, <<.
 */
#pragma once
#include <sstream>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

using namespace std;

template <typename T>
struct FibNode {
    T key;
    int degree = 0;      // how many children
    bool marked = false; // has lost a child since it got its current parent
    FibNode *parent = nullptr;
    FibNode *child = nullptr; // any one child; the rest are its siblings
    // Siblings form a circle. A node by itself points to itself, never to null.
    FibNode *left = this;
    FibNode *right = this;

    FibNode(const T &k) : key(k) {}
    FibNode(const FibNode &) = delete;
    FibNode &operator=(const FibNode &) = delete;
};

template <typename T>
class FibonacciHeap {
public:
    using Node = FibNode<T>;

    FibonacciHeap() = default;
    ~FibonacciHeap() { clear(); }

    // A copy would share nodes with the original, and both would delete them.
    FibonacciHeap(const FibonacciHeap &) = delete;
    FibonacciHeap &operator=(const FibonacciHeap &) = delete;

    bool empty() const { return minNode == nullptr; }
    int size() const { return count; }

    const T &min() const {
        if (empty()) {
            throw out_of_range("min of an empty heap");
        }
        return minNode->key;
    }

    // Keep the returned pointer if you will need decreaseKey or remove later.
    // It is good until that node leaves the heap.
    Node *insert(const T &key) {
        Node *node = new Node(key);
        addRoot(node);
        count++;
        return node;
    }

    // Take every node from other, leaving it empty.
    void merge(FibonacciHeap &other) {
        if (this == &other || other.empty()) {
            return;
        }
        if (empty()) {
            minNode = other.minNode;
        } else {
            joinCircles(minNode, other.minNode);
            if (other.minNode->key < minNode->key) {
                minNode = other.minNode;
            }
        }
        count += other.count;
        other.minNode = nullptr;
        other.count = 0;
    }

    T extractMin() {
        if (empty()) {
            throw out_of_range("extractMin of an empty heap");
        }
        Node *old = minNode;

        // 1. The children become roots.
        while (old->child) {
            Node *child = old->child;
            detachFromParent(child);
            child->marked = false;
            joinCircles(minNode, child);
        }

        // 2. Take the old minimum out of the root list.
        Node *next = (old->right == old) ? nullptr : old->right;
        unlink(old);
        T key = old->key;
        delete old;
        count--;

        // 3. Combine trees until no two roots have the same degree.
        minNode = next;
        if (minNode) {
            consolidate();
        }
        return key;
    }

    void decreaseKey(Node *node, const T &newKey) {
        if (node->key < newKey) {
            throw invalid_argument("the new key is larger");
        }
        node->key = newKey;
        Node *parent = node->parent;
        if (parent && node->key < parent->key) {
            cut(node);
            cascadingCut(parent);
        } else if (node->key < minNode->key) {
            minNode = node; // node was already a root
        }
    }

    // Remove any node: make it a root, call it the minimum, and extract it.
    void remove(Node *node) {
        Node *parent = node->parent;
        if (parent) {
            cut(node);
            cascadingCut(parent);
        }
        minNode = node;
        extractMin();
    }

    void clear() {
        // Not recursive, because a tree can be a chain n nodes deep.
        vector<Node *> pending;
        if (minNode) {
            pending.push_back(minNode);
        }
        while (!pending.empty()) {
            Node *first = pending.back(); // one node from each circle
            pending.pop_back();
            Node *node = first;
            do {
                Node *next = node->right;
                if (node->child) {
                    pending.push_back(node->child);
                }
                delete node;
                node = next;
            } while (node != first);
        }
        minNode = nullptr;
        count = 0;
    }

    // The potential function from the lecture: trees + 2 x marked nodes.
    int trees() const { return minNode ? circle(minNode).size() : 0; }
    int markedNodes() const { return minNode ? countMarked(minNode) : 0; }
    int potential() const { return trees() + 2 * markedNodes(); }

    // How many roots the last extractMin looked at.
    int lastRootsVisited() const { return rootsVisited; }

    // Roots from the minimum rightward, children in parentheses, * = marked.
    // Example:  5 7(23 18*(38)) 30
    string toString() const { return minNode ? toString(minNode) : "(empty)"; }

private:
    Node *minNode = nullptr; // also our way into the root list
    int count = 0;
    int rootsVisited = 0;

    // ----- Circular list helpers -------------------------------------------

    // Join two separate circles into one. b's circle goes just left of a,
    // which is the end of the list if you start reading at a.
    static void joinCircles(Node *a, Node *b) {
        Node *aLast = a->left;
        Node *bLast = b->left;
        aLast->right = b;
        b->left = aLast;
        bLast->right = a;
        a->left = bLast;
    }

    // Close the gap around a node, leaving it in a circle by itself.
    static void unlink(Node *node) {
        node->left->right = node->right;
        node->right->left = node->left;
        node->left = node->right = node;
    }

    static vector<Node *> circle(Node *first) {
        vector<Node *> nodes;
        Node *node = first;
        do {
            nodes.push_back(node);
            node = node->right;
        } while (node != first);
        return nodes;
    }

    // ----- Heap helpers ----------------------------------------------------

    void addRoot(Node *node) {
        if (empty()) {
            minNode = node;
            return;
        }
        joinCircles(minNode, node);
        if (node->key < minNode->key) {
            minNode = node;
        }
    }

    static void detachFromParent(Node *node) {
        Node *parent = node->parent;
        if (parent->child == node) { // don't leave the parent pointing here
            parent->child = (node->right == node) ? nullptr : node->right;
        }
        unlink(node);
        node->parent = nullptr;
        parent->degree--;
    }

    // Make the root with the larger key a child of the other one.
    static Node *link(Node *a, Node *b) {
        if (b->key < a->key) {
            swap(a, b);
        }
        b->parent = a;
        if (a->child) {
            joinCircles(a->child, b);
        } else {
            a->child = b;
        }
        a->degree++;
        return a;
    }

    void consolidate() {
        // Copy the roots first, because linking changes the list.
        vector<Node *> roots = circle(minNode);
        rootsVisited = roots.size();
        vector<Node *> byDegree; // byDegree[d] = the one tree of degree d

        for (Node *tree : roots) {
            unlink(tree);
            while (true) {
                if (tree->degree >= (int)byDegree.size()) {
                    byDegree.resize(tree->degree + 1, nullptr);
                }
                Node *other = byDegree[tree->degree];
                if (!other) {
                    break;
                }
                byDegree[tree->degree] = nullptr;
                tree = link(other, tree); // degree goes up by one, look again
            }
            byDegree[tree->degree] = tree;
        }

        minNode = nullptr;
        for (Node *tree : byDegree) {
            if (tree) {
                addRoot(tree);
            }
        }
    }

    // Move a node and everything below it to the root list.
    void cut(Node *node) {
        detachFromParent(node);
        node->marked = false; // roots are never marked
        addRoot(node);
    }

    // A node may lose one child. When it loses a second, it is cut as well.
    void cascadingCut(Node *node) {
        while (node->parent) { // roots can lose any number of children
            if (!node->marked) {
                node->marked = true;
                return;
            }
            Node *parent = node->parent;
            cut(node);
            node = parent;
        }
    }

    static int countMarked(Node *first) {
        int total = 0;
        for (Node *node : circle(first)) {
            total += node->marked + (node->child ? countMarked(node->child) : 0);
        }
        return total;
    }

    static string toString(Node *first) {
        ostringstream out;
        string separator;
        for (Node *node : circle(first)) {
            out << separator << node->key << (node->marked ? "*" : "");
            if (node->child) {
                out << "(" << toString(node->child) << ")";
            }
            separator = " ";
        }
        return out.str();
    }
};
