#   make words      autocomplete, patterns, and prefixes with a real dictionary
#   make test       thousands of random changes, compared with std::set
#   make compare    memory and time, against other ways to store words
#   make clean      delete what the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall -O2
PROGRAMS = words test compare

all: $(addprefix build-,$(PROGRAMS))

build-%: %.cpp trie.hpp
	$(CXX) $(CXXFLAGS) $< -o $*

$(PROGRAMS): %: build-%
	./$@

clean:
	rm -f $(PROGRAMS)

.PHONY: all clean $(PROGRAMS)
