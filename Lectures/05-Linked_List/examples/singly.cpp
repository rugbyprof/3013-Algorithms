// A singly linked list class: find, remove, reverse, and safe copying.
// These are the same examples as the first deck.
#include <iostream>
#include <utility>
using namespace std;

class SinglyList {
    struct Node {
        int data;
        Node *next;
    };
    Node *head = nullptr;

public:
    SinglyList() = default;

    // The rule of three: a class that owns memory needs all three of these.
    ~SinglyList() {
        while (head) popFront();
    }

    SinglyList(const SinglyList &other) {          // deep copy
        Node **link = &head;                       // the pointer to fill in next
        for (Node *p = other.head; p; p = p->next) {
            *link = new Node{p->data, nullptr};
            link = &(*link)->next;
        }
    }

    SinglyList &operator=(SinglyList other) {      // other is already a copy
        swap(head, other.head);                    // take its nodes, give it ours
        return *this;
    }                                              // our old nodes are deleted here

    void pushFront(int value) {
        head = new Node{value, head};
    }

    void popFront() {                              // the list can't be empty
        Node *old = head;
        head = old->next;
        delete old;
    }

    bool contains(int value) const {
        for (Node *p = head; p; p = p->next)
            if (p->data == value) return true;
        return false;
    }

    // Remove the first node holding value. Returns false if there isn't one.
    bool remove(int value) {
        Node *prev = nullptr, *p = head;
        while (p && p->data != value) {
            prev = p;
            p = p->next;
        }
        if (!p) return false;                      // we fell off the end
        if (prev) prev->next = p->next;
        else head = p->next;                       // it was the first node
        delete p;
        return true;
    }

    void reverse() {
        Node *prev = nullptr, *p = head;
        while (p) {
            Node *after = p->next;                 // 1. save the rest
            p->next = prev;                        // 2. turn this link around
            prev = p;                              // 3. move both along
            p = after;
        }
        head = prev;
    }

    void print() const {
        for (Node *p = head; p; p = p->next) cout << p->data << " -> ";
        cout << "null\n";
    }
};

int main() {
    SinglyList list;
    for (int value : {6, 5, 8, 3}) list.pushFront(value);
    cout << "start       "; list.print();

    cout << "contains 5? " << (list.contains(5) ? "yes" : "no") << "\n";
    list.remove(5);
    cout << "remove 5    "; list.print();
    cout << "remove 9?   " << (list.remove(9) ? "yes" : "not found") << "\n";
    list.remove(3);
    cout << "remove 3    "; list.print();

    list.pushFront(3);
    list.reverse();
    cout << "reversed    "; list.print();

    SinglyList copy = list;
    copy.remove(8);
    cout << "copy        "; copy.print();
    cout << "original    "; list.print();
    list = copy;
    cout << "assigned    "; list.print();
}
