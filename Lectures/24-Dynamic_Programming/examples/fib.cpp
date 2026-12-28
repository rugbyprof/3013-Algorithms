// Three ways to find a Fibonacci number, and how much work each one does.
#include <chrono>
#include <iomanip>
#include <iostream>
#include <vector>
using namespace std;

long long calls = 0;

// Works out the same small answers again and again.
long long slowFib(int n) {
    calls++;
    if (n < 2) return n;
    return slowFib(n - 1) + slowFib(n - 2);
}

// Memoization: the same recursion, but it saves every answer.
long long memoFib(int n, vector<long long> &memo) {
    calls++;
    if (n < 2) return n;
    if (memo[n] != -1) return memo[n];
    return memo[n] = memoFib(n - 1, memo) + memoFib(n - 2, memo);
}

// Tabulation: no recursion. Fill in a table, smallest first.
long long tableFib(int n) {
    if (n < 2) return n;
    vector<long long> table(n + 1);
    table[0] = 0;
    table[1] = 1;
    for (int i = 2; i <= n; i++)
        table[i] = table[i - 1] + table[i - 2];
    return table[n];
}

int main() {
    cout << "  n       answer        calls    slow ms   calls, saving answers\n";
    for (int n : {4, 10, 20, 30, 40}) {
        calls = 0;
        auto start = chrono::steady_clock::now();
        long long answer = slowFib(n);
        chrono::duration<double, milli> time = chrono::steady_clock::now() - start;
        long long slowCalls = calls;

        calls = 0;
        vector<long long> memo(n + 1, -1);
        if (memoFib(n, memo) != answer || tableFib(n) != answer) {
            cout << "The three versions don't agree on " << n << "\n";
            return 1;
        }
        cout << setw(3) << n << setw(13) << answer << setw(13) << slowCalls << setw(11)
             << fixed << setprecision(3) << time.count() << setw(24) << calls << "\n";
    }
    cout << "\nWith a table, fib(90) = " << tableFib(90) << "\n";
}
