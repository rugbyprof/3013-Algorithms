/*****************************************************************************
*
*  P03 starter: StreetMap.hpp
*
*  Fill in every function marked TODO. You may add private helper functions.
*  Do not change the public functions: the test program depends on them.
*
*  Replace this comment with your own program header (see the assignment).
*****************************************************************************/
#pragma once

#include <algorithm>
#include <cmath>
#include <fstream>
#include <functional>
#include <iomanip>
#include <limits>
#include <queue>
#include <sstream>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

const int NONE = -1;
const double FAR = std::numeric_limits<double>::infinity();

struct Point {
    double lat; // north and south. Wichita Falls is about 33.9
    double lon; // east and west.   Wichita Falls is about -98.5
};

// One street, leaving one intersection and arriving at another.
struct Edge {
    int to;
    double meters;
    double seconds;
    std::string name;
    std::vector<Point> bends; // where the street curves, in order. Often empty.
};

// What to add up: how far, or how long.
enum class Cost { METERS, SECONDS };

// The answer to one search. If there is no way to get there, vertices is empty.
struct Route {
    std::vector<int> vertices; // every intersection, from start to end
    std::vector<Edge> edges;   // the streets between them (one fewer than vertices)
    std::vector<int> visited;  // every intersection the search finished, in order

    double meters() const { return total(Cost::METERS); }
    double seconds() const { return total(Cost::SECONDS); }
    double total(Cost cost) const {
        double sum = 0;
        for (const Edge &e : edges) sum += cost == Cost::METERS ? e.meters : e.seconds;
        return sum;
    }
};

class StreetMap {
private:
    std::vector<Point> points;             // points[v]: where intersection v is
    std::vector<std::vector<Edge>> leaving; // leaving[v]: the streets you can take from v
    double fastest = 1;                    // the highest speed on the map, in meters per second

    static double costOf(const Edge &e, Cost cost) { return cost == Cost::METERS ? e.meters : e.seconds; }

    // TODO: build the route by walking backward from end to start.
    //   prev[v]:    the intersection before v, or NONE
    //   prevEdge[v]: which street was used: leaving[prev[v]][prevEdge[v]]
    // Fill in route.vertices and route.edges, in order from start to end.
    // If end was never reached, leave them both empty.
    void trace(int start, int end, const std::vector<int> &prev, const std::vector<int> &prevEdge, Route &route) const {
    }

public:
    // Done for you: read nodes.csv and streets.csv.
    void load(const std::string &nodesFile, const std::string &streetsFile) {
        std::ifstream nodes(nodesFile), streets(streetsFile);
        if (!nodes || !streets) throw std::runtime_error("can't open " + nodesFile + " or " + streetsFile);
        std::string line;
        std::getline(nodes, line); // skip the headings
        while (std::getline(nodes, line)) {
            std::vector<std::string> f = split(line, ',');
            addPoint({std::stod(f[1]), std::stod(f[2])});
        }
        std::getline(streets, line);
        while (std::getline(streets, line)) {
            std::vector<std::string> f = split(line, ',');
            std::vector<Point> bends;
            for (const std::string &spot : split(f[6], '|')) {
                if (spot.empty()) continue;
                std::istringstream in(spot); // the file has longitude first
                Point p;
                in >> p.lon >> p.lat;
                bends.push_back(p);
            }
            addStreet(std::stoi(f[0]), std::stoi(f[1]), std::stod(f[2]), std::stod(f[3]), f[4] == "1", f[5], bends);
        }
    }

    // Done for you: add an intersection. They are numbered 0, 1, 2, ...
    int addPoint(Point p) {
        points.push_back(p);
        leaving.push_back({});
        return size() - 1;
    }

    // TODO: add a street to `leaving`.
    //   - seconds = meters / (mph * 0.44704), because 1 mph is 0.44704 meters per second
    //   - add an edge from `from` to `to`
    //   - unless it is one way, add an edge from `to` back to `from` as well.
    //     Going that way, the bends come in the opposite order.
    void addStreet(int from, int to, double meters, double mph, bool oneWay, const std::string &name,
                   std::vector<Point> bends = {}) {
        fastest = std::max(fastest, mph * 0.44704); // (for the bonus)
    }

    // TODO: breadth-first search. The route with the fewest streets, ignoring how long they are.
    // Look at the streets in the order they are in leaving[v].
    // Add v to route.visited when it comes OUT of the queue, and stop when that is `end`.
    Route fewestStreets(int start, int end) const {
        Route route;
        return route;
    }

    // TODO: Dijkstra's algorithm with a priority_queue. The route with the lowest total cost.
    // The heap holds pairs of (cost so far, intersection), smallest first.
    // Add v to route.visited the FIRST time it comes out of the heap, and stop when that is `end`.
    Route cheapest(int start, int end, Cost cost) const {
        Route route;
        return route;
    }

    // BONUS: A*. The same answer as cheapest, but it visits fewer intersections.
    // The guess is the straight-line distance from v to end. For SECONDS, divide it by `fastest`.
    Route aStar(int start, int end, Cost cost) const {
        throw std::logic_error("A* is the bonus"); // delete this line to start
    }

    // Everything below here is done for you.
    int size() const { return points.size(); }
    Point point(int v) const { return points[v]; }
    const std::vector<Edge> &streetsFrom(int v) const { return leaving[v]; }

    // Meters from a to b in a straight line, on a round Earth.
    double straightLine(int a, int b) const {
        const double RADIANS = std::acos(-1.0) / 180;
        double lat1 = points[a].lat * RADIANS, lat2 = points[b].lat * RADIANS;
        double up = std::sin((lat2 - lat1) / 2);
        double over = std::sin((points[b].lon - points[a].lon) * RADIANS / 2);
        return 2 * 6371000 * std::asin(std::sqrt(up * up + std::cos(lat1) * std::cos(lat2) * over * over));
    }

    static std::vector<std::string> split(std::string line, char mark) {
        while (!line.empty() && line.back() == '\r') line.pop_back();
        std::vector<std::string> parts(1);
        for (char c : line) {
            if (c == mark) parts.push_back("");
            else parts.back() += c;
        }
        return parts;
    }
};

// One line to draw on the map.
struct Layer {
    std::string name;  // like "shortest time"
    std::string color; // like "#d62728"
    int width;         // how thick to draw it
    Route route;
};

// TODO: return the layers as GeoJSON text. The assignment shows what it looks like.
//   - one FeatureCollection, with one LineString feature for each layer
//   - each line goes through every intersection AND every bend, in order
//   - coordinates are [longitude, latitude]. Longitude goes FIRST!
//   - use fixed << setprecision(6), or your points will be rounded off
//   - no comma after the last item in a list
inline std::string toGeoJSON(const StreetMap &map, const std::vector<Layer> &layers) {
    std::ostringstream out;
    out << std::fixed << std::setprecision(6);
    return out.str();
}
