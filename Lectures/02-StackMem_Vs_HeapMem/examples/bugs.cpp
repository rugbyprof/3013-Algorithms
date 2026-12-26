// Five classic memory bugs. Pick one:  ./bugs leak|dangling|after|twice|mismatch
// Built with AddressSanitizer, which reports the mistake and the line it's on.
#include <iostream>
#include <string>
using namespace std;

int *makeLocal() {
    int x = 42;
    int *p = &x;
    return p;                          // BUG: x is gone once we return
}

void leak() {
    int *p = new int[1000];
    p[0] = 1;
    cout << p[0] << "\n";
}                                      // BUG: p is gone, the array isn't

void dangling() {
    int *p = makeLocal();
    cout << *p << "\n";
}

void useAfterDelete() {
    int *p = new int(42);
    delete p;
    cout << *p << "\n";                // BUG: that memory isn't ours any more
}

void deleteTwice() {
    int *p = new int(42);
    int *q = p;                        // two pointers, one int
    delete p;
    delete q;                          // BUG: already deleted
}

void mismatch() {
    double *list = new double[3];
    list[0] = 1.2;
    cout << list[0] << "\n";
    delete list;                       // BUG: new[] needs delete[]
}

int main(int argc, char *argv[]) {
    string which = argc > 1 ? argv[1] : "";
    if (which == "leak") leak();
    else if (which == "dangling") dangling();
    else if (which == "after") useAfterDelete();
    else if (which == "twice") deleteTwice();
    else if (which == "mismatch") mismatch();
    else cout << "usage: ./bugs leak|dangling|after|twice|mismatch\n";
}
