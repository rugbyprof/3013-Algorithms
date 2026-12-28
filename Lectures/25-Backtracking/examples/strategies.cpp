// The knapsack problem from lesson 24, solved four ways.
#include <algorithm>
#include <chrono>
#include <iomanip>
#include <iostream>
#include <vector>
using namespace std;

struct Item { int pounds, dollars; };

long long steps;

// Brute force: look at every set.
int bruteForce(const vector<Item> &items, size_t i, int room, int dollars) {
    if (i == items.size()) {
        steps++;
        return room >= 0 ? dollars : 0;
    }
    return max(bruteForce(items, i + 1, room - items[i].pounds, dollars + items[i].dollars),
               bruteForce(items, i + 1, room, dollars));
}

// Greedy: take the most dollars per pound that still fits. The items are sorted that way.
int greedy(const vector<Item> &items, int room) {
    int dollars = 0;
    for (const Item &item : items) {
        steps++;
        if (item.pounds <= room) room -= item.pounds, dollars += item.dollars;
    }
    return dollars;
}

// Dynamic programming: fill in a table.
int table(const vector<Item> &items, int room) {
    vector<vector<int>> best(items.size() + 1, vector<int>(room + 1, 0));
    for (size_t i = 1; i <= items.size(); i++)
        for (int w = 0; w <= room; w++) {
            const Item &item = items[i - 1];
            steps++;
            best[i][w] = best[i - 1][w];
            if (item.pounds <= w) best[i][w] = max(best[i][w], item.dollars + best[i - 1][w - item.pounds]);
        }
    return best.back()[room];
}

// The most we could still add, if we were allowed to cut up the last item.
double hope(const vector<Item> &items, size_t i, int room) {
    double most = 0;
    for (; i < items.size() && room > 0; i++) {
        int take = min(room, items[i].pounds);
        most += (double)items[i].dollars * take / items[i].pounds;
        room -= take;
    }
    return most;
}

// Backtracking: give up on a set when it can't fit, or can't beat the best one so far.
void backtrack(const vector<Item> &items, size_t i, int room, int dollars, int &best) {
    steps++;
    best = max(best, dollars);
    if (i == items.size() || dollars + hope(items, i, room) <= best) return;
    if (items[i].pounds <= room)
        backtrack(items, i + 1, room - items[i].pounds, dollars + items[i].dollars, best);
    backtrack(items, i + 1, room, dollars, best);
}

template <class F>
int run(const char *name, F solve) {
    steps = 0;
    auto start = chrono::steady_clock::now();
    int answer = solve();
    chrono::duration<double, milli> time = chrono::steady_clock::now() - start;
    cout << "  " << left << setw(21) << name << right << "$" << setw(4) << answer << setw(14) << steps
         << " steps" << setw(12) << fixed << setprecision(3) << time.count() << " ms\n";
    return answer;
}

bool compare(vector<Item> items, int room) {
    sort(items.begin(), items.end(), [](const Item &a, const Item &b) { return a.dollars * b.pounds > b.dollars * a.pounds; });
    cout << items.size() << " things, and room for " << room << " pounds\n";
    int all = run("Brute force", [&] { return bruteForce(items, 0, room, 0); });
    run("Greedy", [&] { return greedy(items, room); });
    int dp = run("Dynamic programming", [&] { return table(items, room); });
    int back = run("Backtracking", [&] { int best = 0; backtrack(items, 0, room, 0, best); return best; });
    return all == dp && all == back;
}

int main() {
    bool ok = compare({{1, 6}, {2, 10}, {3, 12}}, 5);
    unsigned seed = 3013;   // our own random numbers, so everyone gets the same ones
    auto next = [&](int low, int high) { seed = seed * 1103515245u + 12345u; return low + (int)(seed / 65536 % (high - low + 1)); };
    vector<Item> items;
    for (int i = 0; i < 28; i++) {
        int pounds = next(5, 40);
        items.push_back({pounds, pounds * 3 + next(10, 20)});
    }
    ok = compare(items, 200) && ok;
    cout << (ok ? "All but greedy agree.\n" : "Something is wrong!\n");
    return ok ? 0 : 1;
}
