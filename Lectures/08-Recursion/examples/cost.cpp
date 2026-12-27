// Three pairs of functions that give the same answer, and what they cost.
#include <chrono>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

template <typename F>
double ms(F f) {
    auto t = chrono::steady_clock::now();
    f();
    return chrono::duration<double, milli>(chrono::steady_clock::now() - t).count();
}

// ---------------------------------------------------------------- Copying
bool byValue(string s, int left, int right) {            // copies the whole string, every call
    if (left >= right) return true;
    if (s[left] != s[right]) return false;
    return byValue(s, left + 1, right - 1);
}
bool byReference(const string &s, int left, int right) {
    if (left >= right) return true;
    if (s[left] != s[right]) return false;
    return byReference(s, left + 1, right - 1);
}

// ------------------------------------------------------------------ Powers
const long long MOD = 1000000007;                        // keeps the numbers small enough
long long multiplyCount;
long long times(long long a, long long b) { multiplyCount++; return a * b % MOD; }

long long slowPower(long long base, int exp) {
    if (exp == 0) return 1;
    return times(base, slowPower(base, exp - 1));
}
long long fastPower(long long base, int exp) {
    if (exp == 0) return 1;
    long long half = fastPower(base, exp / 2);
    long long square = times(half, half);
    return exp % 2 ? times(square, base) : square;
}

// ------------------------------------------------------------------- Paths
// Ways to walk to the far corner, going only right or down.
long long calls;
long long paths(int down, int right) {
    calls++;
    if (down == 0 || right == 0) return 1;
    return paths(down - 1, right) + paths(down, right - 1);
}
long long pathsMemo(int down, int right, vector<vector<long long>> &known) {
    calls++;
    if (down == 0 || right == 0) return 1;
    long long &answer = known[down][right];
    if (answer == 0) answer = pathsMemo(down - 1, right, known) + pathsMemo(down, right - 1, known);
    return answer;
}

int main() {
    cout << "Palindrome check\n";
    for (int n : {1000, 10000, 40000}) {
        string s(n, 'a');
        volatile bool keep;
        double v = ms([&] { keep = byValue(s, 0, n - 1); }), r = ms([&] { keep = byReference(s, 0, n - 1); });
        (void)keep;
        cout << "  " << n << " letters: by value " << v << " ms, by reference " << r << " ms\n";
    }

    cout << "Multiplications for 2 to the n\n";
    for (int n : {10, 1000, 10000}) {
        multiplyCount = 0; long long a = slowPower(2, n); long long slow = multiplyCount;
        multiplyCount = 0; long long b = fastPower(2, n);
        cout << "  n = " << n << ": slow " << slow << ", fast " << multiplyCount << (a == b ? "" : "  THEY DISAGREE") << "\n";
    }

    cout << "Paths across a grid\n";
    for (int n : {2, 5, 10, 15}) {
        long long a = 0, b = 0;
        calls = 0; double t1 = ms([&] { a = paths(n, n); }); long long plain = calls;
        vector<vector<long long>> known(n + 1, vector<long long>(n + 1));
        calls = 0; double t2 = ms([&] { b = pathsMemo(n, n, known); });
        cout << "  " << n << " by " << n << ": " << a << " paths, " << plain << " calls (" << t1 << " ms); remembering, "
             << calls << " calls (" << t2 << " ms)" << (a == b ? "" : "  THEY DISAGREE") << "\n";
    }
}
