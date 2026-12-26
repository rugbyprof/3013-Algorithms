#   make singly     find, remove, reverse, and copy a singly linked list
#   make doubly     a doubly linked list with a dummy node
#   make circular   round robin, and finding a circle
#   make sorting    merge sort on a linked list, and some timings
#   make clean      delete what the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall -O2
PROGRAMS = singly doubly circular sorting

all: $(addprefix build-,$(PROGRAMS))

build-%: %.cpp
	$(CXX) $(CXXFLAGS) $< -o $*

$(PROGRAMS): %: build-%
	./$@

clean:
	rm -f $(PROGRAMS)

.PHONY: all clean $(PROGRAMS)
