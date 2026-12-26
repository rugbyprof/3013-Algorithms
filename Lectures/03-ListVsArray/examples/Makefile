#   make layout   where the items go in memory, and how big a node is
#   make steps    insert and remove, one step at a time
#   make race     time an array against a linked list
#   make clean    delete what the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall -O2
PROGRAMS = layout steps race

all: $(addprefix build-,$(PROGRAMS))

build-%: %.cpp
	$(CXX) $(CXXFLAGS) $< -o $*

$(PROGRAMS): %: build-%
	./$@

clean:
	rm -f $(PROGRAMS)

.PHONY: all clean $(PROGRAMS)
