/*****************************************************************************
*
*  P01 starter: ArrayStack.hpp
*
*  Fill in every function marked TODO. Do not change the class name, the
*  public method names, or how the counters are meant to work: the test
*  program and your experiment numbers depend on them.
*
*  Replace this comment with your own program header (see the assignment).
*****************************************************************************/
#pragma once

#include <stdexcept>
#include <string>

// The four ways the stack can grow when it is full.
enum class GrowthRule { ADD_ONE, ADD_100, DOUBLE, ONE_AND_HALF };

// Printable name for a growth rule (use it in your tables and CSV files).
inline std::string ruleName(GrowthRule rule) {
    switch (rule) {
    case GrowthRule::ADD_ONE:
        return "ADD_ONE";
    case GrowthRule::ADD_100:
        return "ADD_100";
    case GrowthRule::DOUBLE:
        return "DOUBLE";
    case GrowthRule::ONE_AND_HALF:
        return "ONE_AND_HALF";
    }
    return "UNKNOWN";
}

// Template classes are written entirely in the header file. The compiler
// needs to see the whole class to build ArrayStack<int>, ArrayStack<string>...
template <typename T>
class ArrayStack {
public:
    static const int INITIAL_CAPACITY = 10;

private:
    T *data;           // the array holding the items
    int count;         // number of items on the stack
    int cap;           // size of the array
    GrowthRule rule;   // how to grow when full
    double shrinkAt;   // shrink when count <= cap * shrinkAt
    long long resizes; // number of resizes (grow or shrink)
    long long copies;  // elements copied during resizes (can pass 2 billion!)

    // TODO: return the capacity to grow to, based on `rule`:
    //   ADD_ONE: cap + 1     ADD_100: cap + 100
    //   DOUBLE:  cap * 2     ONE_AND_HALF: cap + cap / 2
    int grownCapacity() const {
        return cap; // replace me
    }

    // TODO: allocate a new array of size newCap, copy the items over,
    // free the old array, and update cap, resizes (+1) and copies (+count).
    void resize(int newCap) {
    }

public:
    // Done for you.
    explicit ArrayStack(GrowthRule rule = GrowthRule::DOUBLE, double shrinkAt = 0.25)
        : data(new T[INITIAL_CAPACITY]), count(0), cap(INITIAL_CAPACITY),
          rule(rule), shrinkAt(shrinkAt), resizes(0), copies(0) {}

    // TODO: free the array.
    ~ArrayStack() {
    }

    // TODO: make a deep copy (a new array, not a copy of the pointer).
    ArrayStack(const ArrayStack &other) {
    }

    // TODO: deep copy, safe for self-assignment (s = s), no memory leak.
    ArrayStack &operator=(const ArrayStack &other) {
        return *this;
    }

    // TODO: if the array is full, grow it first. Then add the item.
    void push(const T &item) {
    }

    // TODO: throw std::underflow_error if empty. Otherwise remove the top
    // item. Then, if cap > INITIAL_CAPACITY and count <= cap * shrinkAt,
    // resize to cap / 2 (but never below INITIAL_CAPACITY). Return the item.
    T pop() {
        return T();
    }

    // TODO: throw std::underflow_error if empty. Otherwise return the top item.
    const T &top() const {
        return data[0];
    }

    // Done for you.
    int size() const { return count; }
    bool empty() const { return count == 0; }
    int capacity() const { return cap; }
    long long resizeCount() const { return resizes; }
    long long copyCount() const { return copies; }
    void resetCounters() {
        resizes = 0;
        copies = 0;
    }
};
