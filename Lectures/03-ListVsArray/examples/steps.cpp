// Insert and remove in an array and in a linked list, one step at a time.
// These are the same examples as the slides.
#include <iostream>
using namespace std;

// ---------------------------------------------------------------- Array

const int CAPACITY = 6;

void print(const int a[], int size) {
    for (int i = 0; i < size; i++) cout << a[i] << " ";
    cout << "\n";
}

// Put value at index i. There must be room. Returns the number of shifts.
int insertAt(int a[], int &size, int i, int value) {
    int shifts = 0;
    for (int j = size; j > i; j--) {   // start at the END
        a[j] = a[j - 1];
        shifts++;
    }
    a[i] = value;
    size++;
    return shifts;
}

// Remove the item at index i. Returns the number of shifts.
int removeAt(int a[], int &size, int i) {
    int shifts = 0;
    for (int j = i; j < size - 1; j++) {   // start at the GAP
        a[j] = a[j + 1];
        shifts++;
    }
    size--;
    return shifts;
}

// ---------------------------------------------------------- Linked list

struct Node {
    int data;
    Node *next;
};

void print(const Node *p) {
    for (; p; p = p->next) cout << p->data << " -> ";
    cout << "null\n";
}

// Put value right after prev.
void insertAfter(Node *prev, int value) {
    Node *n = new Node{value, nullptr};
    n->next = prev->next;              // 1. hook up the new node first
    prev->next = n;                    // 2. then change the old link
}

// Remove the node right after prev. There must be one.
void removeAfter(Node *prev) {
    Node *old = prev->next;            // 1. remember it
    prev->next = old->next;            // 2. go around it
    delete old;                        // 3. now it's safe to delete
}

void pushFront(Node *&head, int value) {
    head = new Node{value, head};
}

int main() {
    int a[CAPACITY] = {5, 8, 2, 9, 4};
    int size = 5;
    cout << "Array\n  start             ";
    print(a, size);
    int shifts = insertAt(a, size, 1, 7);
    cout << "  insert 7 at 1     ";
    print(a, size);
    cout << "                    " << shifts << " shifts\n";

    int b[CAPACITY] = {5, 8, 2, 9, 4};
    size = 5;
    shifts = removeAt(b, size, 1);
    cout << "  or remove the 8   ";
    print(b, size);
    cout << "                    " << shifts << " shifts\n";

    Node *head = nullptr;
    for (int value : {9, 2, 8, 5}) pushFront(head, value);
    cout << "Linked list\n  start             ";
    print(head);
    insertAfter(head, 7);
    cout << "  insert 7 after 5  ";
    print(head);
    removeAfter(head);
    cout << "  remove it again   ";
    print(head);
    removeAfter(head);
    cout << "  remove the 8      ";
    print(head);

    while (head) {
        Node *old = head;
        head = head->next;
        delete old;
    }
}
