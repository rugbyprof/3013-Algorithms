#   make stacks     matching brackets, a calculator, and undo
#   make queues     a queue that wraps around, and one that can't
#   make maze       one search, with a queue and then with a stack
#   make window     the largest item in every window, with a deque
#   make timing     what different queues cost
#   make clean      delete what the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall -O2
PROGRAMS = stacks queues maze window timing

all: $(addprefix build-,$(PROGRAMS))

build-queues build-timing: ring_queue.hpp

build-%: %.cpp
	$(CXX) $(CXXFLAGS) $< -o $*

$(PROGRAMS): %: build-%
	./$@

clean:
	rm -f $(PROGRAMS)

.PHONY: all clean $(PROGRAMS)
