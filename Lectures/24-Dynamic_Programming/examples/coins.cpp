// The fewest coins that add up to an amount.
// This version is recursion that saves its answers. Worksheet 11 asks you for the table version.
#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

const int NONE = 1000000;  // "can't be done," but still safe to add 1 to

int fewest(int amount, const vector<int> &coins, vector<int> &memo) {
    if (amount == 0) return 0;
    if (memo[amount] != -1) return memo[amount];
    int best = NONE;
    for (int coin : coins)
        if (coin <= amount)
            best = min(best, 1 + fewest(amount - coin, coins, memo));
    return memo[amount] = best;
}

// Always takes the biggest coin that fits. The coins have to be listed from smallest to biggest.
int greedy(int amount, const vector<int> &coins) {
    int count = 0;
    for (int i = (int)coins.size() - 1; i >= 0; i--) {
        count += amount / coins[i];
        amount %= coins[i];
    }
    return amount == 0 ? count : NONE;
}

void compare(const vector<int> &coins, int most) {
    vector<int> memo(most + 1, -1);
    cout << "Coins:";
    for (int c : coins) cout << ' ' << c;
    cout << "\n  fewest for 0 to 12:";
    for (int a = 0; a <= 12; a++) cout << ' ' << fewest(a, coins, memo);
    int wrong = 0, first = 0;
    for (int a = 1; a <= most; a++)
        if (greedy(a, coins) != fewest(a, coins, memo)) {
            if (wrong++ == 0) first = a;
        }
    cout << "\n  greedy is wrong for " << wrong << " of the amounts from 1 to " << most;
    if (wrong) cout << ". The first one is " << first << ": " << greedy(first, coins) << " coins, not " << fewest(first, coins, memo);
    cout << "\n";
}

int main() {
    compare({1, 5, 8}, 100);
    compare({1, 6, 10}, 100);
    compare({1, 5, 10, 25}, 100);
}
