// The algorithms from this lecture. Vertices are numbered from 0.
#pragma once
#include <algorithm>
#include <functional>
#include <limits>
#include <numeric>
#include <queue>
#include <stack>
#include <utility>
#include <vector>

struct Edge { int from, to, weight; };
using Graph = std::vector<std::vector<Edge>>;        // graph[v] lists the edges that leave v

const int NONE = -1;
const long long FAR = std::numeric_limits<long long>::max();

inline void addArrow(Graph &g, int a, int b, int weight = 1) { g[a].push_back({a, b, weight}); }
// An undirected edge is stored twice, once for each end.
inline void addEdge(Graph &g, int a, int b, int weight = 1) { addArrow(g, a, b, weight); addArrow(g, b, a, weight); }

// What a search from one start vertex finds out.
struct Paths {
    std::vector<long long> dist;                     // FAR if it can't be reached
    std::vector<int> prev;                           // the vertex before it on the way, or NONE
    std::vector<int> order;                          // the vertices, in the order they were visited
    explicit Paths(size_t n) : dist(n, FAR), prev(n, NONE) {}

    // Follow prev backward from the end, then turn it around.
    std::vector<int> to(int end) const {
        std::vector<int> path;
        if (dist[end] == FAR) return path;
        for (int v = end; v != NONE; v = prev[v]) path.push_back(v);
        std::reverse(path.begin(), path.end());
        return path;
    }
};

// Breadth-first search. dist is the number of edges, and weights are ignored.
inline Paths bfs(const Graph &g, int start) {
    Paths p(g.size());
    std::queue<int> q;
    p.dist[start] = 0;
    q.push(start);
    while (!q.empty()) {
        int v = q.front();
        q.pop();
        p.order.push_back(v);
        for (const Edge &e : g[v])
            if (p.dist[e.to] == FAR) {               // not seen yet
                p.dist[e.to] = p.dist[v] + 1;        // mark it now, not when it comes out
                p.prev[e.to] = v;
                q.push(e.to);
            }
    }
    return p;
}

// Depth-first search with a stack. It visits in the same order as the recursive version.
inline std::vector<int> dfs(const Graph &g, int start) {
    std::vector<int> order;
    std::vector<bool> visited(g.size());
    std::stack<int> s;
    s.push(start);
    while (!s.empty()) {
        int v = s.top();
        s.pop();
        if (visited[v]) continue;                    // it can be on the stack more than once
        visited[v] = true;
        order.push_back(v);
        for (auto e = g[v].rbegin(); e != g[v].rend(); ++e)     // backward, so the first one ends up on top
            if (!visited[e->to]) s.push(e->to);
    }
    return order;
}

// An order in which every arrow points forward. If there's a cycle, some vertices are left out.
inline std::vector<int> topologicalSort(const Graph &g) {
    std::vector<int> waiting(g.size()), order;       // waiting[v]: arrows into v from vertices not done yet
    for (auto &edges : g) for (const Edge &e : edges) waiting[e.to]++;
    std::queue<int> ready;
    for (size_t v = 0; v < g.size(); v++) if (!waiting[v]) ready.push(v);
    while (!ready.empty()) {
        int v = ready.front();
        ready.pop();
        order.push_back(v);
        for (const Edge &e : g[v]) if (--waiting[e.to] == 0) ready.push(e.to);
    }
    return order;
}

// Keeps track of groups. Each group is a tree of parents, and its root is the group's name.
class UnionFind {
    std::vector<int> parent, size;

public:
    explicit UnionFind(int n) : parent(n), size(n, 1) { std::iota(parent.begin(), parent.end(), 0); }
    int find(int v) {
        while (parent[v] != v) v = parent[v] = parent[parent[v]];      // skip a level on the way up
        return v;
    }
    // Join two groups. Returns false if they were already the same one.
    bool join(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (size[a] < size[b]) std::swap(a, b);
        parent[b] = a;                               // the smaller tree goes under the larger one
        size[a] += size[b];
        return true;
    }
};

// Minimum spanning tree, or a tree for each piece if the graph isn't connected.
inline std::vector<Edge> kruskal(const Graph &g) {
    std::vector<Edge> edges, tree;
    for (auto &list : g) for (const Edge &e : list) if (e.from < e.to) edges.push_back(e);
    std::stable_sort(edges.begin(), edges.end(), [](const Edge &a, const Edge &b) { return a.weight < b.weight; });
    UnionFind groups(g.size());
    for (const Edge &e : edges) if (groups.join(e.from, e.to)) tree.push_back(e);
    return tree;
}

// Minimum spanning tree of the piece that has start in it.
inline std::vector<Edge> prim(const Graph &g, int start) {
    auto heavier = [](const Edge &a, const Edge &b) { return a.weight > b.weight; };
    std::priority_queue<Edge, std::vector<Edge>, decltype(heavier)> q(heavier);
    std::vector<bool> inTree(g.size());
    std::vector<Edge> tree;
    auto add = [&](int v) {
        inTree[v] = true;
        for (const Edge &e : g[v]) if (!inTree[e.to]) q.push(e);
    };
    add(start);
    while (!q.empty()) {
        Edge e = q.top();
        q.pop();
        if (inTree[e.to]) continue;                  // both ends are in the tree by now
        tree.push_back(e);
        add(e.to);
    }
    return tree;
}

inline long long total(const std::vector<Edge> &edges) {
    long long sum = 0;
    for (const Edge &e : edges) sum += e.weight;
    return sum;
}

// Shortest paths. No weight can be negative.
// With an end, it stops when it gets there. guess(v) must never be more than the real distance
// from v to the end, and must not drop by more than an edge's weight along that edge. That's A*.
inline Paths dijkstra(const Graph &g, int start, int end = NONE, const std::function<long long(int)> &guess = nullptr) {
    using Item = std::pair<long long, int>;          // distance so far (plus the guess), and the vertex
    std::priority_queue<Item, std::vector<Item>, std::greater<Item>> q;
    Paths p(g.size());
    std::vector<bool> done(g.size());
    p.dist[start] = 0;
    q.push({0, start});
    while (!q.empty()) {
        int v = q.top().second;
        q.pop();
        if (done[v]) continue;                       // an old entry: we found a shorter way
        done[v] = true;
        p.order.push_back(v);
        if (v == end) break;
        for (const Edge &e : g[v]) {
            long long d = p.dist[v] + e.weight;
            if (d < p.dist[e.to]) {
                p.dist[e.to] = d;
                p.prev[e.to] = v;
                q.push({d + (guess ? guess(e.to) : 0), e.to});
            }
        }
    }
    return p;
}
