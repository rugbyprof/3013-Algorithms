#   make ordered    read a file into an ordered list, then use it
#   make common     who is on both guest lists?
#   make compare    count comparisons, and time some alternatives
#   make clean      delete what the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall -O2
PROGRAMS = ordered common compare

all: $(addprefix build-,$(PROGRAMS))

build-ordered: ordered_list.hpp

build-%: %.cpp
	$(CXX) $(CXXFLAGS) $< -o $*

$(PROGRAMS): %: build-%
	./$@

clean:
	rm -f $(PROGRAMS)

.PHONY: all clean $(PROGRAMS)
