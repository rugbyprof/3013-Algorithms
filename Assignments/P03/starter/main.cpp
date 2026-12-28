/*****************************************************************************
*
*  P03 starter: main.cpp
*
*  Replace this comment with your own program header (see the assignment).
*
*  Build and run it in the folder with the .csv files:
*        g++ -std=c++17 -O2 -Wall -o main main.cpp
*        ./main
*****************************************************************************/
#include "StreetMap.hpp"

#include <fstream>
#include <iomanip>
#include <iostream>
#include <string>
#include <vector>

using namespace std;

// A trip to plan. The numbers are intersections, from places.csv.
struct Trip {
    string label;
    int start, end;
};

const vector<Trip> TRIPS = {
    {"1-msu-to-airport", 4071, 253},
    {"2-airport-to-msu", 253, 4071},
    {"3-stadium-to-skyscraper", 5090, 1302},
    // TODO: add your own trip here, as "4-..."
};

// For each trip:
//   - find three routes: fewest streets, shortest distance, shortest time
//   - print one table row and write one CSV row for each route:
//       trip,method,streets,km,minutes,visited
//   - write all three routes to one file, <label>.geojson, in this order,
//     so the thin lines are drawn on top of the thick ones:
//       fewest streets "#2ca02c" 10,  shortest distance "#1f77b4" 6,  shortest time "#d62728" 3
void planTrips(const StreetMap &city) {
    ofstream csv("routes.csv");
    csv << fixed << setprecision(2);
    csv << "trip,method,streets,km,minutes,visited\n";

    // TODO
}

int main() {
    StreetMap city;
    city.load("nodes.csv", "streets.csv");
    planTrips(city);
    return 0;
}
