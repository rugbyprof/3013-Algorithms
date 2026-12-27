// Small recursive functions, and a way to watch them run.
#include <iostream>
#include <stdexcept>
#include <string>
using namespace std;

// Prints each call as it starts and as it returns.
long long factorial(int n, int depth = 0) {
    if (n < 0) throw invalid_argument("factorial needs n >= 0");
    string indent(depth * 2, ' ');
    cout << indent << "factorial(" << n << ")\n";
    long long answer = n == 0 ? 1 : n * factorial(n - 1, depth + 1);
    cout << indent << "returns " << answer << "\n";
    return answer;
}

struct Node { int data; Node *next; };

void forward(const Node *p) {
    if (!p) return;
    cout << p->data << " ";         // before the call: on the way in
    forward(p->next);
}

void backward(const Node *p) {
    if (!p) return;
    backward(p->next);
    cout << p->data << " ";         // after the call: on the way out
}

int digitSum(int n) {
    if (n < 10) return n;
    return digitSum(n / 10) + n % 10;
}

// Returns text like "4 + 0 + 9 + 6". n has to be 0 or more.
string digitText(int n) {
    if (n < 10) return to_string(n);
    return digitText(n / 10) + " + " + to_string(n % 10);
}

bool isPalindrome(const string &s, int left, int right) {
    if (left >= right) return true;
    if (s[left] != s[right]) return false;
    return isPalindrome(s, left + 1, right - 1);
}
bool isPalindrome(const string &s) { return isPalindrome(s, 0, (int)s.size() - 1); }

int main() {
    factorial(3);
    try { factorial(-1); } catch (const exception &e) { cout << e.what() << "\n"; }

    Node c{3, nullptr}, b{2, &c}, a{1, &b};
    cout << "forward:  "; forward(&a);
    cout << "\nbackward: "; backward(&a);

    cout << "\n" << digitText(4096) << " = " << digitSum(4096) << "\n";
    for (string s : {"racecar", "noon", "recursion", "x", ""})
        cout << "\"" << s << "\" " << (isPalindrome(s) ? "is" : "is not") << " a palindrome\n";
}
