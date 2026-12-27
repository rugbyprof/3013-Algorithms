// How big is a stack frame, and how many fit?
#include <cstdint>
#include <iostream>
#include <sys/resource.h>
using namespace std;

uintptr_t deepest;

int addUp(int n) {
    int here;                                    // a local, so it lives in this call's frame
    deepest = (uintptr_t)&here;
    if (n == 0) return 0;
    return n + addUp(n - 1);
}

int main() {
    int top;
    addUp(1000);
    double frame = ((uintptr_t)&top - deepest) / 1001.0;
    rlimit limit;
    getrlimit(RLIMIT_STACK, &limit);
    cout << "One call to addUp uses about " << frame << " bytes\n";
    cout << "The stack holds " << limit.rlim_cur / 1024 << " KB, so about " << (long)(limit.rlim_cur / frame) << " calls fit\n";
}
