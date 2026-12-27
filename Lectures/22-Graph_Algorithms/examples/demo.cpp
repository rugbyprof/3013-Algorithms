// Every example from the slides.
#include <iostream>
#include <string>
#include "graph.hpp"
using namespace std;

void show(const string &what, const vector<int> &vertices, const vector<string> &names) {
    cout << what;
    for (int v : vertices) cout << " " << names[v];
    cout << "\n";
}

int main() {
    vector<string> letters = {"A", "B", "C", "D", "E", "F", "G"};
    Graph g(6);
    for (auto [a, b] : {pair(0, 1), pair(0, 3), pair(1, 2), pair(1, 4), pair(2, 4), pair(3, 4), pair(4, 5)}) addEdge(g, a, b);
    Paths p = bfs(g, 0);
    show("BFS from A:   ", p.order, letters);
    show("DFS from A:   ", dfs(g, 0), letters);
    show("Fewest edges: ", p.to(5), letters);

    vector<string> clothes = {"pants", "shirt", "socks", "belt", "tie", "shoes", "jacket"};
    Graph dress(7);
    for (auto [a, b] : {pair(0, 3), pair(0, 5), pair(1, 4), pair(2, 5), pair(3, 6), pair(4, 6)}) addArrow(dress, a, b);
    show("Get dressed:  ", topologicalSort(dress), clothes);

    Graph net(7);
    for (Edge e : {Edge{0, 1, 7}, {0, 3, 5}, {1, 2, 8}, {1, 3, 9}, {1, 4, 7}, {2, 4, 5}, {3, 4, 15}, {3, 5, 6}, {4, 5, 8}, {4, 6, 9}, {5, 6, 11}}) addEdge(net, e.from, e.to, e.weight);
    for (auto [name, tree] : {pair("Kruskal:      ", kruskal(net)), pair("Prim from D:  ", prim(net, 3))}) {
        cout << name;
        for (Edge e : tree) cout << " " << letters[e.from] << letters[e.to] << " " << e.weight << ",";
        cout << " total " << total(tree) << "\n";
    }

    vector<string> names = {"s", "2", "3", "4", "5", "6", "7", "t"};
    Graph roads(8);
    for (Edge e : {Edge{0, 1, 9}, {0, 5, 14}, {0, 6, 15}, {1, 2, 24}, {5, 2, 18}, {5, 4, 30}, {5, 6, 5}, {6, 4, 20}, {6, 7, 44},
                   {2, 4, 2}, {2, 7, 19}, {4, 3, 11}, {4, 7, 16}, {3, 2, 6}, {3, 7, 6}}) addArrow(roads, e.from, e.to, e.weight);
    p = dijkstra(roads, 0);
    show("Dijkstra:     ", p.order, names);
    for (int v = 0; v < 8; v++) cout << "  " << names[v] << ": " << p.dist[v] << ", from " << (p.prev[v] == NONE ? "nowhere" : names[p.prev[v]]) << "\n";
    show("Shortest path:", p.to(7), names);

    Graph bad(3);                                     // A to C is really 5 - 4 = 1
    addArrow(bad, 0, 1, 5); addArrow(bad, 0, 2, 2); addArrow(bad, 1, 2, -4);
    cout << "With a negative weight, Dijkstra says A to C is ";
    // C was finished at 2. The better path turned up too late to help anything after C.
    Graph worse = bad;
    worse.resize(4);
    addArrow(worse, 2, 3, 10);
    p = dijkstra(worse, 0);
    cout << p.dist[2] << ", but A to D is " << p.dist[3] << ". It should be 11.\n";
}
