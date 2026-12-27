// Time the same jobs with an array (vector) and a doubly linked list (list).
// Each time is the best of three runs, in milliseconds.
#include <algorithm>
#include <chrono>
#include <functional>
#include <iomanip>
#include <iostream>
#include <iterator>
#include <list>
#include <random>
#include <vector>
using namespace std;

volatile long sink;                    // stops the compiler deleting our work

double best(function<void()> work) {
    double fastest = 1e18;
    for (int run = 0; run < 3; run++) {
        auto start = chrono::steady_clock::now();
        work();
        chrono::duration<double, milli> t = chrono::steady_clock::now() - start;
        fastest = min(fastest, t.count());
    }
    return fastest;
}

void report(const string &job, double array, double linked) {
    cout << left << setw(44) << job << right << setw(10) << array << setw(10) << linked << "\n";
}

// Keep the collection sorted: walk to the right place, then insert.
template <typename Collection>
void insertSorted(const vector<int> &values) {
    Collection c;
    for (int v : values) {
        auto it = c.begin();
        while (it != c.end() && *it < v) ++it;
        c.insert(it, v);
    }
    sink = c.size();
}

int main() {
    mt19937 random(3013);
    cout << fixed << setprecision(2);
    cout << left << setw(44) << "milliseconds" << right << setw(10) << "array" << setw(10) << "list" << "\n";

    const int MANY = 1'000'000;
    report("Add 1,000,000 at the back",
        best([&] { vector<int> v; for (int i = 0; i < MANY; i++) v.push_back(i); sink = v.back(); }),
        best([&] { list<int> l; for (int i = 0; i < MANY; i++) l.push_back(i); sink = l.back(); }));

    const int SOME = 50'000;
    report("Add 50,000 at the front",
        best([&] { vector<int> v; for (int i = 0; i < SOME; i++) v.insert(v.begin(), i); sink = v[0]; }),
        best([&] { list<int> l; for (int i = 0; i < SOME; i++) l.push_front(i); sink = l.front(); }));

    vector<int> v(SOME, 1);
    list<int> l(SOME, 1);
    vector<int> where(1000);
    for (int &w : where) w = random() % SOME;
    report("Read 1,000 random positions out of 50,000",
        best([&] { long t = 0; for (int w : where) t += v[w]; sink = t; }),
        best([&] { long t = 0; for (int w : where) t += *next(l.begin(), w); sink = t; }));

    vector<int> values(10'000);
    for (int &x : values) x = random();
    report("Insert 10,000 in sorted order",
        best([&] { insertSorted<vector<int>>(values); }),
        best([&] { insertSorted<list<int>>(values); }));
}
