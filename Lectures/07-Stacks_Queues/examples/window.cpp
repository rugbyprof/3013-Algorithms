// The largest item in every window of k items, two ways.
#include <algorithm>
#include <chrono>
#include <deque>
#include <iostream>
#include <random>
#include <vector>
using namespace std;

vector<int> lookAtAll(const vector<int> &a, int k) {
    vector<int> out;
    for (int i = 0; i + k <= (int)a.size(); i++)
        out.push_back(*max_element(a.begin() + i, a.begin() + i + k));
    return out;
}

vector<int> withDeque(const vector<int> &a, int k) {
    vector<int> out;
    deque<int> d;                                        // positions, largest item first
    for (int i = 0; i < (int)a.size(); i++) {
        while (!d.empty() && a[d.back()] <= a[i]) d.pop_back();   // can't be the largest now
        d.push_back(i);
        if (d.front() == i - k) d.pop_front();                    // it left the window
        if (i >= k - 1) out.push_back(a[d.front()]);
    }
    return out;
}

int main() {
    for (int x : withDeque({4, 2, 7, 3, 5, 1, 6}, 3)) cout << x << " ";
    cout << "\n";

    mt19937 rng(3013);
    for (int t = 0; t < 2000; t++) {                     // do both ways agree?
        vector<int> a(1 + rng() % 30);
        for (int &x : a) x = rng() % 10;
        int k = 1 + rng() % a.size();
        if (lookAtAll(a, k) != withDeque(a, k)) { cout << "They disagree!\n"; return 1; }
    }
    cout << "Both ways agree on 2,000 random tests\n";

    vector<int> a(1000000);
    for (int &x : a) x = rng();
    for (int k : {10, 100, 1000}) {
        auto time = [&](auto f) {
            auto t = chrono::steady_clock::now();
            volatile int keep = f(a, k).back();
            (void)keep;
            return chrono::duration<double, milli>(chrono::steady_clock::now() - t).count();
        };
        cout << "n = 1,000,000, k = " << k << ": look at all " << time(lookAtAll) << " ms, deque " << time(withDeque) << " ms\n";
    }
}
