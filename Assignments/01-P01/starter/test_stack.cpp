/*****************************************************************************
*
*  P01 test program. DO NOT MODIFY THIS FILE.
*
*  Build and run:
*        g++ -std=c++17 -Wall -o test_stack test_stack.cpp
*        ./test_stack
*
*  Every check should print PASS. Your stack must pass all of them.
*****************************************************************************/
#include "ArrayStack.hpp"

#include <iostream>
#include <stdexcept>
#include <string>

using namespace std;

int passed = 0;
int failed = 0;

void check(bool condition, const string &label) {
    if (condition) {
        passed++;
        cout << "PASS  " << label << endl;
    } else {
        failed++;
        cout << "FAIL  " << label << endl;
    }
}

int main() {
    // 1. A new stack
    {
        ArrayStack<int> s;
        check(s.size() == 0 && s.empty(), "new stack is empty");
        check(s.capacity() == 10, "new stack has capacity 10");
    }

    // 2. LIFO order
    {
        ArrayStack<int> s;
        for (int i = 1; i <= 100; i++) s.push(i);
        check(s.size() == 100, "size is 100 after 100 pushes");
        check(s.top() == 100, "top is the last item pushed");
        bool inOrder = true;
        for (int i = 100; i >= 1; i--) {
            if (s.pop() != i) inOrder = false;
        }
        check(inOrder, "pop returns items in reverse order");
        check(s.empty(), "empty after popping everything");
    }

    // 3. Each growth rule
    {
        ArrayStack<int> a(GrowthRule::ADD_ONE), b(GrowthRule::ADD_100),
            c(GrowthRule::DOUBLE), d(GrowthRule::ONE_AND_HALF);
        for (int i = 0; i < 11; i++) {
            a.push(i); b.push(i); c.push(i); d.push(i);
        }
        check(a.capacity() == 11, "ADD_ONE grows 10 -> 11");
        check(b.capacity() == 110, "ADD_100 grows 10 -> 110");
        check(c.capacity() == 20, "DOUBLE grows 10 -> 20");
        check(d.capacity() == 15, "ONE_AND_HALF grows 10 -> 15");
    }

    // 4. Counters
    {
        ArrayStack<int> s(GrowthRule::DOUBLE);
        for (int i = 0; i < 41; i++) s.push(i);
        check(s.resizeCount() == 3, "41 pushes with DOUBLE = 3 resizes");
        check(s.copyCount() == 70, "41 pushes with DOUBLE = 70 copies (10+20+40)");
        s.resetCounters();
        check(s.resizeCount() == 0 && s.copyCount() == 0, "resetCounters zeroes both counters");
    }

    // 5. Shrinking at 1/4 full
    {
        ArrayStack<int> s(GrowthRule::DOUBLE, 0.25);
        for (int i = 0; i < 40; i++) s.push(i);
        check(s.capacity() == 40, "capacity 40 after 40 pushes");
        for (int i = 0; i < 29; i++) s.pop();
        check(s.capacity() == 40, "no shrink while size (11) > capacity/4");
        s.pop();
        check(s.capacity() == 20, "shrinks 40 -> 20 when size reaches 10");
        while (!s.empty()) s.pop();
        check(s.capacity() == 10, "never shrinks below 10");
    }

    // 6. Shrinking at 1/2 full
    {
        ArrayStack<int> s(GrowthRule::DOUBLE, 0.5);
        for (int i = 0; i < 21; i++) s.push(i);
        check(s.capacity() == 40, "capacity 40 after 21 pushes");
        s.pop();
        check(s.capacity() == 20, "shrinkAt 0.5: shrinks 40 -> 20 at size 20");
    }

    // 7. Errors on an empty stack
    {
        ArrayStack<int> s;
        bool popThrew = false, topThrew = false;
        try { s.pop(); } catch (const underflow_error &) { popThrew = true; }
        try { s.top(); } catch (const underflow_error &) { topThrew = true; }
        check(popThrew, "pop() on empty throws underflow_error");
        check(topThrew, "top() on empty throws underflow_error");
    }

    // 8. Copy constructor and assignment make independent copies
    {
        ArrayStack<int> original;
        for (int i = 0; i < 50; i++) original.push(i);

        ArrayStack<int> copied(original);
        copied.pop();
        copied.push(999);
        check(original.top() == 49 && original.size() == 50, "copy constructor: original unchanged");
        check(copied.top() == 999, "copy constructor: copy changed");

        ArrayStack<int> assigned;
        assigned.push(-1);
        assigned = original;
        assigned.push(777);
        check(original.size() == 50 && assigned.size() == 51, "assignment: independent copy");

        ArrayStack<int> &same = assigned;
        assigned = same;
        check(assigned.top() == 777 && assigned.size() == 51, "self-assignment is safe");
    }

    // 9. Works with other types
    {
        ArrayStack<string> s;
        for (int i = 0; i < 25; i++) s.push("item" + to_string(i));
        check(s.pop() == "item24", "works with std::string");
    }

    cout << "\n" << passed << " passed, " << failed << " failed\n";
    return failed == 0 ? 0 : 1;
}
