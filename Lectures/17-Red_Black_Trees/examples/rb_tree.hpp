// A red-black tree of ints. An empty link (nullptr) counts as a black leaf.
#pragma once
#include <iostream>
#include <stdexcept>
#include <string>

class RBTree {
    enum Color { RED, BLACK };
    struct Node {
        int key;
        Color color = RED;                       // new nodes start out red
        Node *parent, *left = nullptr, *right = nullptr;
        Node(int key, Node *parent) : key(key), parent(parent) {}
    };
    Node *root = nullptr;
    std::ostream *log = nullptr;

    static bool red(const Node *n) { return n && n->color == RED; }
    void say(const std::string &s) { if (log) *log << "  " << s << "\n"; }
    static std::string str(const Node *n) { return std::to_string(n->key); }

    // Whatever pointed to a now points to b.
    void replace(Node *a, Node *b) {
        if (!a->parent) root = b;
        else if (a == a->parent->left) a->parent->left = b;
        else a->parent->right = b;
        if (b) b->parent = a->parent;
    }
    void rotateLeft(Node *n) {
        Node *up = n->right;
        n->right = up->left;
        if (up->left) up->left->parent = n;
        replace(n, up);
        up->left = n;
        n->parent = up;
        rotations++;
        say("rotate left at " + str(n));
    }
    void rotateRight(Node *n) {
        Node *up = n->left;
        n->left = up->right;
        if (up->right) up->right->parent = n;
        replace(n, up);
        up->right = n;
        n->parent = up;
        rotations++;
        say("rotate right at " + str(n));
    }

    void fixInsert(Node *x) {
        if (!x->parent) {                                    // case 1: x is the root
            if (red(x)) say("case 1: " + str(x) + " is the root, so paint it black");
            x->color = BLACK;
            return;
        }
        Node *p = x->parent;
        if (!red(p)) { say("case 2: the parent is black"); return; }

        Node *g = p->parent;                                 // p is red, so it isn't the root
        Node *u = p == g->left ? g->right : g->left;
        if (red(u)) {                                        // case 3: red uncle
            say("case 3: paint " + str(p) + " and " + str(u) + " black, and " + str(g) + " red");
            p->color = u->color = BLACK;
            g->color = RED;
            fixInsert(g);
            return;
        }
        if (p == g->left && x == p->right) {                 // case 4: a bend
            say("case 4: straighten the bend");
            rotateLeft(p);
            p = x;
        } else if (p == g->right && x == p->left) {
            say("case 4: straighten the bend");
            rotateRight(p);
            p = x;
        }
        say("case 5: " + str(p) + " goes on top");           // case 5: a straight line
        p->color = BLACK;
        g->color = RED;
        if (p == g->left) rotateRight(g); else rotateLeft(g);
    }

    // Every path through x (which may be empty) is one black node short.
    void fixErase(Node *x, Node *p) {
        if (!p || red(x)) { if (x) x->color = BLACK; return; }
        bool left = x == p->left;
        Node *s = left ? p->right : p->left;                 // x is short, so it has a sibling
        if (red(s)) {                                        // case 1: red sibling
            say("red sibling");
            s->color = BLACK;
            p->color = RED;
            left ? rotateLeft(p) : rotateRight(p);
            s = left ? p->right : p->left;
        }
        Node *near = left ? s->left : s->right, *far = left ? s->right : s->left;
        if (!red(near) && !red(far)) {                       // case 2: no red to borrow
            say("no red near the sibling: paint " + str(s) + " red");
            s->color = RED;
            fixErase(p, p->parent);
            return;
        }
        if (!red(far)) {                                     // case 3: the red one is on the inside
            say("inside nephew is red");
            near->color = BLACK;
            s->color = RED;
            left ? rotateRight(s) : rotateLeft(s);
            far = s;
            s = near;
        }
        say("outside nephew is red");                        // case 4: the red one is on the outside
        s->color = p->color;
        p->color = far->color = BLACK;
        left ? rotateLeft(p) : rotateRight(p);
    }

    Node *find(int key) const {
        Node *n = root;
        while (n && n->key != key) n = key < n->key ? n->left : n->right;
        return n;
    }
    static void destroy(Node *n) {
        if (!n) return;
        destroy(n->left);
        destroy(n->right);
        delete n;
    }
    static int height(const Node *n) { return n ? 1 + std::max(height(n->left), height(n->right)) : 0; }

    // Returns the black-height, and throws if a rule is broken.
    static int check(const Node *n, const Node *parent, long long low, long long high) {
        if (!n) return 1;
        if (n->parent != parent) throw std::logic_error("wrong parent at " + str(n));
        if (n->key <= low || n->key >= high) throw std::logic_error("out of order at " + str(n));
        if (red(n) && red(parent)) throw std::logic_error("two reds in a row at " + str(n));
        int l = check(n->left, n, low, n->key), r = check(n->right, n, n->key, high);
        if (l != r) throw std::logic_error("black counts differ at " + str(n));
        return l + (n->color == BLACK);
    }
    static std::string text(const Node *n) {
        if (!n) return ".";
        std::string s = str(n) + (red(n) ? "R" : "B");
        return n->left || n->right ? s + "(" + text(n->left) + " " + text(n->right) + ")" : s;
    }

public:
    long long rotations = 0;

    RBTree() = default;
    RBTree(const RBTree &) = delete;
    RBTree &operator=(const RBTree &) = delete;
    ~RBTree() { destroy(root); }

    void explain(std::ostream *out) { log = out; }
    bool contains(int key) const { return find(key); }
    int height() const { return height(root); }
    std::string text() const { return text(root); }

    int check() const {
        if (red(root)) throw std::logic_error("the root is red");
        return check(root, nullptr, -(1LL << 40), 1LL << 40);
    }

    bool insert(int key) {
        Node *parent = nullptr;
        for (Node *n = root; n; n = key < n->key ? n->left : n->right) {
            if (n->key == key) return false;
            parent = n;
        }
        Node *x = new Node(key, parent);
        if (!parent) root = x;
        else if (key < parent->key) parent->left = x;
        else parent->right = x;
        fixInsert(x);
        return true;
    }

    bool erase(int key) {
        Node *n = find(key);
        if (!n) return false;
        if (n->left && n->right) {                           // copy the predecessor's key, and remove that node
            Node *pred = n->left;
            while (pred->right) pred = pred->right;
            n->key = pred->key;
            n = pred;
        }
        Node *child = n->left ? n->left : n->right, *parent = n->parent;
        bool wasRed = red(n);
        replace(n, child);
        delete n;
        if (!wasRed) fixErase(child, parent);                // removing a red node breaks nothing
        return true;
    }
};
