/**
 * Bst.hpp - a templated binary search tree
 *
 * The rule that makes this a search tree, true at EVERY node:
 *
 *      everything in the left subtree  <  node's data
 *      everything in the right subtree >  node's data
 *
 * Duplicates are not stored: Insert returns false if the value is already there.
 *
 * Most operations come in pairs. The public version is what main() calls, and it
 * simply starts the private recursive version at the root. main() never needs
 * to see (or be able to damage) the root pointer.
 *
 * T can be any type that supports <, ==, and cout <<   (int, double, string...).
 *
 * This is a template, so the implementations live here in the header rather
 * than in a separate .cpp file.
 */
#pragma once
#include "graphviz.h"
#include <algorithm>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

using namespace std;

template <typename T>
struct Node {
    T data;
    Node *left;
    Node *right;
    Node(const T &x) : data(x), left(nullptr), right(nullptr) {}
};

template <typename T>
class Bst {
private:
    Node<T> *root;
    int size;

    // Recursive helpers. A Node<T> *& parameter is a reference to a pointer,
    // which lets the function change the actual link in the tree.
    bool Insert(Node<T> *&, const T &);
    bool Delete(Node<T> *&, const T &);
    int Height(Node<T> *) const;
    void PreOrder(Node<T> *) const;
    void InOrder(Node<T> *) const;
    void PostOrder(Node<T> *) const;
    void Clear(Node<T> *&);
    void BuildGraphViz(Node<T> *, GraphViz &) const;
    static string ToString(const T &);

public:
    Bst();
    Bst(const vector<T> &); // insert every value, in order
    ~Bst();

    // Copying would leave two trees sharing (and later deleting) the same
    // nodes, so we don't allow it.
    Bst(const Bst &) = delete;
    Bst &operator=(const Bst &) = delete;

    bool Insert(const T &);                 // false if already in the tree
    bool Delete(const T &);                 // false if not in the tree
    bool Find(const T &) const;
    bool Find(const T &, int &visited) const; // also counts nodes visited
    int Size() const;
    int Height() const;                     // empty = 0, one node = 1
    void Clear();

    void PreOrder() const;
    void InOrder() const;
    void PostOrder() const;

    GraphViz BuildGraphViz() const;
    void PrintGraphViz() const;                // DOT text to the screen
    bool SaveGraphViz(const string &) const;   // DOT text to a file
};

// ---------------------------------------------------------------------------
// Construction and cleanup
// ---------------------------------------------------------------------------

template <typename T>
Bst<T>::Bst() : root(nullptr), size(0) {}

template <typename T>
Bst<T>::Bst(const vector<T> &values) : root(nullptr), size(0) {
    for (const T &value : values) {
        Insert(value);
    }
}

template <typename T>
Bst<T>::~Bst() {
    Clear();
}

template <typename T>
void Bst<T>::Clear() {
    Clear(root);
    size = 0;
}

// This has to be a postorder traversal. If we deleted the node first, we
// would lose the pointers to its children.
template <typename T>
void Bst<T>::Clear(Node<T> *&node) {
    if (!node) {
        return;
    }
    Clear(node->left);
    Clear(node->right);
    delete node;
    node = nullptr;
}

// ---------------------------------------------------------------------------
// Insert
// ---------------------------------------------------------------------------

template <typename T>
bool Bst<T>::Insert(const T &value) {
    return Insert(root, value);
}

// Walk down until we fall off the tree. That empty spot is where value belongs.
template <typename T>
bool Bst<T>::Insert(Node<T> *&node, const T &value) {
    if (!node) {
        node = new Node<T>(value); // changes the parent's left/right (or root)
        size++;
        return true;
    }
    if (value < node->data) {
        return Insert(node->left, value);
    }
    if (node->data < value) {
        return Insert(node->right, value);
    }
    return false; // not less, not greater: it's a duplicate
}

// ---------------------------------------------------------------------------
// Find
// ---------------------------------------------------------------------------

template <typename T>
bool Bst<T>::Find(const T &key) const {
    int visited;
    return Find(key, visited);
}

// Each step throws away one whole subtree. There is only ever one direction to
// go, so a loop works just as well as recursion here.
template <typename T>
bool Bst<T>::Find(const T &key, int &visited) const {
    visited = 0;
    Node<T> *node = root;
    while (node) {
        visited++;
        if (key == node->data) {
            return true;
        }
        node = (key < node->data) ? node->left : node->right;
    }
    return false;
}

// ---------------------------------------------------------------------------
// Delete
// ---------------------------------------------------------------------------

template <typename T>
bool Bst<T>::Delete(const T &key) {
    return Delete(root, key);
}

template <typename T>
bool Bst<T>::Delete(Node<T> *&node, const T &key) {
    if (!node) {
        return false; // fell off the tree: key isn't here
    }
    if (key < node->data) {
        return Delete(node->left, key);
    }
    if (node->data < key) {
        return Delete(node->right, key);
    }

    // Found it. How many children does it have?
    if (node->left && node->right) {
        // Two children: copy in the inorder successor (the smallest value in
        // the right subtree), then delete the successor's old node. That node
        // has no left child, so it is always one of the easy cases below.
        Node<T> *successor = node->right;
        while (successor->left) {
            successor = successor->left;
        }
        T value = successor->data;
        Delete(node->right, value);
        node->data = value;
    } else {
        // Zero or one child: link the parent straight to the child.
        // With no children, that "child" is just nullptr.
        Node<T> *old = node;
        node = node->left ? node->left : node->right;
        delete old;
        size--;
    }
    return true;
}

// ---------------------------------------------------------------------------
// Size and height
// ---------------------------------------------------------------------------

template <typename T>
int Bst<T>::Size() const {
    return size;
}

template <typename T>
int Bst<T>::Height() const {
    return Height(root);
}

template <typename T>
int Bst<T>::Height(Node<T> *node) const {
    if (!node) {
        return 0;
    }
    return 1 + max(Height(node->left), Height(node->right));
}

// ---------------------------------------------------------------------------
// Traversals: the same three lines each time. Only the position of the cout
// changes, and that decides the order.
// ---------------------------------------------------------------------------

template <typename T>
void Bst<T>::PreOrder() const {
    PreOrder(root);
    cout << endl;
}

template <typename T>
void Bst<T>::PreOrder(Node<T> *node) const {
    if (!node) {
        return;
    }
    cout << node->data << " ";
    PreOrder(node->left);
    PreOrder(node->right);
}

template <typename T>
void Bst<T>::InOrder() const {
    InOrder(root);
    cout << endl;
}

template <typename T>
void Bst<T>::InOrder(Node<T> *node) const {
    if (!node) {
        return;
    }
    InOrder(node->left);
    cout << node->data << " ";
    InOrder(node->right);
}

template <typename T>
void Bst<T>::PostOrder() const {
    PostOrder(root);
    cout << endl;
}

template <typename T>
void Bst<T>::PostOrder(Node<T> *node) const {
    if (!node) {
        return;
    }
    PostOrder(node->left);
    PostOrder(node->right);
    cout << node->data << " ";
}

// ---------------------------------------------------------------------------
// Drawing the tree with GraphViz
// ---------------------------------------------------------------------------

// GraphViz names its nodes with strings, but our data might be an int.
template <typename T>
string Bst<T>::ToString(const T &value) {
    ostringstream out;
    out << value;
    return out.str();
}

template <typename T>
GraphViz Bst<T>::BuildGraphViz() const {
    GraphViz G; // start fresh every time so deleted nodes don't linger
    BuildGraphViz(root, G);
    return G;
}

// A preorder traversal that adds a node and the edges to its children.
template <typename T>
void Bst<T>::BuildGraphViz(Node<T> *node, GraphViz &G) const {
    if (!node) {
        return;
    }

    string id = ToString(node->data);
    G.addNode(id);
    G.addNodeStyle(id, "ordering", "out"); // draw left child on the left

    if (!node->left && !node->right) { // leaf: white text on black
        G.addNodeStyle(id, "style", "filled");
        G.addNodeStyle(id, "fontcolor", "white");
        return;
    }

    // Left then right. If one child is missing we draw a small dot in its
    // place. Otherwise an only child is drawn straight down and you can't
    // tell which side it is on.
    for (bool goLeft : {true, false}) {
        Node<T> *child = goLeft ? node->left : node->right;
        string childId;
        if (child) {
            childId = ToString(child->data);
        } else {
            childId = string("NULL_") + (goLeft ? "left_" : "right_") + id;
        }

        G.addEdge(id, childId);
        if (child) {
            G.addEdgeStyle(id + "." + childId, "color", goLeft ? "blue" : "red");
        } else {
            G.addNodeStyle(childId, "shape", "point");
        }
    }

    BuildGraphViz(node->left, G);
    BuildGraphViz(node->right, G);
}

template <typename T>
void Bst<T>::PrintGraphViz() const {
    cout << BuildGraphViz().dumpGraph() << endl;
}

template <typename T>
bool Bst<T>::SaveGraphViz(const string &filename) const {
    ofstream fout(filename);
    fout << BuildGraphViz().dumpGraph();
    return fout.good();
}
