// Sort a linked list by relinking its nodes. No array, no copying.
// Then time it against other ways to sort the same numbers.
#include <algorithm>
#include <chrono>
#include <iomanip>
#include <iostream>
#include <list>
#include <random>
#include <vector>
using namespace std;

struct Node {
    int data;
    Node *next;
};

// Join two sorted lists into one, by always taking the smaller front node.
Node *merge(Node *a, Node *b) {
    Node dummy{0, nullptr};            // so the first node isn't a special case
    Node *tail = &dummy;
    while (a && b) {
        Node *&smaller = b->data < a->data ? b : a;   // on a tie, take from a
        tail->next = smaller;
        tail = smaller;
        smaller = smaller->next;
    }
    tail->next = a ? a : b;            // whatever is left is already sorted
    return dummy.next;
}

Node *mergeSort(Node *head) {
    if (!head || !head->next) return head;
    Node *slow = head, *fast = head->next;       // find the middle
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
    }
    Node *right = slow->next;
    slow->next = nullptr;              // cut the list in two
    return merge(mergeSort(head), mergeSort(right));
}

Node *build(const vector<int> &v) {
    Node *head = nullptr;
    for (auto it = v.rbegin(); it != v.rend(); ++it) head = new Node{*it, head};
    return head;
}

void destroy(Node *head) {
    while (head) {
        Node *old = head;
        head = head->next;
        delete old;
    }
}

template <typename F>
double milliseconds(F work) {
    auto start = chrono::steady_clock::now();
    work();
    return chrono::duration<double, milli>(chrono::steady_clock::now() - start).count();
}

int main() {
    Node *small = mergeSort(build({9, 4, 2, 8, 5, 3}));
    for (Node *p = small; p; p = p->next) cout << p->data << " -> ";
    cout << "null\n";
    destroy(small);

    const int N = 1'000'000;
    mt19937 random(3013);
    vector<int> values(N);
    for (int &v : values) v = random();
    vector<int> answer = values;
    sort(answer.begin(), answer.end());

    double ours = 1e18, library = 1e18, array = 1e18, there = 1e18;
    for (int run = 0; run < 3; run++) {           // keep the best of three
        Node *head = build(values);
        ours = min(ours, milliseconds([&] { head = mergeSort(head); }));
        size_t i = 0;
        for (Node *p = head; p; p = p->next)
            if (p->data != answer[i++]) cout << "wrong order!\n";
        if (i != answer.size()) cout << "lost some nodes!\n";
        destroy(head);

        list<int> l(values.begin(), values.end());
        library = min(library, milliseconds([&] { l.sort(); }));

        list<int> l2(values.begin(), values.end());
        there = min(there, milliseconds([&] {     // out to an array and back
            vector<int> v(l2.begin(), l2.end());
            sort(v.begin(), v.end());
            copy(v.begin(), v.end(), l2.begin());
        }));

        vector<int> v = values;
        array = min(array, milliseconds([&] { sort(v.begin(), v.end()); }));
    }
    cout << fixed << setprecision(0) << "Sort 1,000,000 ints, in milliseconds\n"
         << "  linked list, our merge sort      " << setw(5) << ours << "\n"
         << "  linked list, list.sort()         " << setw(5) << library << "\n"
         << "  linked list, copy to an array    " << setw(5) << there << "\n"
         << "  array, std::sort                 " << setw(5) << array << "\n";
}
