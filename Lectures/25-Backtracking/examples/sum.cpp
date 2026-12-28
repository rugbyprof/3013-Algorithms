// Which of these numbers add up to the target? Use each one at most once.
#include <iostream>
#include <vector>
using namespace std;

int calls = 0;

bool find(const vector<int> &numbers, size_t i, int left, vector<int> &chosen, bool stopEarly) {
    calls++;
    if (left == 0) return true;                         // found it
    if (stopEarly && left < 0) return false;            // too much already
    if (i == numbers.size()) return false;              // nothing left to try

    chosen.push_back(numbers[i]);
    if (find(numbers, i + 1, left - numbers[i], chosen, stopEarly)) return true;
    chosen.pop_back();
    return find(numbers, i + 1, left, chosen, stopEarly);
}

void show(const vector<int> &numbers, int target) {
    cout << "Target " << target << ":";
    for (bool stopEarly : {false, true}) {
        vector<int> chosen;
        calls = 0;
        bool found = find(numbers, 0, target, chosen, stopEarly);
        if (!stopEarly) {
            if (!found) cout << " no answer";
            for (int n : chosen) cout << ' ' << n;
        }
        cout << (stopEarly ? ", stopping early " : ", ") << calls << " calls";
    }
    cout << "\n";
}

int main() {
    show({5, 4, 3}, 7);
    show({6, 5, 3, 2}, 8);
    vector<int> big;
    for (int i = 0; i < 24; i++) big.push_back(20 + 2 * i);
    show(big, 101);  // every number is even, so there's no way to get 101
}
