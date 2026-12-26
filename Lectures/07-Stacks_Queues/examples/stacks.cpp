// Three jobs for a stack: matching brackets, arithmetic, and undo.
#include <iostream>
#include <sstream>
#include <stack>
#include <stdexcept>
#include <string>
using namespace std;

// ---------------------------------------------------------------- Brackets
bool balanced(const string &text) {
    stack<char> open;
    for (char c : text) {
        if (c == '(' || c == '[' || c == '{') open.push(c);
        if (c == ')' || c == ']' || c == '}') {
            if (open.empty()) return false;              // nothing to close
            char o = open.top();
            open.pop();
            if ((c == ')' && o != '(') || (c == ']' && o != '[') || (c == '}' && o != '{'))
                return false;                            // the wrong kind
        }
    }
    return open.empty();                                 // anything left open?
}

// -------------------------------------------------------------- Arithmetic
int precedence(const string &op) {
    if (op == "*" || op == "/") return 2;
    if (op == "+" || op == "-") return 1;
    return 0;                                            // "("
}

// Tokens are separated by spaces. The input has to be a valid expression.
string toPostfix(const string &infix) {
    stack<string> ops;
    string out, t;
    istringstream in(infix);
    auto popToOutput = [&] { out += ops.top() + " "; ops.pop(); };
    while (in >> t) {
        if (t == "(") ops.push(t);
        else if (t == ")") {
            while (ops.top() != "(") popToOutput();
            ops.pop();                                   // throw away the "("
        } else if (precedence(t)) {
            while (!ops.empty() && precedence(ops.top()) >= precedence(t)) popToOutput();
            ops.push(t);
        } else out += t + " ";                           // a number
    }
    while (!ops.empty()) popToOutput();
    return out;
}

int evaluate(const string &postfix) {
    stack<int> values;
    auto take = [&] {
        if (values.empty()) throw runtime_error("missing a number");
        int v = values.top();
        values.pop();
        return v;
    };
    istringstream in(postfix);
    string t;
    while (in >> t) {
        if (!precedence(t)) { values.push(stoi(t)); continue; }
        int right = take(), left = take();
        if (t == "+") values.push(left + right);
        if (t == "-") values.push(left - right);
        if (t == "*") values.push(left * right);
        if (t == "/") {
            if (right == 0) throw runtime_error("divide by zero");
            values.push(left / right);
        }
    }
    int answer = take();
    if (!values.empty()) throw runtime_error("too many numbers");
    return answer;
}

// -------------------------------------------------------------------- Undo
class Editor {
    string text;
    stack<string> undos, redos;

public:
    void type(const string &word) {
        undos.push(text);
        text += word;
        redos = {};                                      // a new edit ends the old future
    }
    void undo() { move(undos, redos); }
    void redo() { move(redos, undos); }
    const string &show() const { return text; }

private:
    void move(stack<string> &from, stack<string> &to) {
        if (from.empty()) return;
        to.push(text);
        text = from.top();
        from.pop();
    }
};

int main() {
    cout << "Brackets\n";
    for (string s : {"(a[i] + b)", "(a[i)]", "(a + b", "a + b)", "", "no brackets"})
        cout << "  \"" << s << "\": " << (balanced(s) ? "ok" : "not balanced") << "\n";

    cout << "Arithmetic\n";
    for (string s : {"20 - ( 3 + 4 ) * 2", "20 - 3 + 4 * 2", "( 20 - 3 ) * 2", "9 - 4 - 3"}) {
        string p = toPostfix(s);
        cout << "  " << s << "   ->   " << p << "  =  " << evaluate(p) << "\n";
    }
    for (string s : {"1 +", "1 2", "1 0 /"})
        try { evaluate(s); } catch (const exception &e) { cout << "  " << s << ": " << e.what() << "\n"; }

    cout << "Undo\n";
    Editor e;
    auto show = [&](const string &what) { cout << "  " << what << ": \"" << e.show() << "\"\n"; };
    e.type("to "); e.type("be "); e.type("or ");
    show("type three words");
    e.undo(); show("undo");
    e.undo(); show("undo");
    e.redo(); show("redo");
    e.type("happy "); show("type");
    e.redo(); show("redo does nothing");
}
