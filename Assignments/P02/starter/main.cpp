/*****************************************************************************
*
*  P02 starter: main.cpp
*
*  Replace this comment with your own program header (see the assignment).
*
*  Build and run:
*        g++ -std=c++17 -O2 -Wall -o main main.cpp
*        ./main
*****************************************************************************/
#include "SearchTree.hpp"

#include <algorithm>
#include <chrono>
#include <cstdlib>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <string>
#include <vector>

using namespace std;
using Clock = chrono::steady_clock;

// Milliseconds since `start`. Usage:
//     auto start = Clock::now();
//     ... do work ...
//     double ms = msSince(start);
double msSince(Clock::time_point start) {
    return chrono::duration<double, milli>(Clock::now() - start).count();
}

// Done for you: the first n words of words.txt, in the order they appear
// (already shuffled), or in alphabetical order if `sorted` is true.
vector<string> loadWords(int n, bool sorted) {
    ifstream file("words.txt");
    vector<string> words;
    string word;
    while ((int)words.size() < n && file >> word) words.push_back(word);
    if ((int)words.size() < n) {
        cerr << "Couldn't read " << n << " words from words.txt. "
             << "Run the program from the folder that holds it.\n";
        exit(1);
    }
    if (sorted) sort(words.begin(), words.end());
    return words;
}

// Experiment 1: for each tree kind, each order (shuffled, then sorted), and
// each n in {1000, 2000, 4000, 8000}:
//   - insert the n words, timing ONLY the inserts
//   - record height, comparisons, rotations, and ms
//   - reset the counters, then find every word once
//   - record the average comparisons per find
//   - print one table row and write one CSV row
void buildExperiment() {
    ofstream csv("build.csv");
    csv << fixed << setprecision(2);
    csv << "kind,order,n,height,comparisons,rotations,ms,avg_find\n";

    // TODO
}

// Experiment 2: PLAIN trees, 8,000 words, shuffled and then sorted:
//   - build the tree and record its height
//   - reset the counters, then remove the first 4,000 words IN FILE ORDER
//     (loadWords(4000, false)), for both trees
//   - record how many removals were each case, and the height afterward
//   - print one table row and write one CSV row
// Bonus: do the same for AVL trees, and record the rotations too.
void removeExperiment() {
    ofstream csv("remove.csv");
    csv << "kind,order,height_before,leaf,one_child,two_children,rotations,height_after\n";

    // TODO
}

int main() {
    buildExperiment();
    removeExperiment();
    return 0;
}
