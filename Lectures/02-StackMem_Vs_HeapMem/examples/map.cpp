// Where do variables live? Print some addresses and see.
// The exact numbers change from run to run. Look at which ones are close together.
#include <iostream>
using namespace std;

int counter = 0;                       // static storage: one copy, whole program

void show(const char *name, const void *address) {
    cout << "  " << name << address << "\n";
}

void inner() {
    int c = 3;
    show("c   (inner)      ", &c);
}

void outer() {
    int b = 2;
    show("b   (outer)      ", &b);
    inner();
}

int main() {
    int a = 1;
    int *p = new int(42);              // p is on the stack, the 42 is on the heap
    int *q = new int(43);

    cout << "Stack\n";
    show("a   (main)       ", &a);
    show("p   (main)       ", &p);     // the address OF p
    outer();

    cout << "Heap\n";
    show("*p               ", p);      // the address IN p
    show("*q               ", q);

    cout << "Static\n";
    show("counter          ", &counter);

    delete p;
    delete q;
}
