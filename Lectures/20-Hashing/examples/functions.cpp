// How well do these hash functions spread out real words, and how much does one bit matter?
#include <algorithm>
#include <bitset>
#include <cstdint>
#include <cstdio>
#include <fstream>
#include <functional>
#include <set>
#include <string>
#include <unordered_map>
#include <vector>
using namespace std;

// An unsigned char is never negative. A plain char can be.
uint32_t sum(const string &s) { uint32_t h = 0; for (unsigned char c : s) h += c; return h; }
uint32_t xorAll(const string &s) { uint32_t h = 0; for (unsigned char c : s) h ^= c; return h; }
uint32_t poly31(const string &s) { uint32_t h = 0; for (unsigned char c : s) h = h * 31 + c; return h; }
uint32_t elf(const string &s) {
    uint32_t h = 0;
    for (unsigned char c : s) {
        h = (h << 4) + c;
        uint32_t g = h & 0xF0000000;
        h ^= g >> 24;
        h &= ~g;
    }
    return h;
}
uint32_t oneAtATime(const string &s) {
    uint32_t h = 0;
    for (unsigned char c : s) { h += c; h += h << 10; h ^= h >> 6; }
    h += h << 3; h ^= h >> 11; h += h << 15;
    return h;
}
uint32_t fnv1a(const string &s) { uint32_t h = 2166136261u; for (unsigned char c : s) { h ^= c; h *= 16777619u; } return h; }

int main() {
    ifstream in("../../19-Tries/examples/dictionary.txt");
    if (!in) { puts("Can't open ../../19-Tries/examples/dictionary.txt"); return 1; }
    set<string> unique;
    for (string w; in >> w;) unique.insert(w);
    vector<string> words(unique.begin(), unique.end());
    const int m = 262147;                            // a prime, about twice the number of words
    printf("%zu words, in %d slots\n", words.size(), m);
    printf("  %-16s %10s %12s %14s %18s\n", "", "slots used", "longest list", "avg. compares", "bits that change");
    vector<pair<const char *, uint32_t (*)(const string &)>> functions = {{"sum", sum}, {"xor", xorAll}, {"polynomial, 31", poly31}, {"ELF", elf}, {"one-at-a-time", oneAtATime}, {"FNV-1a", fnv1a}};
    for (auto [name, h] : functions) {
        vector<int> lists(m);
        for (auto &w : words) lists[h(w) % m]++;
        double compares = 0;
        for (long long n : lists) compares += n * (n + 1) / 2.0;     // finding each word once
        double changed = 0;
        long long flips = 0;
        for (size_t i = 0; i < words.size(); i += 100)
            for (size_t c = 0; c < words[i].size(); c++)
                for (int bit = 0; bit < 8; bit++) {
                    string other = words[i];
                    other[c] ^= 1 << bit;
                    changed += bitset<32>(h(words[i]) ^ h(other)).count();
                    flips++;
                }
        printf("  %-16s %10d %12d %14.2f %13.1f of 32\n", name, (int)(m - count(lists.begin(), lists.end(), 0)), *max_element(lists.begin(), lists.end()), compares / words.size(), changed / flips);
    }

    puts("Sums: LISTEN and SILENT");
    for (auto [name, h] : functions) printf("  %-16s %08x %08x\n", name, h("LISTEN"), h("SILENT"));
    puts("One letter apart: CAT and CAR");
    for (auto [name, h] : functions) printf("  %-16s %08x %08x\n", name, h("CAT"), h("CAR"));

    puts("1,000 keys that are all multiples of 8: 8, 16, 24, ...");
    for (int size : {1000, 1024, 1021}) {
        vector<int> mod(size), mult(size);
        for (long long k = 8; k <= 8000; k += 8) {
            mod[k % size]++;
            double x = k * 0.6180339887498949;
            mult[(int)(size * (x - (long long)x))]++;
        }
        auto used = [&](const vector<int> &v) { return (int)(size - count(v.begin(), v.end(), 0)); };
        printf("  %4d slots: division uses %4d, longest list %d.   multiplication uses %4d, longest list %d\n", size, used(mod), *max_element(mod.begin(), mod.end()), used(mult), *max_element(mult.begin(), mult.end()));
    }
}
