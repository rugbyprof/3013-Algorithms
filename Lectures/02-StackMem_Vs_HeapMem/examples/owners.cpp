// Three ways to double a salary, and who has to clean up after each one.
#include <iostream>
#include <memory>
#include <vector>
using namespace std;

// 1. Return the value. Nothing to clean up.
double doubled(double input) {
    double twice = input * 2.0;
    return twice;                      // the caller gets the value
}

// 2. Return a raw pointer. The caller must remember to delete it.
double *doubledRaw(double input) {
    return new double(input * 2.0);
}

// 3. Return a smart pointer. It deletes the double when it goes out of scope.
unique_ptr<double> doubledSmart(double input) {
    return make_unique<double>(input * 2.0);
}

int main() {
    double salary = 12345.67;

    cout << doubled(salary) << "\n";

    double *raw = doubledRaw(salary);
    cout << *raw << "\n";              // *raw is the value, raw is an address
    delete raw;

    unique_ptr<double> smart = doubledSmart(salary);
    cout << *smart << "\n";            // no delete needed

    // The vector object is small and lives on the stack. Its items are on the heap.
    vector<int> v(1000);
    cout << "vector object: " << sizeof(v) << " bytes, items: "
         << v.size() * sizeof(int) << " bytes\n";
}
