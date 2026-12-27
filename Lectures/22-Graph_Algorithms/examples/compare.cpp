// How much work does each algorithm do on bigger graphs?
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <random>
#include "graph.hpp"
using namespace std;

template <typename F>
double ms(F run) {
    double best = 1e18;
    for (int i = 0; i < 3; i++) {
        auto start = chrono::steady_clock::now();
        run();
        best = min(best, chrono::duration<double, milli>(chrono::steady_clock::now() - start).count());
    }
    return best;
}

// The version without a heap: look through every vertex to find the closest one.
vector<long long> dijkstraScan(const Graph &g, int start) {
    vector<long long> dist(g.size(), FAR);
    vector<bool> done(g.size());
    dist[start] = 0;
    while (true) {
        int v = NONE;
        for (size_t u = 0; u < g.size(); u++) if (!done[u] && dist[u] != FAR && (v == NONE || dist[u] < dist[v])) v = u;
        if (v == NONE) return dist;
        done[v] = true;
        for (const Edge &e : g[v]) dist[e.to] = min(dist[e.to], dist[v] + e.weight);
    }
}

int main() {
    mt19937 rng(3013);
    auto randomGraph = [&](int n, long long edges) {
        Graph g(n);
        for (int v = 1; v < n; v++) addEdge(g, v, rng() % v, 1 + rng() % 1000);      // so that it's connected
        for (long long i = n - 1; i < edges; i++) addEdge(g, rng() % n, rng() % n, 1 + rng() % 1000);
        return g;
    };
    puts("Dijkstra, with a heap and without one");
    for (auto [n, m] : {pair(20000, 60000LL), pair(5000, 5000000LL)}) {
        Graph g = randomGraph(n, m);
        bool same = dijkstra(g, 0).dist == dijkstraScan(g, 0);
        printf("  %6d vertices, %8lld edges: heap %7.1f ms, no heap %7.1f ms%s\n", n, m, ms([&] { dijkstra(g, 0); }), ms([&] { dijkstraScan(g, 0); }), same ? "" : "  DIFFERENT");
    }

    puts("Minimum spanning trees");
    for (auto [n, m] : {pair(200000, 600000LL), pair(5000, 5000000LL)}) {
        Graph g = randomGraph(n, m);
        bool same = total(kruskal(g)) == total(prim(g, 0));
        printf("  %6d vertices, %8lld edges: Kruskal %7.1f ms, Prim %7.1f ms%s\n", n, m, ms([&] { kruskal(g); }), ms([&] { prim(g, 0); }), same ? "" : "  DIFFERENT");
    }

    // A 1,000 by 1,000 map with random costs from 1 to 3, from the middle to a point 300 to the right.
    const int side = 1000;
    Graph map(side * side);
    for (int r = 0; r < side; r++) for (int c = 0; c < side; c++) {
        if (c + 1 < side) addEdge(map, r * side + c, r * side + c + 1, 1 + rng() % 3);
        if (r + 1 < side) addEdge(map, r * side + c, (r + 1) * side + c, 1 + rng() % 3);
    }
    int start = 500 * side + 350, end = 500 * side + 650;
    auto guess = [&](int v) { return (long long)abs(v / side - end / side) + abs(v % side - end % side); };
    Paths all = dijkstra(map, start), stop = dijkstra(map, start, end), star = dijkstra(map, start, end, guess);
    puts("One path on a map with a million vertices");
    printf("  Dijkstra, all vertices:      %7zu visited, distance %lld\n", all.order.size(), all.dist[end]);
    printf("  Dijkstra, stop at the end:   %7zu visited, distance %lld\n", stop.order.size(), stop.dist[end]);
    printf("  A*, stop at the end:         %7zu visited, distance %lld\n", star.order.size(), star.dist[end]);
}
