// The longest common subsequence: letters that are in both words, in the same order.
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

// best[i][j]: how long it is for the first i letters of a and the first j letters of b.
vector<vector<int>> fill(const string &a, const string &b) {
    vector<vector<int>> best(a.size() + 1, vector<int>(b.size() + 1, 0));
    for (size_t i = 1; i <= a.size(); i++)
        for (size_t j = 1; j <= b.size(); j++)
            if (a[i - 1] == b[j - 1])
                best[i][j] = 1 + best[i - 1][j - 1];
            else
                best[i][j] = max(best[i - 1][j], best[i][j - 1]);
    return best;
}

// Walk back from the last box. Every match we use is a letter of the answer.
string letters(const string &a, const string &b, const vector<vector<int>> &best) {
    string result;
    size_t i = a.size(), j = b.size();
    while (i > 0 && j > 0)
        if (a[i - 1] == b[j - 1]) {
            result += a[i - 1];
            i--, j--;
        } else if (best[i - 1][j] >= best[i][j - 1])
            i--;
        else
            j--;
    reverse(result.begin(), result.end());
    return result;
}

void show(const string &a, const string &b) {
    auto best = fill(a, b);
    cout << "    ";
    for (char c : b) cout << c << ' ';
    for (size_t i = 1; i <= a.size(); i++) {
        cout << "\n  " << a[i - 1] << ' ';
        for (size_t j = 1; j <= b.size(); j++) cout << best[i][j] << ' ';
    }
    cout << "\n  " << a << " and " << b << ": " << letters(a, b, best) << ", " << best.back().back() << " letters\n\n";
}

int main() {
    show("BREAD", "BEARD");
    show("PLANT", "PANTS");
}
