#   make demo       the example from the slides, one case at a time
#   make test       thousands of random changes, checking every rule each time
#   make compare    red-black, AVL, and plain search trees
#   make clean      delete what the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall -O2
PROGRAMS = demo test compare

all: $(addprefix build-,$(PROGRAMS))

build-%: %.cpp rb_tree.hpp
	$(CXX) $(CXXFLAGS) $< -o $*

$(PROGRAMS): %: build-%
	./$@

clean:
	rm -f $(PROGRAMS)

.PHONY: all clean $(PROGRAMS)
