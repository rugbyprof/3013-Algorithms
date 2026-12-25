// Three pending print jobs. Every job is waiting before we choose the first one.
#include <cassert>
#include <functional>
#include <iostream>
#include <queue>
#include <stack>
#include <vector>

int main() {
    std::stack<int> undo;
    std::queue<int> fifo;
    std::priority_queue<int, std::vector<int>, std::greater<int>> shortest;

    for (int pages : {8, 3, 5}) {
        undo.push(pages);
        fifo.push(pages);
        shortest.push(pages);
    }

    assert(undo.top() == 5 && fifo.front() == 8 && shortest.top() == 3);
    std::cout << "Newest first   ";
    while (!undo.empty()) {
        std::cout << ' ' << undo.top();
        undo.pop();
    }
    std::cout << "\nOldest first   ";
    while (!fifo.empty()) {
        std::cout << ' ' << fifo.front();
        fifo.pop();
    }
    std::cout << "\nShortest first ";
    while (!shortest.empty()) {
        std::cout << ' ' << shortest.top();
        shortest.pop();
    }
    std::cout << '\n';
}
