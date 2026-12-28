#   make fib        the same answer, with very different amounts of work
#   make coins      the fewest coins, and why being greedy fails
#   make knapsack   what to pack, and which things to take
#   make lcs        what two words have in common
#   make clean      delete what the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall -O2
PROGRAMS = fib coins knapsack lcs

all: $(addprefix build-,$(PROGRAMS))

build-%: %.cpp
	$(CXX) $(CXXFLAGS) $< -o $*

$(PROGRAMS): %: build-%
	./$@

clean:
	rm -f $(PROGRAMS)

.PHONY: all clean $(PROGRAMS)
