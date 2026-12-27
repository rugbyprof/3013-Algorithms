#   make demo        the tables from the slides
#   make functions   how well different hash functions spread out a dictionary
#   make test        thousands of random changes, compared with std::set
#   make compare     slots checked and time, as a table fills up
#   make clean       delete what the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall -O2
PROGRAMS = demo functions test compare

all: $(addprefix build-,$(PROGRAMS))

build-%: %.cpp chain_table.hpp probe_table.hpp
	$(CXX) $(CXXFLAGS) $< -o $*

$(PROGRAMS): %: build-%
	./$@

clean:
	rm -f $(PROGRAMS)

.PHONY: all clean $(PROGRAMS)
