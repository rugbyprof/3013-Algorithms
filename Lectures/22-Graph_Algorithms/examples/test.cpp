// Random graphs, checked against slower methods that are easy to trust.
#include <iostream>
#include <random>
#include "graph.hpp"
using namespace std;

mt19937 rng(3013);

// Try every edge n times. Slow, simple, and right.
vector<long long> bellmanFord(const Graph &g, int start) {
    vector<long long> dist(g.size(), FAR);
    dist[start] = 0;
    for (size_t round = 0; round < g.size(); round++)
        for (auto &list : g) for (const Edge &e : list)
            if (dist[e.from] != FAR) dist[e.to] = min(dist[e.to], dist[e.from] + e.weight);
    return dist;
}
void recursive(const Graph &g, int v, vector<bool> &visited, vector<int> &order) {
    visited[v] = true;
    order.push_back(v);
    for (const Edge &e : g[v]) if (!visited[e.to]) recursive(g, e.to, visited, order);
}
// The cheapest of all sets of n - 1 edges that connect everything, or FAR.
long long tryEveryTree(int n, const vector<Edge> &edges) {
    long long best = FAR;
    for (int set = 0; set < 1 << edges.size(); set++) {
        UnionFind groups(n);
        long long sum = 0;
        int joined = 0;
        bool cycle = false;
        for (size_t i = 0; i < edges.size() && !cycle; i++)
            if (set >> i & 1) { sum += edges[i].weight; cycle = !groups.join(edges[i].from, edges[i].to); joined++; }
        if (!cycle && joined == n - 1) best = min(best, sum);
    }
    return best;
}
bool fail(const char *what) { cout << what << " is wrong\n"; return false; }

bool checkPaths(const Graph &g, const Paths &p, const vector<long long> &want) {
    if (p.dist != want) return false;
    for (size_t v = 0; v < g.size(); v++) {           // each path must exist, and add up
        vector<int> path = p.to(v);
        if (path.empty()) { if (want[v] != FAR) return false; continue; }
        long long sum = 0;
        for (size_t i = 1; i < path.size(); i++) {
            long long w = FAR;
            for (const Edge &e : g[path[i - 1]]) if (e.to == path[i]) w = min<long long>(w, e.weight);
            if (w == FAR) return false;
            sum += w;
        }
        if (sum != want[v]) return false;
    }
    return true;
}

bool run() {
    for (int round = 0; round < 3000; round++) {
        int n = 2 + rng() % 12;
        Graph g(n), unit(n);                          // directed
        for (int i = rng() % (3 * n); i > 0; i--) {
            int a = rng() % n, b = rng() % n, w = rng() % 10;
            addArrow(g, a, b, w);
            addArrow(unit, a, b, 1);
        }
        if (!checkPaths(unit, bfs(unit, 0), bellmanFord(unit, 0))) return fail("BFS");
        vector<long long> want = bellmanFord(g, 0);
        if (!checkPaths(g, dijkstra(g, 0), want)) return fail("Dijkstra");
        int end = rng() % n;
        // A guess that is never too much: half of the real distance to the end.
        Graph back(n);
        for (auto &list : g) for (const Edge &e : list) addArrow(back, e.to, e.from, e.weight);
        vector<long long> left = bellmanFord(back, end);
        auto guess = [&](int v) { return left[v] == FAR ? 1000000LL : left[v] / 2; };
        if (dijkstra(g, 0, end).dist[end] != want[end] || dijkstra(g, 0, end, guess).dist[end] != want[end]) return fail("A*");

        vector<bool> visited(n);
        vector<int> order;
        recursive(g, 0, visited, order);
        if (dfs(g, 0) != order) return fail("DFS");

        order = topologicalSort(g);
        vector<int> at(n, -1);
        for (size_t i = 0; i < order.size(); i++) at[order[i]] = i;
        bool forward = true, cycle = false;
        for (auto &list : g) for (const Edge &e : list) if (at[e.from] >= 0 && at[e.to] >= 0 && at[e.from] >= at[e.to]) forward = false;
        for (int v = 0; v < n; v++) for (const Edge &e : g[v]) if (bfs(g, e.to).dist[v] != FAR) cycle = true;
        if (!forward || cycle != ((int)order.size() < n)) return fail("topological sort");

        int k = 2 + rng() % 5;
        vector<Edge> edges;
        Graph net(k);
        for (int a = 0; a < k; a++) for (int b = a + 1; b < k; b++) if (rng() % 4) { edges.push_back({a, b, (int)(rng() % 10)}); addEdge(net, a, b, edges.back().weight); }
        if (edges.size() > 12) continue;
        long long best = tryEveryTree(k, edges);
        auto t1 = kruskal(net), t2 = prim(net, rng() % k);
        if (best == FAR ? (int)t1.size() == k - 1 || (int)t2.size() == k - 1 : total(t1) != best || total(t2) != best) return fail("spanning tree");
    }
    return true;
}

int main() {
    if (!run()) return 1;
    cout << "3,000 random graphs, and every answer matched\n";
}
