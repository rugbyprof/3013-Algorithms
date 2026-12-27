# Builds the binary search tree example.
#
#   make        compile the program
#   make run    compile (if needed) and run it
#   make demo   compile and run the graphviz.h examples
#   make shapes compile and run the tree height experiment
#   make clean  delete everything the build created

CXX      = g++
CXXFLAGS = -std=c++17 -Wall -g -O1

all: bst

# Bst.hpp and graphviz.h aren't compiled by themselves. They are included by
# the .cpp files, but we list them so a change to either one causes a rebuild.
bst: main.cpp Bst.hpp graphviz.h
	$(CXX) $(CXXFLAGS) main.cpp -o bst

graphviz_demo: graphviz_demo.cpp graphviz.h
	$(CXX) $(CXXFLAGS) graphviz_demo.cpp -o graphviz_demo

shapes: shapes.cpp Bst.hpp graphviz.h
	$(CXX) $(CXXFLAGS) shapes.cpp -o shapes
	./shapes

run: bst
	./bst

demo: graphviz_demo
	./graphviz_demo

clean:
	rm -f bst graphviz_demo shapes
	rm -rf output *.dSYM

.PHONY: all run demo shapes clean
