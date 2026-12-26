// Why graph traversals need to keep track of where they've been.
//
//   g++ -std=c++17 visited.cpp -o visited && ./visited
#include <iostream>
#include <string>
#include <vector>
using namespace std;

using Graph = vector<vector<int>>;  // graph[v] lists the neighbors of v

void addEdge(Graph &graph, int a, int b) {
    graph[a].push_back(b);
    graph[b].push_back(a);
}

// Fine on a tree, if each vertex lists only its children. On a graph with a
// cycle it never stops, so this version gives up after `limit` calls.
void visitUnsafe(const Graph &graph, int v, string &order, size_t limit) {
    if (order.size() == limit) return;
    order += char('A' + v);
    for (int u : graph[v])
        visitUnsafe(graph, u, order, limit);
}

void visit(const Graph &graph, int v, vector<bool> &visited, string &order) {
    visited[v] = true;
    order += char('A' + v);
    for (int u : graph[v])
        if (!visited[u])
            visit(graph, u, visited, order);
}

// Count the calls made without a visited set on a chain of "diamonds".
long long countCalls(const Graph &graph, int v) {
    long long calls = 1;
    for (int u : graph[v]) calls += countCalls(graph, u);
    return calls;
}

Graph diamonds(int count) {
    Graph graph(3 * count + 1);
    for (int i = 0; i < count; i++) {
        int top = 3 * i;
        graph[top] = {top + 1, top + 2};
        graph[top + 1] = {top + 3};
        graph[top + 2] = {top + 3};
    }
    return graph;
}

int main() {
    // The graph from the slides: AB AD BC BE CE DE EF
    enum { A, B, C, D, E, F };
    Graph graph(6);
    addEdge(graph, A, B);
    addEdge(graph, A, D);
    addEdge(graph, B, C);
    addEdge(graph, B, E);
    addEdge(graph, C, E);
    addEdge(graph, D, E);
    addEdge(graph, E, F);

    size_t sum = 0;
    for (const auto &neighbors : graph) sum += neighbors.size();
    cout << "Sum of the degrees:   " << sum << "\n";

    string order;
    visitUnsafe(graph, A, order, 12);
    cout << "Without visited:      " << order << "... (stopped after 12 calls)\n";

    order.clear();
    vector<bool> visited(graph.size());
    visit(graph, A, visited, order);
    cout << "With visited, from A: " << order << "\n";

    order.clear();
    visited.assign(graph.size(), false);
    visit(graph, F, visited, order);
    cout << "With visited, from F: " << order << "\n\n";

    cout << "No cycles, but no visited set either:\n";
    for (int n : {1, 2, 3, 10, 20})
        cout << "  " << n << " diamonds, " << 3 * n + 1 << " vertices: "
             << countCalls(diamonds(n), 0) << " calls\n";
}
