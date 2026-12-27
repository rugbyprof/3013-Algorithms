#   make demo       every example from the slides
#   make test       thousands of random graphs, checked against slower methods
#   make compare    how much work each algorithm does on bigger graphs
#   make clean      delete what the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall -O2
PROGRAMS = demo test compare

all: $(addprefix build-,$(PROGRAMS))

build-%: %.cpp graph.hpp
	$(CXX) $(CXXFLAGS) $< -o $*

$(PROGRAMS): %: build-%
	./$@

clean:
	rm -f $(PROGRAMS)

.PHONY: all clean $(PROGRAMS)
