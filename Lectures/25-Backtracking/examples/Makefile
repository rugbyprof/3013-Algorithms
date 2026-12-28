#   make subsets      every set you can make: choose, explore, undo
#   make sum          find the numbers that add up to a target, and stop early
#   make queens       put n queens on a board, and count the work
#   make strategies   one problem, four ways
#   make clean        delete what the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall -O2
PROGRAMS = subsets sum queens strategies

all: $(addprefix build-,$(PROGRAMS))

build-%: %.cpp
	$(CXX) $(CXXFLAGS) $< -o $*

$(PROGRAMS): %: build-%
	./$@

clean:
	rm -f $(PROGRAMS)

.PHONY: all clean $(PROGRAMS)
