// The insertion example from the slides, then a few removals.
#include "rb_tree.hpp"
using namespace std;

int main() {
    RBTree t;
    for (int k : {7, 3, 18, 10, 22, 8, 11, 26}) t.insert(k);
    cout << "Start: " << t.text() << "\n";
    t.explain(&cout);
    auto insert = [&](int k) { cout << "Insert " << k << "\n"; t.insert(k); cout << "  " << t.text() << "\n"; t.check(); };
    auto erase = [&](int k) { cout << "Remove " << k << "\n"; t.erase(k); cout << "  " << t.text() << "\n"; t.check(); };
    insert(15);
    insert(9);
    erase(9);
    erase(3);
    erase(18);
    erase(22);
}
