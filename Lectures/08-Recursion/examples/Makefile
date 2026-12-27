#   make basics     watch the calls go down and come back
#   make frames     how much stack does one call use?
#   make cost       the same answer, with very different amounts of work
#   make shapes     folders, Towers of Hanoi, and a paint bucket
#   make clean      delete what the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall -O2
PROGRAMS = basics frames cost shapes

all: $(addprefix build-,$(PROGRAMS))

# No optimization here, so the compiler can't turn the recursion into a loop.
build-frames: CXXFLAGS = -std=c++17 -Wall -O0

build-%: %.cpp
	$(CXX) $(CXXFLAGS) $< -o $*

$(PROGRAMS): %: build-%
	./$@

clean:
	rm -f $(PROGRAMS)

.PHONY: all clean $(PROGRAMS)
