// A doubly linked list with a dummy node, used to track recently used items.
// These are the same examples as the second deck.
#include <iostream>
#include <string>
using namespace std;

struct Node {
    string data;
    Node *prev, *next;
};

class DoublyList {
    Node dummy;                        // holds no data, and is never deleted

public:
    DoublyList() { dummy.prev = dummy.next = &dummy; }     // an empty circle
    ~DoublyList() { while (!empty()) remove(first()); }
    DoublyList(const DoublyList &) = delete;               // no copying
    DoublyList &operator=(const DoublyList &) = delete;

    bool empty() const { return dummy.next == &dummy; }
    Node *first() { return dummy.next; }
    Node *last() { return dummy.prev; }

    // Make the node n the one right after w.
    void linkAfter(Node *w, Node *n) {
        n->prev = w;                   // 1 and 2: hook up the new node
        n->next = w->next;
        n->next->prev = n;             // 3: the neighbor on the right
        w->next = n;                   // 4: the neighbor on the left
    }

    void unlink(Node *w) {
        w->prev->next = w->next;
        w->next->prev = w->prev;
    }

    Node *insertAfter(Node *w, const string &value) {
        Node *n = new Node{value, nullptr, nullptr};
        linkAfter(w, n);
        return n;
    }
    Node *pushFront(const string &value) { return insertAfter(&dummy, value); }
    Node *pushBack(const string &value) { return insertAfter(last(), value); }

    void remove(Node *w) {
        unlink(w);
        delete w;
    }

    void moveToFront(Node *w) {        // nothing is copied, made, or deleted
        unlink(w);
        linkAfter(&dummy, w);
    }

    void print(const string &label) const {
        cout << label;
        for (Node *p = dummy.next; p != &dummy; p = p->next) cout << p->data << " ";
        cout << "\n" << string(label.size() - 10, ' ') << "backward: ";
        for (Node *p = dummy.prev; p != &dummy; p = p->prev) cout << p->data << " ";
        cout << "\n";
    }
};

int main() {
    DoublyList numbers;
    numbers.pushBack("3");
    Node *eight = numbers.pushBack("8");
    numbers.pushBack("6");
    numbers.print("start             ");
    numbers.insertAfter(eight, "5");
    numbers.print("insert 5 after 8  ");
    numbers.remove(eight);
    numbers.print("remove the 8      ");

    DoublyList recent;                 // the most recently used is first
    recent.pushBack("mail");
    recent.pushBack("maps");
    Node *news = recent.pushBack("news");
    recent.pushBack("chat");
    cout << "\n";
    recent.print("recent apps       ");
    recent.moveToFront(news);
    recent.print("open news         ");
    recent.remove(recent.last());      // out of room: drop the oldest
    recent.pushFront("chess");
    recent.print("open chess        ");
}
