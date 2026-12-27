#   make btree      the B-tree example from the slides, one key at a time
#   make rtree      the R-tree example from the slides
#   make test       thousands of random changes, checking every rule each time
#   make compare    heights, times, and how much of the map a search looks at
#   make clean      delete what the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall -O2
PROGRAMS = btree rtree test compare

all: $(addprefix build-,$(PROGRAMS))

build-%: %.cpp btree.hpp rtree.hpp
	$(CXX) $(CXXFLAGS) $< -o $*

$(PROGRAMS): %: build-%
	./$@

clean:
	rm -f $(PROGRAMS)

.PHONY: all clean $(PROGRAMS)
