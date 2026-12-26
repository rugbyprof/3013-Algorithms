// The same search twice. Only the container changes.
#include <algorithm>
#include <iostream>
#include <queue>
#include <stack>
#include <string>
#include <vector>
using namespace std;

struct Cell { int r, c; };

const vector<string> maze = {
    "S....#...",
    ".###...#.",
    "...#.#.#.",
    ".#...#...",
    ".#.#...#.",
    "...#.#..E",
};

Cell nextOf(const queue<Cell> &q) { return q.front(); }
Cell nextOf(const stack<Cell> &s) { return s.top(); }

template <typename Container>
void search(const string &name) {
    const int R = maze.size(), C = maze[0].size();
    vector<vector<Cell>> from(R, vector<Cell>(C, {-1, -1}));    // how we got here
    vector<vector<bool>> seen(R, vector<bool>(C));
    Container todo;
    todo.push({0, 0});
    seen[0][0] = true;
    int visited = 0;
    Cell end{-1, -1};

    while (!todo.empty()) {
        Cell now = nextOf(todo);
        todo.pop();
        visited++;
        if (maze[now.r][now.c] == 'E') { end = now; break; }
        const int dr[] = {0, 1, 0, -1}, dc[] = {1, 0, -1, 0};   // right, down, left, up
        for (int k = 0; k < 4; k++) {
            int r = now.r + dr[k], c = now.c + dc[k];
            if (r < 0 || r >= R || c < 0 || c >= C) continue;
            if (maze[r][c] == '#' || seen[r][c]) continue;
            seen[r][c] = true;
            from[r][c] = now;
            todo.push({r, c});
        }
    }
    if (end.r < 0) { cout << name << ": no way out\n"; return; }

    vector<string> picture = maze;
    int steps = 0;
    for (Cell p = from[end.r][end.c]; p.r >= 0; p = from[p.r][p.c]) {
        steps++;
        if (maze[p.r][p.c] == '.') picture[p.r][p.c] = '*';
    }
    cout << name << ": visited " << visited << " squares, found a path of " << steps << " steps\n";
    for (const string &row : picture) cout << "  " << row << "\n";
}

int main() {
    search<queue<Cell>>("Queue");
    search<stack<Cell>>("Stack");
}
