// The tables from the slides.
#include "probe_table.hpp"
using namespace std;

int main() {
    cout << "Chaining, 5 slots\n";
    ChainTable small(5, 100);
    for (int k : {11, 13, 19, 18}) small.insert(k);
    small.print();

    cout << "Chaining, 9 slots\n";
    ChainTable chain(9, 100);
    for (int k : {12, 10, 13, 19, 28}) chain.insert(k);
    chain.print();

    cout << "Linear probing, 9 slots\n";
    ProbeTable t(9, Probe::Linear, 1);
    for (int k : {12, 10, 13, 19, 28}) { t.insert(k); t.print(); }
    long long looked = 0;
    t.contains(28, &looked);
    cout << "  finding 28 checks " << looked << " slots\n";
    t.erase(19);
    cout << "  after removing 19:\n";
    t.print();
    cout << "  28 is " << (t.contains(28) ? "still there\n" : "lost\n");

    cout << "Four keys that all start at slot 4, 11 slots\n";
    for (auto [name, kind] : {pair("linear", Probe::Linear), pair("quadratic", Probe::Quadratic), pair("double", Probe::Double)}) {
        ProbeTable p(11, kind, 1);
        for (int k : {15, 26, 37, 48}) p.insert(k);
        cout << "  " << name << "\n";
        p.print();
    }

    cout << "Growing from 5 slots to 11\n";
    ChainTable grow(5, 1);
    for (int k : {11, 13, 19, 18, 25}) grow.insert(k);
    grow.print();
    grow.insert(31);
    grow.print();
}
