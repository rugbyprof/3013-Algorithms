#   make map        print the addresses of stack, heap, and static variables
#   make owners     three ways to return a result, and who cleans up
#   make overflow   build the stack overflow, then run it yourself: ./overflow
#   make bug-after  run one memory bug under AddressSanitizer. Also:
#                   bug-dangling  bug-twice  bug-mismatch  bug-leak
#   make timing     how much does the heap cost?
#   make clean      delete what the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall
PROGRAMS = map owners overflow bugs timing

all: $(addprefix build-,$(PROGRAMS))

build-map build-owners build-overflow: build-%: %.cpp
	$(CXX) $(CXXFLAGS) -O0 -Wno-infinite-recursion $< -o $*

build-timing: timing.cpp
	$(CXX) $(CXXFLAGS) -O2 $< -o timing

build-bugs: bugs.cpp
	$(CXX) $(CXXFLAGS) -g -fsanitize=address $< -o bugs

map owners timing: %: build-%
	./$@

# Some versions of make raise the stack limit for the programs they start,
# so run this one from the shell to see your real limit.
overflow: build-overflow
	@echo "Now run ./overflow (it is supposed to crash)"

# The leading "-" tells make to carry on after a crash.
bug-%: build-bugs
	-ASAN_OPTIONS=detect_stack_use_after_return=1:alloc_dealloc_mismatch=1 ./bugs $*

# A Mac's AddressSanitizer doesn't look for leaks, but its "leaks" tool does.
bug-leak: bugs.cpp
ifeq ($(shell uname),Darwin)
	$(CXX) $(CXXFLAGS) -g $< -o bugs
	-leaks --atExit -- ./bugs leak
else
	$(CXX) $(CXXFLAGS) -g -fsanitize=address $< -o bugs
	-./bugs leak
endif

clean:
	rm -rf $(PROGRAMS) *.dSYM

.PHONY: all clean $(PROGRAMS) $(addprefix build-,$(PROGRAMS))
