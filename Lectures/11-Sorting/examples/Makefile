#   make test       check every sort on thousands of small arrays
#   make count      count comparisons on easy and hard inputs
#   make timing     time them on a million numbers
#   make clean      delete what the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall -O2
PROGRAMS = test count timing

all: $(addprefix build-,$(PROGRAMS))

build-%: %.cpp sorts.hpp
	$(CXX) $(CXXFLAGS) $< -o $*

$(PROGRAMS): %: build-%
	./$@

clean:
	rm -f $(PROGRAMS)

.PHONY: all clean $(PROGRAMS)
