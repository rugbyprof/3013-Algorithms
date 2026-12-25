// C++17. Count selected operations rather than timing the terminal.
#include <cassert>
#include <cstddef>
#include <cstdint>
#include <iostream>
#include <vector>

using Count = std::uint64_t;
using Values = std::vector<int>;

void print_values(int n) {
    for (int i = 0; i < n; ++i) {
        std::cout << i << '\n';
    }
}

int first(const Values& a) {
    return a.front();   // Precondition: a is nonempty.
}

bool contains(const Values& a, int key, Count& probes) {
    for (int value : a) {
        ++probes;
        if (value == key) return true;
    }
    return false;
}

Count ordered(const Values& a) {
    Count pairs = 0;
    for (std::size_t i = 0; i < a.size(); ++i)
        for (std::size_t j = 0; j < a.size(); ++j)
            ++pairs;
    return pairs;
}

Count unique_pairs(const Values& a) {
    Count pairs = 0;
    for (std::size_t i = 0; i < a.size(); ++i)
        for (std::size_t j = i + 1; j < a.size(); ++j)
            ++pairs;
    return pairs;
}

Count fib(unsigned n, Count& calls) {
    ++calls;
    if (n < 2) return n;
    auto left = fib(n - 1, calls);
    auto right = fib(n - 2, calls);
    return left + right;
}

Count fib_iterative(unsigned n) {
    if (n < 2) return n;
    Count prev = 0, cur = 1;
    for (unsigned i = 2; i <= n; ++i) {
        Count next = prev + cur;
        prev = cur;
        cur = next;
    }
    return cur;
}

int main() {
    Values a{12, 7, 19, 4, 25, 9, 14, 6};
    assert(first(a) == 12);
    for (int k : {12, 25, 10}) {
        Count probes = 0;
        bool found = contains(a, k, probes);
        std::cout << "key=" << k << "  found=" << std::boolalpha << found
                  << "  comparisons=" << probes << '\n';
        assert(probes == (k == 12 ? 1 : k == 25 ? 5 : 8));
    }
    for (Count n : {4, 8, 16, 100, 1000}) {
        Values data(n);
        Count all = ordered(data), distinct = unique_pairs(data);
        assert(all == n*n && distinct == n*(n-1)/2);
        std::cout << "n=" << n << "  ordered=" << all
                  << "  unordered distinct indices=" << distinct << '\n';
    }
    for (unsigned n : {5, 10, 20, 30}) {
        Count calls = 0;
        auto result = fib(n, calls);
        assert(result == fib_iterative(n));
        assert(calls == 2*fib_iterative(n+1)-1);
        std::cout << "fib(" << n << ")=" << result << "  calls=" << calls << '\n';
    }
}
