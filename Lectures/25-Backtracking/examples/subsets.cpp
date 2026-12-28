// Prints every subset. Each letter is either in or out.
#include <iostream>
#include <string>
using namespace std;

int calls = 0;

void subsets(const string &letters, size_t i, string &chosen) {
    calls++;
    if (i == letters.size()) {
        cout << "  {" << chosen << "}\n";
        return;
    }
    chosen.push_back(letters[i]);      // choose it
    subsets(letters, i + 1, chosen);   // explore
    chosen.pop_back();                 // undo
    subsets(letters, i + 1, chosen);   // explore without it
}

int main() {
    string chosen;
    subsets("ABC", 0, chosen);
    cout << calls << " calls, and chosen is empty again: " << boolalpha << chosen.empty() << "\n";
}
