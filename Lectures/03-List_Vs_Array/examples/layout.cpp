// Where do the items go? Print the address of each item in an array and a list.
// The addresses change from run to run. Look at the gaps between them.
#include <cstdint>
#include <iostream>
using namespace std;

template <typename T>
struct Node {                          // singly linked
    T data;
    Node *next;
};

template <typename T>
struct DNode {                         // doubly linked
    T data;
    DNode *prev, *next;
};

struct Student { char record[100]; };

// How far apart two addresses are, in bytes.
long gap(const void *from, const void *to) {
    return (long)((intptr_t)to - (intptr_t)from);
}

template <typename T>
void sizes(const char *name) {
    cout << name << sizeof(T) << "\t" << sizeof(Node<T>) << "\t" << sizeof(DNode<T>) << "\n";
}

int main() {
    double a[5] = {5, 8, 2, 9, 4};
    cout << "Array of doubles\n";
    for (int i = 0; i < 5; i++)
        cout << "  a[" << i << "] = " << a[i] << "  at " << &a[i]
             << "  start + " << gap(a, &a[i]) << "\n";

    // Build a list of the same items. Other allocations happen in between,
    // as they would in a real program.
    Node<double> *head = nullptr, *tail = nullptr;
    char *other[5];
    for (int i = 0; i < 5; i++) {
        Node<double> *n = new Node<double>{a[i], nullptr};
        if (tail) tail->next = n; else head = n;
        tail = n;
        other[i] = new char[100 * (i + 1)];
    }
    cout << "Linked list of doubles\n";
    for (Node<double> *p = head; p; p = p->next)
        cout << "  " << p->data << "  at " << p << "  head + " << gap(head, p) << "\n";

    cout << "2D array, int g[3][4]\n";
    int g[3][4] = {};
    cout << "  g[1][2] is " << gap(g, &g[1][2]) / (long)sizeof(int) << " ints from the start\n";

    cout << "Bytes per item\n\t\tarray\tsingly\tdoubly\n";
    sizes<double>("  double\t");
    sizes<Student>("  Student\t");

    while (head) {
        Node<double> *old = head;
        head = head->next;
        delete old;
    }
    for (char *c : other) delete[] c;
}
