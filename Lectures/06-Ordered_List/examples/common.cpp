// Find who is on both guest lists, in one trip through each.
#include <forward_list>
#include <iostream>
#include <string>
using namespace std;

int main() {
    forward_list<string> monday = {"Abby", "Chuck", "Echo", "Gerald"};
    forward_list<string> friday = {"Chuck", "Donnie", "Gerald", "Raphael"};

    auto a = monday.begin(), b = friday.begin();
    int steps = 0;
    while (a != monday.end() && b != friday.end()) {
        steps++;
        cout << *a << " and " << *b << ": ";
        if (*a < *b) {
            cout << "move a\n";
            ++a;
        } else if (*b < *a) {
            cout << "move b\n";
            ++b;
        } else {
            cout << "both!\n";
            ++a;
            ++b;
        }
    }
    cout << steps << " steps. Checking every pair could take 16.\n";
}
