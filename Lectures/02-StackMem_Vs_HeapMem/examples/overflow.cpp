// Recursion with no base case. Every call adds a frame until the stack is full.
// This program is SUPPOSED to crash.
#include <iostream>
using namespace std;

void dive(int depth) {
    volatile char buffer[1024];        // make each frame a little over 1 KB
    buffer[0] = 'x';
    if (depth % 1000 == 0)
        cout << "depth " << depth << endl;   // endl, so it prints before the crash
    dive(depth + 1);
    buffer[1] = 'y';                   // work after the call, so it isn't a tail call
}

int main() {
    dive(1);
}
