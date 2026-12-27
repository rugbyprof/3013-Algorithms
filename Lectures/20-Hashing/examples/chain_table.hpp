// A hash table of ints that uses chaining: each slot has a linked list.
#pragma once
#include <iostream>
#include <vector>

inline bool isPrime(int n) {
    if (n < 2) return false;
    for (int d = 2; (long long)d * d <= n; d++) if (n % d == 0) return false;
    return true;
}
inline int nextPrime(int n) { while (!isPrime(n)) n++; return n; }

// The slot for a key, from 0 to m - 1. In C++, -7 % 5 is -2, so negative keys need some help.
inline int slotFor(int key, int m) { int r = key % m; return r < 0 ? r + m : r; }

class ChainTable {
    struct Node { int key; Node *next; };
    std::vector<Node *> table;
    double maxLoad;
    int count = 0;

    // Every key has to be hashed again, because the size changed.
    void resize(int m) {
        std::vector<Node *> old(m, nullptr);
        old.swap(table);
        for (Node *n : old)
            while (n) {
                Node *next = n->next;
                Node *&head = table[slotFor(n->key, m)];
                n->next = head;
                head = n;
                n = next;
            }
    }

public:
    // The table grows when there would be more than maxLoad keys for each slot.
    explicit ChainTable(int m = 11, double maxLoad = 1) : table(m, nullptr), maxLoad(maxLoad) {}
    ~ChainTable() { for (Node *n : table) while (n) { Node *next = n->next; delete n; n = next; } }
    ChainTable(const ChainTable &) = delete;
    ChainTable &operator=(const ChainTable &) = delete;

    int size() const { return count; }
    int slots() const { return table.size(); }

    // If looked is given, it's increased by the number of keys compared.
    bool contains(int key, long long *looked = nullptr) const {
        for (Node *n = table[slotFor(key, slots())]; n; n = n->next) {
            if (looked) ++*looked;
            if (n->key == key) return true;
        }
        return false;
    }
    bool insert(int key) {
        Node **link = &table[slotFor(key, slots())];
        while (*link) {
            if ((*link)->key == key) return false;
            link = &(*link)->next;
        }
        *link = new Node{key, nullptr};              // at the end of the list
        if (++count > maxLoad * slots()) resize(nextPrime(2 * slots()));
        return true;
    }
    bool erase(int key) {
        Node **link = &table[slotFor(key, slots())];
        while (*link && (*link)->key != key) link = &(*link)->next;
        if (!*link) return false;
        Node *gone = *link;
        *link = gone->next;
        delete gone;
        count--;
        return true;
    }
    void print() const {
        for (int i = 0; i < slots(); i++) {
            std::cout << "  " << i << ":";
            for (Node *n = table[i]; n; n = n->next) std::cout << " " << n->key;
            std::cout << "\n";
        }
    }
};
