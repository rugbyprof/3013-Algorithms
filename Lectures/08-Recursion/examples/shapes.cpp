// Three problems that are easier with recursion than without it.
#include <iostream>
#include <string>
#include <vector>
using namespace std;

// ----------------------------------------------------------------- Folders
struct Item {
    string name;
    int size = 0;                    // for a file
    vector<Item> inside;             // for a folder
};

int totalSize(const Item &item) {
    int total = item.size;
    for (const Item &child : item.inside) total += totalSize(child);
    return total;
}

void show(const Item &item, int depth = 0) {
    cout << string(2 + depth * 3, ' ') << item.name << "  " << totalSize(item) << "\n";
    for (const Item &child : item.inside) show(child, depth + 1);
}

// --------------------------------------------------------- Towers of Hanoi
void hanoi(int n, char from, char to, char spare) {
    if (n == 0) return;
    hanoi(n - 1, from, spare, to);                       // get the others out of the way
    cout << "  disk " << n << ": " << from << " to " << to << "\n";
    hanoi(n - 1, spare, to, from);                       // put them back on top
}

// ------------------------------------------------------------ Paint bucket
int depth, deepest;

void fill(vector<string> &picture, int r, int c) {
    if (r < 0 || r >= (int)picture.size() || c < 0 || c >= (int)picture[0].size()) return;
    if (picture[r][c] != '.') return;                    // a wall, or already painted
    picture[r][c] = '*';
    deepest = max(deepest, ++depth);
    fill(picture, r, c + 1);
    fill(picture, r + 1, c);
    fill(picture, r, c - 1);
    fill(picture, r - 1, c);
    depth--;
}

int main() {
    cout << "Folders\n";
    show({"course", 0, {{"notes", 4}, {"images", 0, {{"a", 10}, {"b", 20}}}, {"code", 0, {{"main", 3}, {"old", 0, {{"v1", 5}}}}}}});

    cout << "Hanoi, 3 disks\n";
    hanoi(3, 'A', 'C', 'B');

    cout << "Paint bucket\n";
    vector<string> picture = {
        "..#......",
        "..#.###..",
        "###.#.#..",
        "....#.#..",
        ".####.###",
        ".....#...",
    };
    fill(picture, 0, 3);
    for (const string &row : picture) cout << "  " << row << "\n";
    cout << "  deepest: " << deepest << " calls\n";

    vector<string> open(100, string(100, '.'));
    depth = deepest = 0;
    fill(open, 0, 0);
    cout << "An empty 100 by 100 picture: deepest " << deepest << " calls\n";
}
