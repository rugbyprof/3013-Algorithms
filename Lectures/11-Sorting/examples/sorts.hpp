// Merge sort, quicksort, counting sort, radix sort, and bucket sort.
// The comparison sorts take a less(x, y) function, so we can count the calls.
#pragma once
#include <algorithm>
#include <cstdint>
#include <random>
#include <vector>

// ------------------------------------------------------------- Merge sort
// Merge a[lo, mid) and a[mid, hi). Both are already sorted.
template <typename T, typename Less>
void merge(std::vector<T> &a, std::vector<T> &temp, int lo, int mid, int hi, Less less) {
    int i = lo, j = mid, k = lo;
    while (i < mid && j < hi)
        temp[k++] = less(a[j], a[i]) ? a[j++] : a[i++];      // a tie takes the left one
    while (i < mid) temp[k++] = a[i++];
    while (j < hi) temp[k++] = a[j++];
    std::copy(temp.begin() + lo, temp.begin() + hi, a.begin() + lo);
}

template <typename T, typename Less>
void mergeSort(std::vector<T> &a, std::vector<T> &temp, int lo, int hi, Less less) {
    if (hi - lo < 2) return;
    int mid = lo + (hi - lo) / 2;
    mergeSort(a, temp, lo, mid, less);
    mergeSort(a, temp, mid, hi, less);
    merge(a, temp, lo, mid, hi, less);
}

template <typename T, typename Less>
void mergeSort(std::vector<T> &a, Less less) {
    std::vector<T> temp(a.size());                           // one spare array for everybody
    mergeSort(a, temp, 0, (int)a.size(), less);
}

// -------------------------------------------------------------- Quicksort
enum Pivot { FIRST, RANDOM };

inline int randomIndex(int lo, int hi) {
    static std::mt19937 rng(3013);
    return lo + rng() % (hi - lo + 1);
}

// The pivot starts at lo and trades places until everything is on its correct side.
// Each other item is compared with the pivot once.
template <typename T, typename Less>
int partition(std::vector<T> &a, int lo, int hi, Less less) {
    while (lo < hi) {
        while (lo < hi && less(a[lo], a[hi])) hi--;          // pivot is at lo
        if (lo < hi) std::swap(a[lo++], a[hi]);
        while (lo < hi && less(a[lo], a[hi])) lo++;          // pivot is at hi
        if (lo < hi) std::swap(a[lo], a[hi--]);
    }
    return lo;
}

// The same, except that it walks past items equal to the pivot.
// With lots of equal items, they all end up on one side, and quicksort is slow.
template <typename T, typename Less>
int partitionSkippingEquals(std::vector<T> &a, int lo, int hi, Less less) {
    while (lo < hi) {
        while (lo < hi && !less(a[hi], a[lo])) hi--;
        if (lo < hi) std::swap(a[lo++], a[hi]);
        while (lo < hi && !less(a[hi], a[lo])) lo++;
        if (lo < hi) std::swap(a[lo], a[hi--]);
    }
    return lo;
}

// Recurse on the smaller side and loop on the larger, so the stack stays shallow.
template <typename T, typename Less>
void quickSort(std::vector<T> &a, int lo, int hi, Pivot pivot, Less less, bool skipEquals = false) {
    while (lo < hi) {
        if (pivot == RANDOM) std::swap(a[lo], a[randomIndex(lo, hi)]);
        int p = skipEquals ? partitionSkippingEquals(a, lo, hi, less) : partition(a, lo, hi, less);
        if (p - lo < hi - p) { quickSort(a, lo, p - 1, pivot, less, skipEquals); lo = p + 1; }
        else                 { quickSort(a, p + 1, hi, pivot, less, skipEquals); hi = p - 1; }
    }
}

template <typename T, typename Less>
void quickSort(std::vector<T> &a, Less less) { quickSort(a, 0, (int)a.size() - 1, RANDOM, less); }

// ----------------------------------------------------------- Counting sort
// Sorts by key(item), which has to be from 0 to k - 1. Stable.
template <typename T, typename Key>
void countingSort(std::vector<T> &a, int k, Key key) {
    std::vector<int> next(k + 1);
    for (const T &x : a) next[key(x) + 1]++;                 // how many of each?
    for (int v = 0; v < k; v++) next[v + 1] += next[v];      // how many are smaller?
    std::vector<T> out(a.size());
    for (const T &x : a) out[next[key(x)]++] = x;            // put each one in its place
    a = std::move(out);
}

// -------------------------------------------------------------- Radix sort
// One byte at a time, lowest byte first: 4 passes for a 32-bit int.
inline void radixSort(std::vector<int> &a) {
    for (int shift = 0; shift < 32; shift += 8)
        countingSort(a, 256, [shift](int x) {
            uint32_t bits = (uint32_t)x ^ 0x80000000u;       // so negatives come first
            return (int)(bits >> shift & 255);
        });
}

// ------------------------------------------------------------- Bucket sort
// For numbers spread evenly over [0, 1).
inline void bucketSort(std::vector<double> &a) {
    std::vector<std::vector<double>> buckets(a.size());
    for (double x : a) buckets[(int)(x * a.size())].push_back(x);
    int k = 0;
    for (auto &b : buckets) {
        for (int i = 1; i < (int)b.size(); i++)              // insertion sort
            for (int j = i; j > 0 && b[j] < b[j - 1]; j--) std::swap(b[j], b[j - 1]);
        for (double x : b) a[k++] = x;
    }
}
