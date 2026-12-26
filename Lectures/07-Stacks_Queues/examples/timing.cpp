// Keep n items waiting, then add one and remove one, 100,000 times.
#include <chrono>
#include <cstdio>
#include <list>
#include <queue>
#include <vector>
#include "ring_queue.hpp"
using namespace std;

const int TURNS = 100000;

template <typename Add, typename Remove>
double nsPerTurn(int n, Add add, Remove remove) {
    for (int i = 0; i < n; i++) add(i);
    long long sum = 0;
    auto t = chrono::steady_clock::now();
    for (int i = 0; i < TURNS; i++) { add(i); sum += remove(); }
    double ns = chrono::duration<double, nano>(chrono::steady_clock::now() - t).count();
    volatile long long keep = sum;
    (void)keep;
    return ns / TURNS;
}

int main() {
    printf("%8s %14s %12s %12s %12s\n", "waiting", "shift array", "ring", "list", "std::queue");
    for (int n : {100, 1000, 10000, 100000}) {
        vector<int> v;
        RingQueue<int> r;
        list<int> l;
        queue<int> q;
        double a = nsPerTurn(n, [&](int x) { v.push_back(x); }, [&] { int x = v.front(); v.erase(v.begin()); return x; });
        double b = nsPerTurn(n, [&](int x) { r.enqueue(x); }, [&] { return r.dequeue(); });
        double c = nsPerTurn(n, [&](int x) { l.push_back(x); }, [&] { int x = l.front(); l.pop_front(); return x; });
        double d = nsPerTurn(n, [&](int x) { q.push(x); }, [&] { int x = q.front(); q.pop(); return x; });
        printf("%8d %11.1f ns %9.1f ns %9.1f ns %9.1f ns\n", n, a, b, c, d);
    }
}
