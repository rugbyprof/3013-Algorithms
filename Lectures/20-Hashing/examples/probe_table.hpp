// A hash table of ints that uses open addressing: every key is in the array itself.
#pragma once
#include <stdexcept>
#include "chain_table.hpp"                           // for slotFor and the primes

enum class Probe { Linear, Quadratic, Double };

class ProbeTable {
    enum State : char { Empty, Full, Removed };
    struct Slot { int key = 0; State state = Empty; };
    std::vector<Slot> table;
    Probe kind;
    double maxLoad;
    int step2 = 1;                                   // the prime for the second hash
    int count = 0, used = 0;                         // used also counts the removed ones

    void setSize(int m) {
        if (kind != Probe::Linear && !isPrime(m)) throw std::invalid_argument("this kind of probing needs a prime size");
        table.assign(m, Slot());
        for (step2 = m - 1; step2 > 2 && !isPrime(step2); step2--) {}
        count = used = 0;
    }
    // The slot to try after i collisions.
    int probe(int key, long long i) const {
        long long m = table.size(), home = slotFor(key, m);
        if (kind == Probe::Linear) return (home + i) % m;
        if (kind == Probe::Quadratic) return (home + i * i) % m;
        return (home + i * (step2 - slotFor(key, step2))) % m;
    }
    void resize(int m) {
        std::vector<Slot> old = table;
        for (bool done = false; !done; m = nextPrime(2 * m)) {
            setSize(m);
            done = true;
            for (const Slot &s : old) if (s.state == Full && !place(s.key)) { done = false; break; }
        }
    }
    // Put a new key in the first slot that isn't full. Quadratic probing might not find one.
    bool place(int key) {
        for (int i = 0; i < slots(); i++) {
            Slot &s = table[probe(key, i)];
            if (s.state == Full) continue;
            used += s.state == Empty;
            s.key = key;
            s.state = Full;
            count++;
            return true;
        }
        return false;
    }
    int find(int key, long long *looked = nullptr) const {
        for (int i = 0; i < slots(); i++) {
            int at = probe(key, i);
            if (looked) ++*looked;
            if (table[at].state == Empty) return -1;     // it would have been here
            if (table[at].state == Full && table[at].key == key) return at;
        }
        return -1;
    }

public:
    // The table grows when more than maxLoad of the slots would be used.
    explicit ProbeTable(int m = 11, Probe kind = Probe::Linear, double maxLoad = 0.5) : kind(kind), maxLoad(maxLoad) { setSize(m); }

    int size() const { return count; }
    int slots() const { return table.size(); }
    // If looked is given, it's increased by the number of slots checked.
    bool contains(int key, long long *looked = nullptr) const { return find(key, looked) >= 0; }

    bool insert(int key) {
        if (find(key) >= 0) return false;
        // If the table is mostly removed slots, clean it up without growing.
        if (used + 1 > maxLoad * slots()) resize(count > used / 2 ? nextPrime(2 * slots()) : slots());
        while (!place(key)) resize(nextPrime(2 * slots()));
        return true;
    }
    bool erase(int key) {
        int at = find(key);
        if (at < 0) return false;
        table[at].state = Removed;                       // not Empty, or searches would stop here
        count--;
        return true;
    }
    void print() const {
        std::cout << " ";
        for (const Slot &s : table) std::cout << " " << (s.state == Full ? std::to_string(s.key) : s.state == Empty ? "-" : "x");
        std::cout << "\n";
    }
};
