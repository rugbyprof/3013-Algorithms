// Put n queens on an n by n board, so that no two attack each other.
#include <chrono>
#include <cstdlib>
#include <iomanip>
#include <iostream>
#include <vector>
using namespace std;

long long placed = 0;   // how many times we put a queen down

// column[r] is where the queen in row r is. Rows 0 to row - 1 already have one.
bool safe(const vector<int> &column, int row, int col) {
    for (int r = 0; r < row; r++)
        if (column[r] == col || abs(column[r] - col) == row - r)
            return false;
    return true;
}

// Stops at the first answer.
bool solve(vector<int> &column, int row) {
    int n = column.size();
    if (row == n) return true;
    for (int col = 0; col < n; col++)
        if (safe(column, row, col)) {
            column[row] = col;                       // choose
            placed++;
            if (solve(column, row + 1)) return true; // explore
        }                                            // the next col writes over it: undo
    return false;                                    // stuck, so go back a row
}

// Finds every answer.
int countAll(vector<int> &column, int row) {
    int n = column.size(), total = 0;
    if (row == n) return 1;
    for (int col = 0; col < n; col++)
        if (safe(column, row, col)) {
            column[row] = col;
            placed++;
            total += countAll(column, row + 1);
        }
    return total;
}

int main() {
    for (int n : {3, 4, 5, 6, 8}) {
        vector<int> column(n);
        placed = 0;
        bool found = solve(column, 0);
        cout << n << " queens: " << (found ? "columns" : "no answer");
        if (found) for (int c : column) cout << ' ' << c;
        cout << ", " << placed << " queens put down\n";
    }
    cout << "\n  n   answers   n to the n   queens put down        ms\n";
    for (int n : {4, 6, 8, 10, 12}) {
        vector<int> column(n);
        placed = 0;
        auto start = chrono::steady_clock::now();
        int answers = countAll(column, 0);
        chrono::duration<double, milli> time = chrono::steady_clock::now() - start;
        long long power = 1;
        for (int i = 0; i < n; i++) power *= n;
        cout << setw(3) << n << setw(10) << answers << setw(16) << power << setw(14) << placed
             << setw(12) << fixed << setprecision(3) << time.count() << "\n";
    }
}
