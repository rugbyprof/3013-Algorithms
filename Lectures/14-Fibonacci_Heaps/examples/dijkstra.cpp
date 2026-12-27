/**
 * dijkstra.cpp - is a Fibonacci heap faster in practice?
 *
 * Runs Dijkstra's shortest path algorithm on the same graphs with a Fibonacci
 * heap (using decreaseKey) and with std::priority_queue (a binary heap, which
 * has no decreaseKey, so we insert a second copy and skip the old one later).
 *
 * Build and run:   make race
 */
#include "fibonacci_heap.hpp"
#include <algorithm>
#include <chrono>
#include <climits>
#include <iomanip>
#include <iostream>
#include <queue>
#include <random>

using namespace std;

struct Edge {
    int to;
    int weight;
};
using Graph = vector<vector<Edge>>;
using Entry = pair<long, int>; // distance, vertex

Graph RandomGraph(int vertices, int edgesPerVertex) {
    mt19937 random(3013);
    Graph graph(vertices);
    for (int v = 0; v < vertices; v++) {
        graph[v].push_back({(v + 1) % vertices, 1000000}); // everything is reachable
        for (int i = 1; i < edgesPerVertex; i++) {
            graph[v].push_back({(int)(random() % vertices), (int)(random() % 1000000) + 1});
        }
    }
    return graph;
}

vector<long> WithFibonacciHeap(const Graph &graph, long &decreases) {
    vector<long> distance(graph.size(), LONG_MAX);
    vector<FibNode<Entry> *> node(graph.size(), nullptr); // null = not in the heap
    FibonacciHeap<Entry> heap;
    distance[0] = 0;
    node[0] = heap.insert({0, 0});
    while (!heap.empty()) {
        int v = heap.extractMin().second;
        node[v] = nullptr;
        for (const Edge &edge : graph[v]) {
            long d = distance[v] + edge.weight;
            if (d < distance[edge.to]) {
                distance[edge.to] = d;
                if (node[edge.to]) {
                    heap.decreaseKey(node[edge.to], {d, edge.to});
                    decreases++;
                } else {
                    node[edge.to] = heap.insert({d, edge.to});
                }
            }
        }
    }
    return distance;
}

vector<long> WithBinaryHeap(const Graph &graph) {
    vector<long> distance(graph.size(), LONG_MAX);
    priority_queue<Entry, vector<Entry>, greater<Entry>> heap;
    distance[0] = 0;
    heap.push({0, 0});
    while (!heap.empty()) {
        auto [d, v] = heap.top();
        heap.pop();
        if (d > distance[v]) {
            continue; // an old copy
        }
        for (const Edge &edge : graph[v]) {
            long next = d + edge.weight;
            if (next < distance[edge.to]) {
                distance[edge.to] = next;
                heap.push({next, edge.to});
            }
        }
    }
    return distance;
}

// The middle time of five runs, in milliseconds.
template <typename F>
double Time(F run) {
    vector<double> times;
    for (int i = 0; i < 5; i++) {
        auto start = chrono::steady_clock::now();
        run();
        chrono::duration<double, milli> elapsed = chrono::steady_clock::now() - start;
        times.push_back(elapsed.count());
    }
    sort(times.begin(), times.end());
    return times[2];
}

void Race(int vertices, int edgesPerVertex) {
    Graph graph = RandomGraph(vertices, edgesPerVertex);
    vector<long> a, b;
    long decreases = 0;
    double binary = Time([&] { a = WithBinaryHeap(graph); });
    double fibonacci = Time([&] { decreases = 0; b = WithFibonacciHeap(graph, decreases); });
    cout << setw(9) << vertices << setw(11) << (long)vertices * edgesPerVertex << setw(12) << decreases
         << fixed << setprecision(1) << setw(12) << binary << setw(12) << fibonacci
         << (a == b ? "" : "   DIFFERENT ANSWERS") << "\n";
}

int main() {
    cout << " vertices      edges   decreases   binary ms    fibon. ms\n";
    Race(100000, 5);
    Race(20000, 100);
    Race(3000, 3000);
}
