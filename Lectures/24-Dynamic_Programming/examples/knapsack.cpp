// The 0/1 knapsack problem: what's the most value you can carry?
#include <algorithm>
#include <iomanip>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Item {
    string name;
    int pounds, dollars;
};

// best[i][w]: the most you can carry with only the first i items, and w pounds of room.
vector<vector<int>> fill(const vector<Item> &items, int room) {
    int n = items.size();
    vector<vector<int>> best(n + 1, vector<int>(room + 1, 0));
    for (int i = 1; i <= n; i++) {
        const Item &item = items[i - 1];
        for (int w = 0; w <= room; w++) {
            best[i][w] = best[i - 1][w];  // skip it
            if (item.pounds <= w)         // or take it, if that's better
                best[i][w] = max(best[i][w], item.dollars + best[i - 1][w - item.pounds]);
        }
    }
    return best;
}

// Walk back up from the last box. If the number changed, that item was taken.
vector<string> taken(const vector<Item> &items, const vector<vector<int>> &best, int room) {
    vector<string> names;
    for (int i = items.size(); i > 0; i--)
        if (best[i][room] != best[i - 1][room]) {
            names.push_back(items[i - 1].name);
            room -= items[i - 1].pounds;
        }
    return names;
}

// Tries every set. Only good for checking the table, and only if there aren't many items.
int tryEverySet(const vector<Item> &items, int room) {
    int most = 0;
    for (int set = 0; set < (1 << items.size()); set++) {
        int pounds = 0, dollars = 0;
        for (size_t i = 0; i < items.size(); i++)
            if (set >> i & 1) pounds += items[i].pounds, dollars += items[i].dollars;
        if (pounds <= room) most = max(most, dollars);
    }
    return most;
}

bool show(const vector<Item> &items, int room) {
    auto best = fill(items, room);
    cout << setw(12) << "pounds";
    for (int w = 0; w <= room; w++) cout << setw(4) << w;
    for (size_t i = 0; i <= items.size(); i++) {
        cout << "\n" << setw(12) << (i ? "+ " + items[i - 1].name : "nothing");
        for (int value : best[i]) cout << setw(4) << value;
    }
    cout << "\nTake:";
    for (const string &name : taken(items, best, room)) cout << ' ' << name;
    cout << ", for $" << best.back()[room] << "\n\n";
    return best.back()[room] == tryEverySet(items, room);
}

int main() {
    bool ok = show({{"watch", 1, 6}, {"camera", 2, 10}, {"laptop", 3, 12}}, 5);
    ok = show({{"book", 1, 3}, {"radio", 2, 4}, {"drone", 3, 8}}, 4) && ok;
    cout << (ok ? "Trying every set gives the same answers.\n" : "The table is wrong!\n");
    return ok ? 0 : 1;
}
