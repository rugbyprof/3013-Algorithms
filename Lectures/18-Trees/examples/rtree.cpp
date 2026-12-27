// The R-tree example from the slides. A node holds from 2 to 4 entries.
#include <iostream>
#include <map>
#include <string>
#include "rtree.hpp"
using namespace std;

// Things on a map: left, top, right, bottom.
map<char, Rect> things = {
    {'A', {4, 6, 16, 16}},   {'B', {20, 4, 30, 20}},  {'C', {8, 22, 22, 30}},  {'D', {60, 6, 74, 14}},
    {'E', {80, 10, 94, 22}}, {'F', {30, 36, 44, 46}}, {'G', {36, 50, 52, 60}}, {'H', {62, 34, 70, 46}},
    {'I', {74, 44, 90, 52}}, {'J', {66, 54, 78, 62}}, {'K', {24, 23, 30, 29}}, {'W', {5, 17, 12, 21}},
    {'X', {81, 55, 88, 61}}, {'Y', {52, 26, 58, 32}},
};

int main() {
    RTree t(4, 2);
    auto add = [&](char c) { t.insert(things[c], c - 'A'); };
    for (char c : string("ADFHBEGICJ")) add(c);
    cout << "start       " << t.text() << "\n";

    Rect window = {46, 40, 64, 48};
    long long visited = 0;
    cout << "search      found";
    for (int id : t.search(window, &visited)) cout << " " << char('A' + id);
    cout << ", after looking in " << visited << " nodes\n";

    for (char c : string("XYKW")) {
        add(c);
        cout << "insert " << c << "    " << t.text() << "\n";
    }

    // Taking D out leaves E alone, which isn't enough for a node.
    RTree u(4, 2);
    for (char c : string("ADFHBEGICJ")) u.insert(things[c], c - 'A');
    u.erase(things['D'], 'D' - 'A');
    cout << "remove D from the first tree    " << u.text() << "\n";
}
