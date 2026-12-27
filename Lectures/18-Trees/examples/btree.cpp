// The B-tree example from the slides: at most 4 children, so at most 3 keys in a node.
#include "btree.hpp"
using namespace std;

int main() {
    BTree t(4);
    for (int key = 10; key <= 100; key += 10) {
        t.insert(key);
        cout << "insert " << key << "\n" << t.levels() << "\n";
    }
    for (int key : {70, 50, 10, 40}) {
        t.erase(key);
        cout << "remove " << key << "\n" << t.levels() << "\n";
    }
}
