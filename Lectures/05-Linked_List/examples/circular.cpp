// Round-robin scheduling on a circular list, and finding a circle that
// shouldn't be there. These are the same examples as the third deck.
#include <iostream>
using namespace std;

struct Job {
    char name;
    int work;                          // turns it still needs
    Job *next;
};

void print(const Job *current) {
    const Job *p = current;
    do {
        cout << p->name << p->work << " ";
        p = p->next;
    } while (p != current);            // stop when we're back where we started
}

// Each job gets one turn, then the next one goes.
void roundRobin(Job *current) {
    Job *before = current;             // the job just before current
    while (before->next != current) before = before->next;

    while (true) {
        print(current);
        cout << "  run " << current->name << "\n";
        current->work--;
        if (current->work > 0) {
            before = current;          // move along the circle
            current = current->next;
        } else if (current->next == current) {
            delete current;            // that was the last job
            return;
        } else {
            before->next = current->next;
            delete current;
            current = before->next;
        }
    }
}

struct Node {
    int data;
    Node *next;
};

// Two pointers, one twice as fast. If there's a circle, they meet.
bool hasCircle(const Node *head) {
    const Node *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        cout << "  slow at " << slow->data << ", fast at "
             << (fast ? to_string(fast->data) : "null") << "\n";
        if (slow == fast) return true;
    }
    return false;
}

int main() {
    Job *a = new Job{'A', 3, nullptr}, *b = new Job{'B', 1, nullptr}, *c = new Job{'C', 2, nullptr};
    a->next = b;
    b->next = c;
    c->next = a;                       // close the circle
    cout << "Round robin\n";
    roundRobin(a);

    Node n[5];
    for (int i = 0; i < 5; i++) n[i] = {i + 1, i < 4 ? &n[i + 1] : nullptr};
    cout << "1 to 5, ending in null\n";
    cout << (hasCircle(n) ? "  circle\n" : "  no circle\n");
    n[4].next = &n[2];                 // 5 points back to 3
    cout << "1 to 5, then back to 3\n";
    cout << (hasCircle(n) ? "  circle\n" : "  no circle\n");
}
