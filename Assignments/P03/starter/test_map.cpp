/*****************************************************************************
 *
 *  P03 test program. DO NOT MODIFY THIS FILE.
 *
 *  Build and run it in the folder with nodes.csv and streets.csv:
 *        g++ -std=c++17 -O2 -Wall -o test_map test_map.cpp
 *        ./test_map
 *
 *  Every check should print PASS. Your map must pass all of them.
 *  The bonus checks run only if you wrote A*.
 *****************************************************************************/
#include "StreetMap.hpp"

#include <iostream>
#include <random>

using namespace std;

int passed = 0;
int failed = 0;

void check(bool condition, const string &label) {
    if (condition) {
        passed++;
        cout << "PASS  " << label << endl;
    } else {
        failed++;
        cout << "FAIL  " << label << endl;
    }
}

bool near(double a, double b, double slack = 0.01) { return abs(a - b) <= slack; }

// Do the edges really connect the vertices, from start to end?
bool connected(const StreetMap &m, const Route &r, int start, int end) {
    if (r.vertices.empty() || r.vertices.front() != start || r.vertices.back() != end)
        return false;
    if (r.edges.size() + 1 != r.vertices.size())
        return false;
    for (size_t i = 0; i < r.edges.size(); i++) {
        if (r.edges[i].to != r.vertices[i + 1])
            return false;
        bool real = false;
        for (const Edge &e : m.streetsFrom(r.vertices[i]))
            if (e.to == r.edges[i].to && e.meters == r.edges[i].meters && e.name == r.edges[i].name)
                real = true;
        if (!real)
            return false;
    }
    return true;
}

// The lowest cost, found a slow way that is easy to trust: try every street, over and over.
double slowCost(const StreetMap &m, int start, int end, Cost cost) {
    vector<double> dist(m.size(), FAR);
    dist[start] = 0;
    for (int round = 0; round < m.size(); round++)
        for (int v = 0; v < m.size(); v++)
            for (const Edge &e : m.streetsFrom(v))
                dist[e.to] = min(dist[e.to], dist[v] + (cost == Cost::METERS ? e.meters : e.seconds));
    return dist[end];
}

// A made-up town with a few streets, some of them one way.
StreetMap randomTown(mt19937 &random) {
    StreetMap m;
    int n = 3 + random() % 10;
    for (int i = 0; i < n; i++)
        m.addPoint({33.9 + random() % 100 / 10000.0, -98.5 + random() % 100 / 10000.0});
    for (int i = random() % (3 * n); i > 0; i--) {
        int a = random() % n, b = random() % n;
        m.addStreet(a, b, m.straightLine(a, b) + 1 + random() % 900, 20 + random() % 50, random() % 3 == 0, "Street");
    }
    return m;
}

// Small town for the first checks:
//      0 --100m-- 1 --100m-- 2 --100m-- 3     slow streets, 20 mph
//      0 --------- 500m, 60 mph -------- 3    one long, fast street, one way
//      4                                      nothing goes there
StreetMap smallTown() {
    StreetMap m;
    for (int i = 0; i < 4; i++)
        m.addPoint({33.9, -98.5 + i * 0.001});
    m.addPoint({33.95, -98.5});
    m.addStreet(0, 1, 100, 20, false, "Elm");
    m.addStreet(1, 2, 100, 20, false, "Oak", {{33.901234, -98.498765}, {33.902, -98.4985}});
    m.addStreet(2, 3, 100, 20, false, "Ash");
    m.addStreet(0, 3, 500, 60, true, "Loop");
    return m;
}

// Every number inside the "coordinates" lists, in order.
vector<double> coordinates(const string &json) {
    vector<double> all;
    size_t at = 0;
    while ((at = json.find("\"coordinates\"", at)) != string::npos) {
        at = json.find('[', at);
        int depth = 0;
        while (at < json.size()) {
            if (json[at] == '[')
                depth++;
            if (json[at] == ']' && --depth == 0)
                break;
            if (json[at] == '-' || isdigit((unsigned char)json[at])) {
                size_t used;
                all.push_back(stod(json.substr(at, 30), &used));
                at += used;
            } else
                at++;
        }
    }
    return all;
}

int count(const string &text, const string &piece) {
    int n = 0;
    for (size_t at = text.find(piece); at != string::npos; at = text.find(piece, at + 1))
        n++;
    return n;
}

int main() {
    // 1. Adding streets
    {
        StreetMap m = smallTown();
        check(m.streetsFrom(0).size() == 2 && m.streetsFrom(1).size() == 2, "a two-way street leaves both ends");
        check(m.streetsFrom(3).size() == 1, "a one-way street leaves only one end");
        bool time = !m.streetsFrom(0).empty() && near(m.streetsFrom(0)[0].seconds, 11.1847, 0.001);
        check(time, "100 meters at 20 mph takes 11.18 seconds");
        bool turned = false;
        for (const Edge &e : m.streetsFrom(2))
            if (e.to == 1 && e.bends.size() == 2)
                turned = e.bends[0].lat == 33.902;
        check(turned, "going back, the bends are in the opposite order");
    }

    // 2. Three routes in the small town
    {
        StreetMap m = smallTown();
        Route few = m.fewestStreets(0, 3), near3 = m.cheapest(0, 3, Cost::METERS), fast = m.cheapest(0, 3, Cost::SECONDS);
        check(few.vertices == vector<int>({0, 3}), "fewest streets takes the Loop");
        check(near3.vertices == vector<int>({0, 1, 2, 3}) && near(near3.meters(), 300), "shortest distance stays on the small streets");
        check(fast.vertices == vector<int>({0, 3}) && near(fast.seconds(), 18.641, 0.001), "shortest time takes the Loop");
        check(near3.visited == vector<int>({0, 1, 2, 3}), "Dijkstra finishes the closest intersection first");
        check(m.fewestStreets(3, 0).vertices == vector<int>({3, 2, 1, 0}), "you can't drive the wrong way on the Loop");
        Route none = m.cheapest(0, 4, Cost::METERS), none2 = m.fewestStreets(0, 4);
        check(m.size() == 5 && few.vertices.size() && none.vertices.empty() && none.edges.empty() && none2.vertices.empty(),
              "no way to get there: the route is empty");
        Route stay = m.cheapest(2, 2, Cost::METERS);
        check(stay.vertices == vector<int>({2}) && stay.edges.empty(), "from a place to itself: one intersection, no streets");
    }

    // 3. Random towns, checked against a slow way that is easy to trust
    {
        mt19937 random(3013);
        bool meters = true, seconds = true, fewest = true;
        for (int round = 0; round < 1000; round++) {
            StreetMap m = randomTown(random);
            int a = random() % m.size(), b = random() % m.size();
            for (Cost cost : {Cost::METERS, Cost::SECONDS}) {
                double want = slowCost(m, a, b, cost);
                Route r = m.cheapest(a, b, cost);
                bool good = want == FAR ? r.vertices.empty() : connected(m, r, a, b) && near(r.total(cost), want);
                (cost == Cost::METERS ? meters : seconds) &= good;
                if (want == FAR)
                    fewest &= m.fewestStreets(a, b).vertices.empty();
                else
                    fewest &= connected(m, m.fewestStreets(a, b), a, b) && m.fewestStreets(a, b).edges.size() <= r.edges.size();
            }
        }
        check(fewest, "1,000 random towns: fewest streets");
        check(meters, "1,000 random towns: shortest distance");
        check(seconds, "1,000 random towns: shortest time");
    }

    // 4. Wichita Falls
    StreetMap city;
    city.load("nodes.csv", "streets.csv");
    {
        int total = 0;
        for (int v = 0; v < city.size(); v++)
            total += city.streetsFrom(v).size();
        check(city.size() == 5731 && total == 14955, "the map has 5,731 intersections and 14,955 edges");
        Route few = city.fewestStreets(5090, 1302), dist = city.cheapest(5090, 1302, Cost::METERS), time = city.cheapest(5090, 1302, Cost::SECONDS);
        check(connected(city, few, 5090, 1302) && few.edges.size() == 41, "stadium to skyscraper: 41 streets at the fewest");
        check(connected(city, dist, 5090, 1302) && near(dist.meters(), 12923.9, 0.5), "stadium to skyscraper: 12,924 meters at the shortest");
        check(connected(city, time, 5090, 1302) && near(time.seconds(), 628.2, 0.5), "stadium to skyscraper: 628 seconds at the fastest");
        check(dist.visited.size() == 4142 && dist.visited.back() == 1302, "the distance search visits 4,142 intersections");
    }

    // 5. GeoJSON
    {
        StreetMap m = smallTown();
        string json = toGeoJSON(m, {{"short", "#1f77b4", 6, m.cheapest(0, 3, Cost::METERS)}, {"fast", "#d62728", 3, m.cheapest(0, 3, Cost::SECONDS)}});
        vector<double> c = coordinates(json);
        check(count(json, "\"FeatureCollection\"") == 1 && count(json, "\"LineString\"") == 2, "one FeatureCollection, two LineStrings");
        check(json.size() && count(json, "{") == count(json, "}") && count(json, "[") == count(json, "]"), "the brackets match");
        check(c.size() >= 2 && near(c[0], -98.5, 1e-6) && near(c[1], 33.9, 1e-6), "longitude goes first");
        check(c.size() == 16 && near(c[4], -98.498765, 1e-6) && near(c[5], 33.901234, 1e-6), "the line follows the bends, with 6 decimal places");
        check(json.size() && count(json, ",]") + count(json, ", ]") + count(json, ",}") + count(json, ",\n  ]") + count(json, ",\n]") == 0,
              "no extra comma at the end of a list");
        check(count(json, "#1f77b4") == 1 && count(json, "\"stroke\"") == 2 && count(json, "\"stroke-width\"") == 2, "each line has its color and width");
    }

    cout << "\n"
         << passed << " passed, " << failed << " failed\n";
    bool allPassed = failed == 0;

    cout << "\nBonus\n";
    try {
        smallTown().aStar(0, 3, Cost::METERS);
        mt19937 random(3013);
        bool same = true;
        for (int round = 0; round < 1000; round++) {
            StreetMap m = randomTown(random);
            int a = random() % m.size(), b = random() % m.size();
            for (Cost cost : {Cost::METERS, Cost::SECONDS})
                same &= near(m.aStar(a, b, cost).total(cost), m.cheapest(a, b, cost).total(cost));
        }
        check(same, "1,000 random towns: A* finds the same cost");
        for (Cost cost : {Cost::METERS, Cost::SECONDS}) {
            Route star = city.aStar(5090, 1302, cost), plain = city.cheapest(5090, 1302, cost);
            check(near(star.total(cost), plain.total(cost)) && star.visited.size() < plain.visited.size(),
                  cost == Cost::METERS ? "A* by distance: same answer, fewer visits" : "A* by time: same answer, fewer visits");
        }
    } catch (const logic_error &) {
        cout << "SKIP  A* (you haven't written it)\n";
    }
    return allPassed ? 0 : 1;
}
